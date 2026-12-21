"""Shared helpers: data loading, results output and one plot style for all five projects."""

from __future__ import annotations

import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import pandas as pd  # noqa: E402

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data" / "prices.csv.gz"
RESULTS = ROOT / "results"
FIGURES = ROOT.parent / "public" / "quant"

# Validated categorical slots (light surface) plus text inks.
BLUE, ORANGE, AQUA = "#257de0", "#f47230", "#00b894"
GRAY, INK, INK2, GRID = "#9c9c9c", "#191919", "#666666", "#e6e6e6"

TRADING_DAYS = 252


def load_prices() -> pd.DataFrame:
    return pd.read_csv(DATA, index_col="date", parse_dates=True)


def log_returns(px: pd.DataFrame | pd.Series) -> pd.DataFrame | pd.Series:
    return np.log(px).diff().dropna(how="all")


def save_results(name: str, results: dict) -> None:
    RESULTS.mkdir(exist_ok=True)
    path = RESULTS / f"{name}.json"
    path.write_text(json.dumps(results, indent=2, default=float) + "\n")
    print(f"wrote {path.relative_to(ROOT.parent)}")


def style() -> None:
    plt.rcParams.update(
        {
            "figure.facecolor": "white",
            "axes.facecolor": "white",
            "axes.edgecolor": GRID,
            "axes.labelcolor": INK2,
            "axes.titlecolor": INK,
            "axes.titlesize": 12,
            "axes.titleweight": "bold",
            "axes.titlelocation": "left",
            "axes.spines.top": False,
            "axes.spines.right": False,
            "axes.grid": True,
            "grid.color": GRID,
            "grid.linewidth": 0.8,
            "xtick.color": INK2,
            "ytick.color": INK2,
            "font.size": 10,
            "legend.frameon": False,
            "lines.linewidth": 1.6,
            "savefig.dpi": 160,
            "savefig.bbox": "tight",
        }
    )


def save_fig(fig, name: str) -> None:
    FIGURES.mkdir(parents=True, exist_ok=True)
    path = FIGURES / f"{name}.png"
    fig.savefig(path)
    plt.close(fig)
    print(f"wrote {path.relative_to(ROOT.parent)}")


def ann_stats(daily: pd.Series) -> dict:
    """Annual return, volatility, Sharpe (rf=0) and worst drawdown of a daily simple-return series."""
    daily = daily.dropna()
    growth = (1 + daily).cumprod()
    years = len(daily) / TRADING_DAYS
    cagr = growth.iloc[-1] ** (1 / years) - 1
    vol = daily.std() * np.sqrt(TRADING_DAYS)
    sharpe = daily.mean() / daily.std() * np.sqrt(TRADING_DAYS)
    mdd = (growth / growth.cummax() - 1).min()
    return {"cagr": cagr, "vol": vol, "sharpe": sharpe, "max_drawdown": mdd}


style()


def sharpe_diff_test(a: pd.Series, b: pd.Series, block: int = 21, reps: int = 2000, seed: int = 0) -> dict:
    """Circular block bootstrap of Sharpe(a) - Sharpe(b) on aligned daily returns.

    Returns the observed difference and a two-sided p-value for "no difference",
    from the bootstrap distribution centred on zero.
    """
    df = pd.concat([a, b], axis=1).dropna().values
    n = len(df)

    def sh(x):
        return x.mean(0) / x.std(0) * np.sqrt(TRADING_DAYS)

    obs = sh(df)
    obs_d = obs[0] - obs[1]
    rng = np.random.default_rng(seed)
    nb = int(np.ceil(n / block))
    diffs = np.empty(reps)
    for i in range(reps):
        starts = rng.integers(0, n, nb)
        idx = (starts[:, None] + np.arange(block)[None, :]).ravel()[:n] % n
        s = sh(df[idx])
        diffs[i] = s[0] - s[1]
    p = float(np.mean(np.abs(diffs - diffs.mean()) >= abs(obs_d)))
    return {"diff": float(obs_d), "p": p}
