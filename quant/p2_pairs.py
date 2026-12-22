"""Project 2: pairs trading, and why searching 91 pairs finds "cointegrated" ones by chance.

Question: if you test every pair of 14 large US stocks for cointegration, do the pairs that pass
keep behaving like pairs on data the search never saw?

Setup
- 14 stocks chosen before looking, including the textbook pairs (KO/PEP, XOM/CVX, HD/LOW,
  JPM/BAC/WFC, WMT/TGT). C(14, 2) = 91 pairs.
- Formation 2010-2017: Engle-Granger test on log prices (statsmodels `coint`, MacKinnon p-values).
- Multiple testing: compare the raw 5% count with what chance gives (91 x 0.05 = 4.55), with
  Bonferroni and with Benjamini-Hochberg at 5%.
- Trading 2018-2025-10 with formation-period hedge ratio, mean and std frozen: enter when the
  spread z-score passes +/-2, exit when it comes back inside +/-0.5, 5 bps per leg per trade.
  A trade needs short selling, which a cash account cannot do.
"""

from __future__ import annotations

import itertools

import numpy as np
import pandas as pd
from statsmodels.tsa.stattools import coint

from common import BLUE, GRAY, INK2, ORANGE, ann_stats, load_prices, save_fig, save_results
import matplotlib.pyplot as plt

TICKERS = ["KO", "PEP", "XOM", "CVX", "JPM", "BAC", "WFC", "HD", "LOW", "WMT", "TGT", "PG", "JNJ", "MSFT"]
FORM = ("2010-01-01", "2017-12-31")
TRADE = ("2018-01-01", "2025-10-24")
ENTRY, EXIT, COST = 2.0, 0.5, 0.0005


def hedge(a: pd.Series, b: pd.Series):
    beta, alpha = np.polyfit(b.values, a.values, 1)
    return alpha, beta


def trade_pair(la, lb, alpha, beta, mu, sd, ra, rb):
    """Daily returns of a z-score reversion rule on spread = la - alpha - beta*lb, decided at close t."""
    z = ((la - alpha - beta * lb) - mu) / sd
    pos = np.zeros(len(z))
    for t in range(1, len(z)):
        p = pos[t - 1]
        if p == 0:
            p = -1.0 if z.iloc[t] > ENTRY else (1.0 if z.iloc[t] < -ENTRY else 0.0)
        elif abs(z.iloc[t]) < EXIT:
            p = 0.0
        pos[t] = p
    pos = pd.Series(pos, index=z.index)
    wa, wb = 1 / (1 + abs(beta)), -beta / (1 + abs(beta))
    gross = pos.shift(1) * (wa * ra + wb * rb)
    trades = pos.diff().abs().fillna(0)
    return (gross - trades * 2 * COST).fillna(0), z, int((trades > 0).sum())


