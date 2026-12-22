"""Project 4: find the hidden factors behind 20 stocks with PCA, by hand.

Question: how many real common drivers are in 20 large US stocks, which of them are signal
rather than noise, and do the factors found in one decade still explain the next?

Setup
- Daily log returns of 20 stocks from 5 sectors, standardized; eigen-decomposition of the
  correlation matrix with numpy (no sklearn PCA).
- Noise check two ways: the Marchenko-Pastur upper edge for a pure-noise correlation matrix
  of the same shape, and a shuffle test (each stock's returns shuffled in time 200 times,
  which keeps every stock's distribution but destroys co-movement).
- Out of sample: eigenvectors from 2005-2014 applied to 2015-2025-10 returns. How much test
  variance do the frozen factors explain, and does PC1 still track the market?
- Rolling 1-year PC1 share (an "absorption ratio") to show co-movement jumping in crises.
"""

from __future__ import annotations

import numpy as np
import pandas as pd

from common import AQUA, BLUE, GRAY, INK2, ORANGE, load_prices, save_fig, save_results
import matplotlib.pyplot as plt

from data.build_dataset import STOCKS

SECTORS = {
    "Tech": ["AAPL", "MSFT", "INTC", "CSCO", "IBM"], "Banks": ["JPM", "BAC", "WFC"], "Oil": ["XOM", "CVX"],
    "Staples": ["KO", "PEP", "PG"], "Retail": ["WMT", "TGT", "HD", "LOW"], "Pharma": ["JNJ", "PFE", "MRK"],
}
TRAIN, TEST = ("2005-01-01", "2014-12-31"), ("2015-01-01", "2025-10-24")


def eig_corr(R: pd.DataFrame):
    Z = (R - R.mean()) / R.std()
    vals, vecs = np.linalg.eigh(np.cov(Z.T.values))
    order = np.argsort(vals)[::-1]
    vals, vecs = vals[order], vecs[:, order]
    vecs = vecs * np.sign(vecs.sum(axis=0))  # make each factor's loadings sum positive
    return vals, vecs


