"""Project 1: forecast next week's SPY volatility with GARCH(1,1), machine learning, and both together.

Question: does a GARCH + ML hybrid forecast volatility better than either alone, and is the
gain big enough to matter once you trade on it?

Setup
- Target: realized variance of SPY log returns over the next 5 trading days, known at close t.
- Train 1995-2012, test 2013-2025-10. Every model is fitted on train only, then frozen.
- Models: 21-day trailing variance (naive), HAR (linear on 1/5/22-day realized variance),
  GARCH(1,1) by maximum likelihood (written here, no `arch` package), gradient boosting on
  price features, and gradient boosting with the GARCH forecast added as a feature.
- Loss: QLIKE (robust to noise in the realized-variance proxy) and MSE. Each model is compared
  with HAR by a Diebold-Mariano test with Newey-West errors (the 5-day targets overlap).
- Then the forecast drives a no-leverage volatility-target dial on SPY (weight = min(1, 15% / forecast)).
"""

from __future__ import annotations

import numpy as np
import pandas as pd
from scipy import optimize, stats
from sklearn.ensemble import GradientBoostingRegressor

from common import BLUE, GRAY, INK2, ORANGE, AQUA, TRADING_DAYS, ann_stats, sharpe_diff_test, load_prices, save_fig, save_results
import matplotlib.pyplot as plt

H = 5
TRAIN_END, TEST_START = "2012-12-31", "2013-01-01"
TARGET_VOL = 0.15


# ---------- GARCH(1,1) ----------
def garch_filter(params, e):
    w, a, b = params
    s2 = np.empty(len(e) + 1)
    s2[0] = e.var()
    for t in range(len(e)):
        s2[t + 1] = w + a * e[t] ** 2 + b * s2[t]
    return s2  # s2[t] is the variance of e[t] given info to t-1; s2[-1] is the one-step forecast


def garch_fit(r):
    mu = r.mean()
    e = r - mu

    def nll(p):
        w, a, b = p
        if w <= 0 or a < 0 or b < 0 or a + b >= 0.9999:
            return 1e10
        s2 = garch_filter(p, e)[:-1]
        return 0.5 * np.sum(np.log(2 * np.pi * s2) + e**2 / s2)

    v = e.var()
    res = optimize.minimize(nll, x0=[v * 0.05, 0.08, 0.9], method="Nelder-Mead", options={"maxiter": 4000, "xatol": 1e-10, "fatol": 1e-6})
    return mu, res.x


def garch_horizon_var(s2_next, params, h):
    """Sum of the 1..h step-ahead variance forecasts."""
    w, a, b = params
    persist = a + b
    long_run = w / (1 - persist)
    k = np.arange(h)
    return np.add.outer(s2_next - long_run, np.zeros(h)) @ (persist**k) + h * long_run


# ---------- losses and tests ----------
def qlike(y, f):
    return y / f - np.log(y / f) - 1


def diebold_mariano(loss_a, loss_b, lag=H):
    """DM test on d = loss_a - loss_b. Negative t means model a is better."""
    d = np.asarray(loss_a - loss_b)
    n = len(d)
    dc = d - d.mean()
    lrv = dc @ dc / n
    for k in range(1, lag + 1):
        lrv += 2 * (1 - k / (lag + 1)) * (dc[k:] @ dc[:-k]) / n
    t = d.mean() / np.sqrt(lrv / n)
    return float(t), float(2 * stats.norm.sf(abs(t)))


