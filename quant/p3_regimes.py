"""Project 3: find calm and crisis market regimes with a Gaussian mixture, no labels.

Question: fitted only on 1995-2007, does an unsupervised model spot 2008 and 2020 as they happen,
and does stepping aside in "crisis" beat just holding?

Setup
- Features at each close from the past only: 21-day mean log return and 21-day volatility of SPY.
- Two-component Gaussian mixture (full covariance), fitted on 1995-2007 and then frozen.
  Each test day is labelled from that day's features alone, so nothing peeks ahead.
- Crisis = the component with the higher mean volatility.
- Trading test 2008-2025-10: hold SPY in calm, cash in crisis, switch at the next close,
  2 bps per switch. Compared with buy-and-hold and with a plain volatility threshold
  (out when 21-day vol is above the training 85th percentile), to see what the GMM adds.
"""

from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.mixture import GaussianMixture

from common import BLUE, GRAY, INK2, ORANGE, ann_stats, sharpe_diff_test, load_prices, save_fig, save_results
import matplotlib.pyplot as plt

TRAIN_END, TEST_START = "2007-12-31", "2008-01-01"
COST = 0.0002


def main():
    px = load_prices()["SPY"]
    r = np.log(px).diff()
    X = pd.DataFrame({"ret": r.rolling(21).mean() * 100, "vol": r.rolling(21).std() * 100}).dropna()
    tr = X.loc[:TRAIN_END]

    gmm = GaussianMixture(2, covariance_type="full", n_init=10, random_state=0).fit(tr)
    crisis = int(np.argmax(gmm.means_[:, 1]))
    state = pd.Series(gmm.predict(X) == crisis, index=X.index)  # True = crisis
    te_state = state.loc[TEST_START:]

    simple = px.pct_change()
    vol_thr = tr.vol.quantile(0.85)
    vol_state = X.vol > vol_thr

    def switch(flag):
        w = (~flag).astype(float)  # 1 = invested, decided at close t
        nxt = simple.shift(-1).reindex(w.index)
        return (w * nxt - w.diff().abs().fillna(0) * COST).loc[TEST_START:].dropna()

    hold = simple.shift(-1).reindex(X.index).loc[TEST_START:].dropna()
    sw_gmm, sw_vol = switch(state), switch(vol_state)
    strat = {"Buy and hold": ann_stats(hold), "GMM regime switch": ann_stats(sw_gmm), "Volatility threshold": ann_stats(sw_vol)}
    sharpe_tests = {"gmm_vs_hold": sharpe_diff_test(sw_gmm, hold), "vol_vs_hold": sharpe_diff_test(sw_vol, hold), "gmm_vs_vol": sharpe_diff_test(sw_gmm, sw_vol)}

    fwd21 = r[::-1].rolling(21).sum()[::-1].shift(-1).reindex(te_state.index)
    calm_m, cris_m = X.loc[TEST_START:][~te_state], X.loc[TEST_START:][te_state]

    def frac(period):
        return float(state.loc[period].mean())

    out = {
        "train": "1995-2007", "test": f"2008 to {X.index[-1].date()}",
        "crisis_share_train": float(state.loc[:TRAIN_END].mean()), "crisis_share_test": float(te_state.mean()),
        "vol_ratio_test": float(cris_m.vol.mean() / calm_m.vol.mean()),
        "flagged": {"2008": frac("2008"), "2008-09_to_2009-03": frac(slice("2008-09-01", "2009-03-31")), "2020-03": frac("2020-03"), "2022": frac("2022"), "2017": frac("2017")},
        "agreement_with_vol_threshold": float((state == vol_state).loc[TEST_START:].mean()),
        "fwd21_return_pct": {"calm": float(fwd21[~te_state].mean() * 100), "crisis": float(fwd21[te_state].mean() * 100)},
        "switches_per_year": float(state.loc[TEST_START:].astype(int).diff().abs().sum() / (len(te_state) / 252)),
        "strategy": strat, "sharpe_tests": sharpe_tests,
        "gmm_means": gmm.means_.tolist(),
    }
    save_results("p3_regimes", out)
    print({k: v for k, v in out.items() if k not in ("strategy",)})
    for k, v in strat.items():
        print(f"{k:22s} CAGR {v['cagr']:.2%} vol {v['vol']:.2%} Sharpe {v['sharpe']:.2f} MDD {v['max_drawdown']:.1%}")

    # ---------- figures ----------
    fig, ax = plt.subplots(figsize=(9, 3.6))
    p = px.loc["2000":]
    st = state.reindex(p.index).fillna(False)
    ax.plot(p.index, p, color=INK2, lw=1.0, label="SPY (log scale)")
    ax.set_yscale("log")
    edges = st.astype(int).diff().fillna(0)
    starts, ends = list(p.index[edges == 1]), list(p.index[edges == -1])
    if st.iloc[0]:
        starts.insert(0, p.index[0])
    if len(ends) < len(starts):
        ends.append(p.index[-1])
    for s0, e0 in zip(starts, ends):
        ax.axvspan(s0, e0, color=ORANGE, alpha=0.35, lw=0)
    ax.axvline(pd.Timestamp(TEST_START), color=BLUE, lw=1.2)
    ax.text(pd.Timestamp(TEST_START), p.max() * 0.95, "  model frozen here", color=BLUE, fontsize=9, va="top")
    ax.set_title("Crisis days (orange) from a mixture fitted only on 1995-2007")
    ax.set_yticks([100, 200, 400, 600]); ax.set_yticklabels(["100", "200", "400", "600"])
    ax.yaxis.set_minor_formatter(plt.NullFormatter())
    save_fig(fig, "p3_regimes")

    fig, ax = plt.subplots(figsize=(6.4, 4))
    sample = X.loc[TEST_START:]
    ax.scatter(sample.vol[~te_state], sample.ret[~te_state], s=8, color=BLUE, alpha=0.35, lw=0, label="Calm")
    ax.scatter(sample.vol[te_state], sample.ret[te_state], s=8, color=ORANGE, alpha=0.5, lw=0, label="Crisis")
    ax.axvline(vol_thr, color=INK2, ls="--", lw=1)
    ax.text(vol_thr, ax.get_ylim()[1] * 0.92, "  plain vol threshold", color=INK2, fontsize=9)
    ax.set_xlabel("21-day volatility, % per day")
    ax.set_ylabel("21-day mean return, % per day")
    ax.set_title("The mixture mostly splits on volatility")
    ax.legend(loc="lower right", markerscale=2)
    save_fig(fig, "p3_scatter")


if __name__ == "__main__":
    main()