def main():
    px = load_prices()[TICKERS]
    lp = np.log(px)
    rets = px.pct_change()
    f, t = lp.loc[FORM[0]:FORM[1]], lp.loc[TRADE[0]:TRADE[1]]

    rows = []
    for a, b in itertools.combinations(TICKERS, 2):
        _, p_form, _ = coint(f[a], f[b])
        alpha, beta = hedge(f[a], f[b])
        s_form = f[a] - alpha - beta * f[b]
        _, p_trade, _ = coint(t[a], t[b])
        rows.append({"pair": f"{a}/{b}", "a": a, "b": b, "p_form": p_form, "p_trade": p_trade, "alpha": alpha, "beta": beta, "mu": s_form.mean(), "sd": s_form.std()})
    res = pd.DataFrame(rows).sort_values("p_form").reset_index(drop=True)
    m = len(res)

    raw = res[res.p_form < 0.05]
    bonf = res[res.p_form < 0.05 / m]
    ranks = np.arange(1, m + 1)
    bh_ok = res.p_form.values <= 0.05 * ranks / m
    bh = res.iloc[: (np.max(np.where(bh_ok)[0]) + 1) if bh_ok.any() else 0]

    tested = []
    for _, r in raw.iterrows():
        tt = t.index
        daily, z, ntr = trade_pair(t[r.a], t[r.b], r.alpha, r.beta, r.mu, r.sd, rets[r.a].loc[tt], rets[r.b].loc[tt])
        st = ann_stats(daily)
        tested.append({"pair": r.pair, "p_form": r.p_form, "p_trade": r.p_trade, "trades": ntr, "end_z": float(z.iloc[-1]),
                       "max_abs_z": float(z.abs().max()), "cagr": st["cagr"], "sharpe": st["sharpe"], "max_drawdown": st["max_drawdown"]})
        r["daily"] = daily
    tested_df = pd.DataFrame(tested)
    still = int((tested_df.p_trade < 0.05).sum()) if len(tested_df) else 0

    # equal-weight book of every pair that passed the raw 5% test
    book = None
    if len(raw):
        dailies = []
        for _, r in raw.iterrows():
            d, _, _ = trade_pair(t[r.a], t[r.b], r.alpha, r.beta, r.mu, r.sd, rets[r.a].loc[t.index], rets[r.b].loc[t.index])
            dailies.append(d)
        book = ann_stats(pd.concat(dailies, axis=1).mean(axis=1))

    textbook = res[res.pair.isin(["KO/PEP", "XOM/CVX", "HD/LOW", "JPM/BAC", "WMT/TGT"])][["pair", "p_form", "p_trade"]]

    out = {
        "tickers": TICKERS, "pairs": m, "formation": "2010-2017", "trading": "2018-2025-10",
        "passed_raw_5pct": int(len(raw)), "expected_by_chance": 0.05 * m,
        "passed_bonferroni": int(len(bonf)), "passed_bh_fdr": int(len(bh)),
        "frac_p_below_05_form": float((res.p_form < 0.05).mean()), "frac_p_below_05_trade": float((res.p_trade < 0.05).mean()),
        "passed_pairs": tested, "still_cointegrated_in_trading": still,
        "book_of_passed_pairs": book, "textbook_pairs": textbook.to_dict("records"),
        "rule": {"entry_z": ENTRY, "exit_z": EXIT, "cost_bps_per_leg": COST * 1e4},
    }
    save_results("p2_pairs", out)
    print(f"{len(raw)} of {m} passed at 5% (chance: {0.05*m:.2f}); Bonferroni {len(bonf)}; BH {len(bh)}; still cointegrated after: {still}")
    print(tested_df.to_string())
    print(textbook.to_string())
    print("book", book)

    # ---------- figures ----------
    fig, ax = plt.subplots(figsize=(7, 3.2))
    bins = np.linspace(0, 1, 21)
    ax.hist(res.p_form, bins=bins, color=BLUE, edgecolor="white", linewidth=2, label="Formation 2010-2017")
    ax.axhline(m / 20, color=INK2, ls="--", lw=1)
    ax.text(0.99, m / 20 + 0.3, "what pure chance gives per bin", ha="right", va="bottom", color=INK2, fontsize=9)
    ax.set_xlabel("Engle-Granger p-value")
    ax.set_ylabel("Pairs")
    ax.set_title(f"91 pair tests: {len(raw)} under 5%, {0.05*m:.1f} expected by chance")
    ax.grid(axis="x", visible=False)
    save_fig(fig, "p2_pvalues")

    if len(raw):
        best = raw.iloc[0]
        s_all = (lp[best.a] - best.alpha - best.beta * lp[best.b]).loc[FORM[0]:TRADE[1]]
        z = (s_all - best.mu) / best.sd
        fig, ax = plt.subplots(figsize=(9, 3.4))
        zf, zt = z.loc[: FORM[1]], z.loc[TRADE[0]:]
        ax.plot(zf.index, zf, color=BLUE, lw=1.1, label="Formation (pair found)")
        ax.plot(zt.index, zt, color=ORANGE, lw=1.1, label="Trading (never seen)")
        for lvl in (-ENTRY, ENTRY):
            ax.axhline(lvl, color=GRAY, ls="--", lw=0.9)
        ax.axvline(pd.Timestamp(TRADE[0]), color=INK2, lw=0.8)
        ax.set_ylabel("Spread z-score")
        ax.set_title(f"{best.pair}: best formation p = {best.p_form:.3f}, trading-period p = {best.p_trade:.2f}")
        ax.legend(loc="upper left")
        save_fig(fig, "p2_spread")


if __name__ == "__main__":
    main()