def main():
    px = load_prices()
    R = np.log(px[STOCKS]).diff().dropna()
    spy = np.log(px["SPY"]).diff().reindex(R.index)
    tr, te = R.loc[TRAIN[0]:TRAIN[1]], R.loc[TEST[0]:TEST[1]]
    T, N = tr.shape

    vals, vecs = eig_corr(tr)
    share = vals / vals.sum()
    mp_edge = (1 + np.sqrt(N / T)) ** 2

    rng = np.random.default_rng(0)
    shuf_top = []
    for _ in range(200):
        S = pd.DataFrame({c: rng.permutation(tr[c].values) for c in tr.columns})
        shuf_top.append(np.linalg.eigvalsh(np.corrcoef(S.T.values))[::-1])
    shuf = np.array(shuf_top)
    shuf_95 = np.quantile(shuf, 0.95, axis=0)
    real_factors = int(np.sum(vals > shuf_95[0]))

    # in-sample PC1 vs market
    Ztr = (tr - tr.mean()) / tr.std()
    pc1_tr = Ztr.values @ vecs[:, 0]
    corr_tr = float(np.corrcoef(pc1_tr, spy.loc[tr.index])[0, 1])

    # out of sample: standardize test with TRAIN means/stds, project on frozen vectors
    Zte = ((te - tr.mean()) / tr.std()).values
    proj = Zte @ vecs
    oos_share = proj.var(axis=0) / Zte.var(axis=0).sum()
    vals_te, vecs_te = eig_corr(te)
    pc1_te = proj[:, 0]
    corr_te = float(np.corrcoef(pc1_te, spy.loc[te.index])[0, 1])
    cos_pc1 = float(abs(vecs[:, 0] @ vecs_te[:, 0]))
    cos_pc2 = float(abs(vecs[:, 1] @ vecs_te[:, 1]))

    loadings = pd.DataFrame(vecs[:, :3], index=STOCKS, columns=["PC1", "PC2", "PC3"])

    # rolling 252-day PC1 share
    roll = {}
    Rall = R.loc["2000":]
    for i in range(252, len(Rall), 21):
        w = Rall.iloc[i - 252:i]
        ev = np.linalg.eigvalsh(np.corrcoef(w.T.values))
        roll[w.index[-1]] = ev[-1] / ev.sum()
    roll = pd.Series(roll)

    out = {
        "stocks": N, "train": "2005-2014", "test": "2015-2025-10", "train_days": T,
        "share_top5_train": share[:5].tolist(), "eigen_top5_train": vals[:5].tolist(),
        "marchenko_pastur_edge": mp_edge, "above_mp_edge": int(np.sum(vals > mp_edge)),
        "shuffle_95pct_top_eigen": float(shuf_95[0]), "real_factors_vs_shuffle": real_factors,
        "pc1_corr_spy_train": corr_tr, "pc1_corr_spy_test": corr_te,
        "pc1_all_same_sign": bool((vecs[:, 0] > 0).all()),
        "oos_share_frozen_top5": oos_share[:5].tolist(), "share_top5_test_refit": (vals_te / vals_te.sum())[:5].tolist(),
        "cosine_pc1_train_vs_test": cos_pc1, "cosine_pc2_train_vs_test": cos_pc2,
        "loadings": loadings.round(3).to_dict(),
        "pc1_share_rolling_max": {"date": str(roll.idxmax().date()), "share": float(roll.max())},
        "pc1_share_rolling_min": {"date": str(roll.idxmin().date()), "share": float(roll.min())},
    }
    save_results("p4_pca", out)
    print({k: v for k, v in out.items() if k != "loadings"})
    print(loadings.round(2).to_string())

    # ---------- figures ----------
    k = 10
    fig, ax = plt.subplots(figsize=(7.5, 3.4))
    x = np.arange(1, k + 1)
    ax.bar(x - 0.2, vals[:k], width=0.4, color=BLUE, label="Real data, 2005-2014")
    ax.bar(x + 0.2, shuf_95[:k], width=0.4, color=GRAY, label="Shuffled data, 95th percentile")
    ax.axhline(mp_edge, color=INK2, ls="--", lw=1)
    ax.text(k + 0.4, mp_edge, f"pure-noise edge {mp_edge:.2f}", ha="right", va="bottom", color=INK2, fontsize=9)
    ax.text(1 - 0.2, vals[0], f"{share[0]:.0%}", ha="center", va="bottom", color=INK2, fontsize=9)
    ax.set_xticks(x, [f"PC{i}" for i in x])
    ax.set_ylabel("Eigenvalue")
    ax.set_title(f"{real_factors} factors stand above noise; PC1 alone is {share[0]:.0%} of all variance")
    ax.legend(loc="upper right")
    ax.grid(axis="x", visible=False)
    save_fig(fig, "p4_eigen")

    fig, ax = plt.subplots(figsize=(7.5, 3.6))
    colors = {"Tech": BLUE, "Banks": ORANGE, "Oil": AQUA, "Staples": "#f2a600", "Retail": "#ee7fac", "Pharma": "#6a4ce2"}
    order = [s for sec in SECTORS.values() for s in sec]
    sec_of = {s: sec for sec, ss in SECTORS.items() for s in ss}
    ax.bar(range(N), loadings.loc[order, "PC2"], color=[colors[sec_of[s]] for s in order])
    ax.set_xticks(range(N), order, rotation=60, fontsize=8)
    ax.axhline(0, color=INK2, lw=0.8)
    top = loadings.PC2.max() + 0.08
    ax.set_ylim(loadings.PC2.min() - 0.03, top + 0.02)
    for sec, ss in SECTORS.items():
        i0 = order.index(ss[0]); i1 = order.index(ss[-1])
        ax.text((i0 + i1) / 2, top, sec, ha="center", va="top", fontsize=8, color=INK2)
    ax.set_ylabel("PC2 loading")
    ax.set_title("PC2 splits banks and retail from defensive stocks (staples, pharma, oil)")
    ax.grid(axis="x", visible=False)
    save_fig(fig, "p4_pc2")

    fig, ax = plt.subplots(figsize=(9, 3.2))
    ax.plot(roll.index, roll * 100, color=BLUE)
    ax.set_ylabel("PC1 share, %")
    ax.set_title("Share of variance in the market factor, trailing 1 year: stocks move together in crises")
    for d, lab in [("2008-10-15", "2008"), ("2020-03-20", "2020")]:
        ax.annotate(lab, (pd.Timestamp(d), roll.asof(pd.Timestamp(d) + pd.Timedelta(days=180)) * 100), textcoords="offset points", xytext=(0, 6), ha="center", color=INK2, fontsize=9)
    save_fig(fig, "p4_absorption")


if __name__ == "__main__":
    main()
