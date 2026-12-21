"""Project 5: can machine learning predict whether SPY is up tomorrow? Let the baseline decide.

Question: a random forest gets about 53% of days right. Is that skill, or is it just the fact
that the market goes up on more than half of all days?

Setup
- Target: SPY closes higher tomorrow than today (1) or not (0).
- Features at close t: last 5 daily returns, 21-day volatility, 21-day momentum,
  VIX level and its 5-day change.
- Walk-forward: train on everything from 1996 up to the end of the previous year, predict the
  next year, refit every January. Test years 2015-2025-10, so every prediction is out of sample.
- Models: random forest (500 trees, min leaf 50) and logistic regression.
- Baselines: a coin flip (50%) and "always guess up". Tests: binomial test against each, McNemar
  test for the forest vs always-up on the same days, and AUC (0.5 = no ranking skill).
- Trading: hold SPY on predicted-up days, cash otherwise, 2 bps per switch, vs buy-and-hold.
"""

from __future__ import annotations

import numpy as np
import pandas as pd
from scipy.stats import binomtest
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from common import BLUE, GRAY, INK2, ORANGE, ann_stats, load_prices, save_fig, save_results, sharpe_diff_test
import matplotlib.pyplot as plt

TEST_YEARS = range(2015, 2026)
COST = 0.0002


def main():
    px = load_prices()
    r = np.log(px["SPY"]).diff()
    vix = px["^VIX"]
    X = pd.concat(
        {**{f"lag{k}": r.shift(k - 1) for k in range(1, 6)},
         "vol21": r.rolling(21).std(), "mom21": r.rolling(21).sum(),
         "vix": vix, "dvix5": np.log(vix).diff(5)}, axis=1)
    y = (r.shift(-1) > 0).astype(int)
    ok = X.notna().all(axis=1) & r.shift(-1).notna()
    X, y = X[ok].loc["1996":], y[ok].loc["1996":]

    preds = {"rf": [], "logit": []}
    probs = {"rf": [], "logit": []}
    idx = []
    for yr in TEST_YEARS:
        tr = X.index.year < yr
        te = X.index.year == yr
        if not te.any():
            continue
        rf = RandomForestClassifier(500, min_samples_leaf=50, max_features="sqrt", n_jobs=-1, random_state=0).fit(X[tr], y[tr])
        lg = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X[tr], y[tr])
        for name, m in (("rf", rf), ("logit", lg)):
            p = m.predict_proba(X[te])[:, 1]
            probs[name].append(p)
            preds[name].append((p > 0.5).astype(int))
        idx.append(X.index[te])
    idx = np.concatenate(idx)
    yt = y.loc[idx].values
    n = len(yt)
    up_rate = float(yt.mean())
    train_up_rate = float(y.loc[:"2014"].mean())

    res = {}
    for name in preds:
        pr, pb = np.concatenate(preds[name]), np.concatenate(probs[name])
        hits = int((pr == yt).sum())
        always_hits = int(yt.sum())
        # McNemar: days where exactly one of (model, always-up) is right
        model_right, base_right = pr == yt, yt == 1
        b = int((model_right & ~base_right).sum()); c = int((~model_right & base_right).sum())
        mcn_p = binomtest(b, b + c, 0.5).pvalue if b + c else 1.0
        res[name] = {
            "accuracy": hits / n, "p_vs_coin": binomtest(hits, n, 0.5, alternative="greater").pvalue,
            "p_vs_always_up_binomial": binomtest(hits, n, train_up_rate, alternative="greater").pvalue,
            "mcnemar_vs_always_up": {"model_only_right": b, "always_up_only_right": c, "p": mcn_p},
            "auc": roc_auc_score(yt, pb), "share_predicted_up": float(pr.mean()),
        }
        res[name]["_pred"] = pr

    simple = px["SPY"].pct_change().shift(-1).reindex(idx)
    w = pd.Series(res["rf"]["_pred"].astype(float), index=idx)
    strat = w * simple - w.diff().abs().fillna(0) * COST
    trading = {"Buy and hold": ann_stats(simple), "Random forest timing": ann_stats(strat),
               "sharpe_test": sharpe_diff_test(strat, simple)}
    for name in res:
        res[name].pop("_pred")

    out = {"test": f"{pd.Timestamp(idx[0]).date()} to {pd.Timestamp(idx[-1]).date()}", "test_days": n,
           "up_day_rate_test": up_rate, "up_day_rate_train": train_up_rate,
           "always_up_accuracy": up_rate, "models": res, "trading": trading}
    save_results("p5_direction", out)
    print({k: v for k, v in out.items()})

    # ---------- figures ----------
    fig, ax = plt.subplots(figsize=(7, 2.8))
    names = ["Coin flip", "Logistic regression", "Random forest", "Always guess up"]
    vals = [50, res["logit"]["accuracy"] * 100, res["rf"]["accuracy"] * 100, up_rate * 100]
    ax.barh(names, vals, color=[GRAY, BLUE, ORANGE, GRAY], height=0.6)
    for i, v in enumerate(vals):
        ax.text(v + 0.1, i, f"{v:.1f}%", va="center", color=INK2, fontsize=9)
    ax.set_xlim(45, max(vals) + 2.5)
    ax.invert_yaxis()
    ax.set_xlabel(f"Share of days called right, {n:,} out-of-sample days, 2015-2025")
    ax.set_title("The forest beats a coin, not the obvious baseline")
    ax.grid(axis="y", visible=False)
    save_fig(fig, "p5_accuracy")

    fig, ax = plt.subplots(figsize=(9, 3.2))
    g_hold, g_rf = (1 + simple.fillna(0)).cumprod(), (1 + strat.fillna(0)).cumprod()
    ax.plot(g_hold.index, g_hold, color=GRAY, label="Buy and hold SPY")
    ax.plot(g_rf.index, g_rf, color=ORANGE, label="In SPY only on predicted-up days")
    ax.set_ylabel("Growth of $1")
    ax.set_title("Trading the forecast, out of sample")
    ax.legend(loc="upper left")
    save_fig(fig, "p5_equity")


if __name__ == "__main__":
    main()
