# Quant research: five projects, each with an honest out-of-sample test

Five classic quant projects built from scratch on free daily data. Each one fits on one
period, freezes the model, and is judged on a later period it never saw, against a
baseline that is hard to beat. Some of them work. Two of them fall apart once tested properly,
and the write-up says so, because seeing that is most of the skill.

| # | Project | Method | Out-of-sample verdict |
|---|---------|--------|-----------------------|
| 1 | [Volatility forecast](#1-garch--ml-volatility-forecast) | GARCH(1,1) by MLE, HAR, gradient boosting | Hybrid cuts forecast error 12% vs HAR and 7% vs GARCH (significant), but no better than ML alone, and **trading on it is no better than trailing volatility** |
| 2 | [Pairs trading](#2-pairs-trading-and-the-multiple-testing-trap) | Engle-Granger cointegration over 91 pairs | 6 pairs "pass" where chance gives 4.6; **0 survive a multiple-testing correction, 0 stay cointegrated** |
| 3 | [Market regimes](#3-market-regimes-with-a-gaussian-mixture) | 2-state Gaussian mixture, unsupervised | Fitted before 2008, it flags 100% of Sep 2008 to Mar 2009 and all of Mar 2020; it measures risk, **not direction** |
| 4 | [Hidden factors](#4-hidden-factors-with-pca) | Eigen-decomposition by hand, noise tests | One factor is 49% of all variance (0.96 corr. with SPY); 2 factors beat a noise null; PC1 is stable a decade later |
| 5 | [Predict tomorrow](#5-can-ml-predict-tomorrows-direction) | Random forest, logistic regression, walk-forward | 54.4% accuracy beats a coin (p < 0.001) but **not "always guess up" (54.8%)** |

```bash
pip install -r quant/requirements.txt
cd quant && python run_all.py          # about 40 seconds; writes results/*.json and ../public/quant/*.png
```

**Data.** [`data/prices.csv.gz`](data/prices.csv.gz) holds daily adjusted closes for 20 large
US stocks from six sectors, SPY and the VIX, 1995-01-03 to 2025-10-24, from a Yahoo Finance
snapshot. [`data/build_dataset.py`](data/build_dataset.py) rebuilds it from a folder of Yahoo
CSVs or straight from Yahoo's chart API (Yahoo restates adjusted prices over time, so a fresh
download can move the last digit of a result). All 20 stocks are companies that survived to
2025, which flatters any stock-level backtest; the projects that trade use SPY or say so.

**House rules for every project.** Fit on the past, freeze, then test on the future. Compare with the
simplest baseline that could explain the result. Report a p-value for the comparison that
matters, not the one that flatters. Charge trading costs.

---

## 1. GARCH + ML volatility forecast

[`p1_volatility.py`](p1_volatility.py) · train 1995-2012 · test 2013-2025 (3,219 days)

**Question.** Does a GARCH + machine-learning hybrid forecast next week's SPY volatility better
than either alone, and is the gain big enough to matter once you trade on it?

**How.** The target is realized variance over the next 5 trading days. GARCH(1,1) is fitted by
maximum likelihood in about 30 lines of numpy and scipy (persistence alpha + beta = 0.991).
HAR (Corsi 2009, linear in 1-, 5- and 22-day realized variance) is the standard strong baseline.
The ML model is gradient boosting on realized-variance and return features; the hybrid adds the
GARCH forecast as one more feature. Loss is QLIKE, which stays fair when the realized-variance
proxy is noisy. Every model is compared with a Diebold-Mariano test using Newey-West errors,
because the 5-day targets overlap.

| Model | QLIKE vs HAR | DM p-value vs HAR |
|-------|-------------:|------------------:|
| Naive 21-day variance | +27.7% | < 0.001 |
| GARCH(1,1) | -5.9% | 0.001 |
| ML (boosting) | -12.0% | < 0.001 |
| **GARCH + ML** | **-12.4%** | < 0.001 |

The hybrid beats GARCH alone by 6.9% (p = 0.008), so that part of the claim holds. It beats ML
alone by only 0.4% (p = 0.64), which is noise: the boosted trees already learn what GARCH knows.

**Does it trade better?** Each forecast drives a volatility-target dial on SPY: hold
min(1, 15% / forecast), no leverage, 2 bps per unit traded.

| Dial built on | Sharpe | Annual return | Worst drawdown |
|---------------|-------:|--------------:|---------------:|
| Buy and hold | 0.89 | 14.7% | -33.7% |
| Naive 21-day | 1.02 | 12.8% | -18.7% |
| GARCH(1,1) | 1.03 | 12.7% | -18.6% |
| HAR | 1.03 | 12.6% | -17.5% |
| GARCH + ML | 1.00 | 12.0% | -18.4% |

The most accurate forecast makes the dial no better (Sharpe difference vs naive -0.02, block
bootstrap p = 0.63). The dial itself trades return for a much smaller drawdown, and even its
Sharpe gain over holding is not significant (p = 0.25). My trading research project, moneybot,
reached the same verdict on its own data (test M02): an ML volatility forecast with 20% lower
error made a worse risk dial than plain trailing volatility. A better forecast is not a better
strategy if the strategy only needs the rough level.

![Forecasts around the 2020 crash](../public/quant/p1_forecast.png)
![Forecast error vs HAR](../public/quant/p1_loss.png)
![Sharpe of the dial](../public/quant/p1_dial.png)

---

## 2. Pairs trading and the multiple-testing trap

[`p2_pairs.py`](p2_pairs.py) · formation 2010-2017 · trading 2018-2025

**Question.** Test every pair of 14 large stocks for cointegration. Do the pairs that pass keep
behaving like pairs on data the search never saw?

**How.** The 14 stocks were fixed before looking and include the textbook pairs (KO/PEP,
XOM/CVX, HD/LOW, JPM/BAC/WFC, WMT/TGT), giving C(14, 2) = 91 Engle-Granger tests on log prices
(MacKinnon p-values via statsmodels). Passing pairs trade from 2018 with the formation hedge
ratio, mean and standard deviation frozen: enter at a spread z-score of +/-2, exit inside +/-0.5,
5 bps per leg.

**Result.**

- 6 of 91 pairs pass at 5%. Pure chance gives 91 x 0.05 = 4.6. The p-value histogram is close
  to the flat line chance would draw.
- After Bonferroni (p < 0.05 / 91) **0 pairs** survive. After Benjamini-Hochberg false-discovery
  control, also 0.
- Retesting the 6 on 2018-2025: **0 of 6** are still cointegrated (p from 0.27 to 0.84). The best
  one, PG/JNJ (formation p = 0.001), drifted to a spread z-score of +17.
- An equal-weight book of all 6 earned 0.7% a year (Sharpe 0.17) over eight years.
- The textbook pairs never passed in the first place: KO/PEP p = 0.43, XOM/CVX 0.44, WMT/TGT 0.91.

The lesson is the multiple-testing trap. Search enough pairs and some pass by luck, and the lucky
ones break exactly when you start trading them. (Pairs also need short selling, which a cash
account cannot do.)

![p-value histogram](../public/quant/p2_pvalues.png)
![Best pair's spread before and after](../public/quant/p2_spread.png)

---

## 3. Market regimes with a Gaussian mixture

[`p3_regimes.py`](p3_regimes.py) · fit 1995-2007 · test 2008-2025

**Question.** Fitted only on data before 2008, can an unsupervised model spot 2008 and 2020 as
they happen, and does stepping aside in "crisis" beat holding?

**How.** Features at each close use only the past: SPY's 21-day mean return and 21-day
volatility. A two-component Gaussian mixture is fitted on 1995-2007 and frozen. Each later day
is labelled from that day's features alone. The trading test holds SPY in calm and cash in crisis,
switching at the next close for 2 bps. A plain rule, "out when 21-day volatility is above its
training 85th percentile", checks what the mixture adds.

**Result.**

- With no labels and no data from 2008 or later, it flags 81% of 2008, **100%** of Sep 2008 to
  Mar 2009, all of March 2020, 91% of 2022 and 0% of calm 2017. Crisis days have 2.5x the
  volatility of calm ones.
- It agrees with the plain volatility threshold on 85% of days. The scatter shows why: the
  mixture mostly splits on volatility.
- It is a risk detector, not a direction forecast. The average next-month return after a crisis
  day was +0.97%, against +0.87% after a calm day.
- Switching to cash cut the worst drawdown from -52% to -19% but cut annual return from 11.1% to
  7.5%. The Sharpe gain (0.74 vs 0.63) is not significant (block bootstrap p = 0.60), and the
  plain threshold did a little better than the mixture. (Cash earns 0% here; T-bills would help
  the switch a little.)

moneybot tested this family of price-only market timing (A01 trend following, R01 risk dial) on
25 ETFs and found the same: real risk control, no return edge.

![Crisis regimes](../public/quant/p3_regimes.png)
![What the mixture splits on](../public/quant/p3_scatter.png)

---

## 4. Hidden factors with PCA

[`p4_pca.py`](p4_pca.py) · fit 2005-2014 · test 2015-2025

**Question.** How many real common drivers are in 20 large stocks, which are signal rather than
noise, and do factors found in one decade still explain the next?

**How.** Eigen-decomposition of the 20 x 20 correlation matrix of daily log returns, with numpy
only. Two noise checks: the Marchenko-Pastur upper edge for a random correlation matrix of the
same shape (1.19 here), and a shuffle test that permutes each stock in time 200 times, keeping
each stock's distribution and destroying co-movement. Out of sample, the 2005-2014 eigenvectors
are frozen and applied to 2015-2025 returns.

**Result.**

- PC1 explains **49%** of all variance; every stock loads on it with the same sign; it correlates
  0.96 with SPY. It is the market.
- **2 factors** beat both noise tests. PC2 splits banks and retailers from staples, pharma and oil
  (a cyclical vs defensive factor). PC3 and PC4 sit at the noise edge, even though PC3's
  loadings look like a clean retail factor: a reminder that a tidy story is not a test.
- Out of sample, the frozen PC1 still explains 40% of variance and correlates 0.90 with SPY; its
  direction barely moves (cosine 0.99 between the decades). PC2 is less stable (cosine 0.70).
- The market factor's share swings with fear: from 19% (Nov 2017) to 67% (Mar 2020) on a trailing
  year. Diversification across stocks fails exactly when it is needed.

![Eigenvalues vs noise](../public/quant/p4_eigen.png)
![PC2 loadings](../public/quant/p4_pc2.png)
![PC1 share over time](../public/quant/p4_absorption.png)

---

## 5. Can ML predict tomorrow's direction?

[`p5_direction.py`](p5_direction.py) · walk-forward, refit every January · test 2015-2025 (2,719 days)

**Question.** A random forest calls about 54% of days right. Is that skill, or just the fact that
the market rises on more than half of all days?

**How.** The target is "SPY closes higher tomorrow". Features at close t: the last 5 daily returns,
21-day volatility, 21-day momentum, the VIX and its 5-day change. Each year from 2015 is predicted
by models trained on every earlier year since 1996. The baselines are a coin flip and "always
guess up". The fair test is McNemar's, on the days where the model and always-up disagree.

| | Accuracy | vs coin flip | vs always-up |
|-|---------:|-------------:|-------------:|
| Always guess up | 54.8% | | |
| Random forest | 54.4% | p < 0.001 | McNemar p = 0.68 |
| Logistic regression | 54.7% | p < 0.001 | McNemar p = 1.00 |

- Against a coin, the forest looks like an edge. Against the right baseline, it is slightly
  worse. Its AUC is 0.51, and it predicts "up" on 86% of days, so most of its accuracy is the
  market's upward drift.
- Trading it (in SPY on predicted-up days, cash otherwise) earned 9.9% a year against 13.6% for
  holding, Sharpe 0.64 vs 0.80 (p = 0.095).

moneybot ran the weekly version of this test (M01, 2001-2025): AUC 0.50 and 5.8% a year against
8.8% for holding SPY. ML adds a fitter, not information.

![Accuracy vs baselines](../public/quant/p5_accuracy.png)
![Trading the forecast](../public/quant/p5_equity.png)

---

### Inspiration and credit

The five project ideas come from a TikTok carousel by @datascibykashi ("5 quant projects").
Everything here is written from scratch, with different data, longer samples, frozen
out-of-sample tests and the stricter baselines above, so some numbers and two of the
conclusions differ from the original.