def main():
    px = load_prices()
    r = np.log(px["SPY"]).diff().dropna()
    r2 = r**2

    df = pd.DataFrame(index=r.index)
    df["r"] = r
    # realized variance over the next H days (target), aligned at close t
    df["y"] = r2[::-1].rolling(H).sum()[::-1].shift(-1)
    df["rv1"] = r2
    df["rv5"] = r2.rolling(5).mean()
    df["rv22"] = r2.rolling(22).mean()
    df["naive"] = r.rolling(21).var() * H
    df["ret5"] = r.rolling(5).sum()
    df["ret22"] = r.rolling(22).sum()
    df["absr"] = r.abs()
    df["neg"] = np.minimum(r, 0) ** 2  # leverage effect: down days raise vol more

    # GARCH: fit on train, then filter the full sample with frozen parameters
    train_mask = df.index <= TRAIN_END
    mu, params = garch_fit(r[train_mask].values)
    s2 = garch_filter(params, (r - mu).values)[1:]  # s2[t] = forecast for t+1 made at close t
    df["garch"] = garch_horizon_var(s2, params, H)

    df = df.dropna()
    tr, te = df[df.index <= TRAIN_END], df[df.index >= TEST_START]

    # HAR (Corsi 2009) on log variance, the standard strong baseline
    def har_X(d):
        return np.column_stack([np.ones(len(d)), np.log(d.rv1 + 1e-10), np.log(d.rv5), np.log(d.rv22)])

    beta, *_ = np.linalg.lstsq(har_X(tr), np.log(tr.y), rcond=None)
    har_resid_var = np.var(np.log(tr.y) - har_X(tr) @ beta)
    pred = {"Naive 21-day": te.naive.values, "GARCH(1,1)": te.garch.values}
    pred["HAR"] = np.exp(har_X(te) @ beta + har_resid_var / 2)

    feats = ["rv1", "rv5", "rv22", "ret5", "ret22", "absr", "neg"]

    def fit_gbm(cols):
        m = GradientBoostingRegressor(n_estimators=300, max_depth=3, learning_rate=0.03, subsample=0.8, min_samples_leaf=40, random_state=0)
        def X(d):  # variance-like features in logs, returns as they are
            return np.column_stack([d[c].values if c.startswith("ret") else np.log(d[c].values + 1e-10) for c in cols])

        m.fit(X(tr), np.log(tr.y))
        # smearing correction from in-sample residuals: E[exp(e)]
        smear = np.mean(np.exp(np.log(tr.y) - m.predict(X(tr))))
        return np.exp(m.predict(X(te))) * smear

    pred["ML (boosting)"] = fit_gbm(feats)
    pred["GARCH + ML"] = fit_gbm(feats + ["garch"])

    y = te.y.values
    rows = {}
    for name, f in pred.items():
        rows[name] = {"qlike": float(qlike(y, f).mean()), "mse": float(np.mean((y - f) ** 2))}
    base_q = rows["HAR"]["qlike"]
    for name, f in pred.items():
        t, p = diebold_mariano(qlike(y, f), qlike(y, pred["HAR"])) if name != "HAR" else (None, None)
        rows[name]["qlike_vs_har_pct"] = 100 * (rows[name]["qlike"] / base_q - 1)
        rows[name]["dm_t_vs_har"], rows[name]["dm_p_vs_har"] = t, p
    gq, mq, hq = rows["GARCH(1,1)"]["qlike"], rows["ML (boosting)"]["qlike"], rows["GARCH + ML"]["qlike"]
    t_hg, p_hg = diebold_mariano(qlike(y, pred["GARCH + ML"]), qlike(y, pred["GARCH(1,1)"]))
    t_hm, p_hm = diebold_mariano(qlike(y, pred["GARCH + ML"]), qlike(y, pred["ML (boosting)"]))

    # ---------- trading on the forecast: volatility-target dial, no leverage ----------
    nxt = px["SPY"].pct_change().shift(-1).reindex(te.index)  # weight set at close t earns day t+1
    dial = {"Buy and hold": nxt}
    for name in ["Naive 21-day", "GARCH(1,1)", "HAR", "GARCH + ML"]:
        ann_vol = np.sqrt(pred[name] / H * TRADING_DAYS)
        w = np.minimum(1.0, TARGET_VOL / ann_vol)
        turnover = np.abs(np.diff(w, prepend=w[0]))
        dial[name] = nxt * w - turnover * 0.0002  # 2 bps per unit traded
    dial_stats = {k: ann_stats(v.dropna()) for k, v in dial.items()}
    dial_tests = {
        "hybrid_vs_naive": sharpe_diff_test(dial["GARCH + ML"], dial["Naive 21-day"]),
        "naive_vs_hold": sharpe_diff_test(dial["Naive 21-day"], dial["Buy and hold"]),
    }

    out = {
        "train": f"1995-01 to 2012-12", "test": f"{te.index[0].date()} to {te.index[-1].date()}",
        "test_days": len(te), "horizon_days": H,
        "garch_params": {"omega": params[0], "alpha": params[1], "beta": params[2], "persistence": params[1] + params[2]},
        "forecast": rows,
        "hybrid_vs_garch_qlike_pct": 100 * (hq / gq - 1), "hybrid_vs_garch_dm": [t_hg, p_hg],
        "hybrid_vs_ml_qlike_pct": 100 * (hq / mq - 1), "hybrid_vs_ml_dm": [t_hm, p_hm],
        "dial": dial_stats, "dial_sharpe_tests": dial_tests, "target_vol": TARGET_VOL,
    }
    save_results("p1_volatility", out)
    for k, v in rows.items():
        print(f"{k:14s} QLIKE {v['qlike']:.4f} ({v['qlike_vs_har_pct']:+.1f}% vs HAR, DM p={v['dm_p_vs_har']})  MSE {v['mse']:.3e}")
    print(f"hybrid vs GARCH {out['hybrid_vs_garch_qlike_pct']:+.1f}% p={p_hg:.3f}; vs ML {out['hybrid_vs_ml_qlike_pct']:+.1f}% p={p_hm:.3f}")
    for k, v in dial_stats.items():
        print(f"{k:14s} CAGR {v['cagr']:.2%} vol {v['vol']:.2%} Sharpe {v['sharpe']:.2f} MDD {v['max_drawdown']:.1%}")

    print(dial_tests)

    # ---------- figures ----------
    fig, ax = plt.subplots(figsize=(9, 3.6))
    ann = lambda v: np.sqrt(v / H * TRADING_DAYS) * 100  # noqa: E731
    sl = slice("2019-10-01", "2020-12-31")
    s = pd.DataFrame({"realized": ann(te.y), "garch": ann(pred["GARCH(1,1)"]), "hyb": ann(pred["GARCH + ML"])}, index=te.index).loc[sl]
    ax.plot(s.index, s.realized, color=GRAY, lw=1.2, label="Realized (next 5 days)")
    ax.plot(s.index, s.garch, color=BLUE, label="GARCH(1,1)")
    ax.plot(s.index, s.hyb, color=ORANGE, label="GARCH + ML")
    ax.set_ylabel("Annualized volatility, %")
    ax.set_title("Forecasts made at each close vs what happened next, around the 2020 crash")
    ax.legend(loc="upper right")
    save_fig(fig, "p1_forecast")

    fig, ax = plt.subplots(figsize=(7, 3.2))
    names = list(rows)
    vals = [rows[n]["qlike_vs_har_pct"] for n in names]
    colors = [ORANGE if n == "GARCH + ML" else (BLUE if n != "Naive 21-day" else GRAY) for n in names]
    ax.barh(names, vals, color=colors, height=0.6)
    for i, v in enumerate(vals):
        ax.text(v + (0.6 if v >= 0 else -0.6), i, f"{v:+.1f}%", va="center", ha="left" if v >= 0 else "right", color=INK2, fontsize=9)
    ax.axvline(0, color=INK2, lw=0.8)
    ax.invert_yaxis()
    ax.set_xlabel("Out-of-sample QLIKE loss vs HAR baseline (lower is better)")
    ax.set_title(f"Forecast error, {te.index[0].year}-{te.index[-1].year}")
    ax.grid(axis="y", visible=False)
    lo, hi = min(vals + [0]), max(vals + [0])
    ax.set_xlim(lo - 8, hi + 8)
    save_fig(fig, "p1_loss")

    fig, ax = plt.subplots(figsize=(7, 3.0))
    names = list(dial_stats)
    sh = [dial_stats[n]["sharpe"] for n in names]
    colors = [GRAY if n == "Buy and hold" else (ORANGE if n == "GARCH + ML" else BLUE) for n in names]
    ax.barh(names, sh, color=colors, height=0.6)
    for i, v in enumerate(sh):
        ax.text(v + 0.01, i, f"{v:.2f}", va="center", color=INK2, fontsize=9)
    ax.invert_yaxis()
    ax.set_xlabel("Sharpe ratio, SPY volatility-target dial, after 2 bps per trade")
    ax.set_title("Does the better forecast trade better?")
    ax.grid(axis="y", visible=False)
    ax.set_xlim(0, max(sh) * 1.18)
    save_fig(fig, "p1_dial")


if __name__ == "__main__":
    main()
