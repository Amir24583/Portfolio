"""Build quant/data/prices.csv.gz: daily adjusted closes for every symbol the projects use.

Two sources, same output:
  python quant/data/build_dataset.py --from-dir /path/to/yahoo_daily   # folder of SYMBOL.csv(.gz) files
  python quant/data/build_dataset.py                                   # download from Yahoo's chart API

The committed file was built from a 2025-10-24 snapshot of Yahoo daily data, so every
number in the write-ups can be reproduced without a network connection.
"""

from __future__ import annotations

import argparse
import json
import time
import urllib.request
from pathlib import Path

import pandas as pd

STOCKS = [
    "AAPL", "MSFT", "INTC", "CSCO", "IBM",   # tech
    "JPM", "BAC", "WFC",                     # banks
    "XOM", "CVX",                            # oil
    "KO", "PEP", "PG",                       # staples
    "WMT", "TGT", "HD", "LOW",               # retail
    "JNJ", "PFE", "MRK",                     # pharma
]
EXTRA = ["SPY", "^VIX"]
SYMBOLS = STOCKS + EXTRA
START, END = "1995-01-01", "2025-10-24"
OUT = Path(__file__).with_name("prices.csv.gz")


def from_dir(folder: Path) -> pd.DataFrame:
    cols = {}
    for sym in SYMBOLS:
        path = next(p for p in (folder / f"{sym}.csv.gz", folder / f"{sym}.csv") if p.exists())
        df = pd.read_csv(path, index_col="date", parse_dates=True)
        cols[sym] = df["adj_close"] if "adj_close" in df else df["close"]
    return pd.DataFrame(cols)


def from_yahoo() -> pd.DataFrame:
    p1 = int(pd.Timestamp(START).timestamp())
    p2 = int((pd.Timestamp(END) + pd.Timedelta(days=1)).timestamp())
    cols = {}
    for sym in SYMBOLS:
        url = (
            f"https://query1.finance.yahoo.com/v8/finance/chart/{sym}"
            f"?period1={p1}&period2={p2}&interval=1d&events=div,splits"
        )
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (quant-portfolio)"})
        with urllib.request.urlopen(req, timeout=30) as r:
            res = json.load(r)["chart"]["result"][0]
        idx = pd.to_datetime(res["timestamp"], unit="s").normalize()
        ind = res["indicators"]
        series = ind["adjclose"][0]["adjclose"] if "adjclose" in ind else ind["quote"][0]["close"]
        cols[sym] = pd.Series(series, index=idx)
        time.sleep(0.5)
    return pd.DataFrame(cols)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--from-dir", type=Path, help="folder of Yahoo daily CSVs (date, adj_close columns)")
    args = ap.parse_args()
    px = from_dir(args.from_dir) if args.from_dir else from_yahoo()
    px = px.loc[START:END].sort_index()
    px = px[px["SPY"].notna()]  # trading days only
    px.index.name = "date"
    px.round(6).to_csv(OUT, compression="gzip")
    print(f"wrote {OUT} {px.shape} {px.index[0].date()} .. {px.index[-1].date()}")


if __name__ == "__main__":
    main()
