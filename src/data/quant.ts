// The quant research section. Numbers are read from the JSON files that
// `python quant/run_all.py` writes, so the page and the code can't drift apart.
import p1 from "../../quant/results/p1_volatility.json";
import p2 from "../../quant/results/p2_pairs.json";
import p3 from "../../quant/results/p3_regimes.json";
import p4 from "../../quant/results/p4_pca.json";
import p5 from "../../quant/results/p5_direction.json";

const REPO = "https://github.com/Amir24583/Portfolio/blob/main/quant";

const pct = (x: number, d = 1) => `${(x * 100).toFixed(d)}%`;
const signed = (x: number, d = 1) => `${x >= 0 ? "+" : ""}${x.toFixed(d)}%`;
const pval = (p: number) => (p < 0.001 ? "p < 0.001" : `p = ${p.toFixed(2)}`);

export type Figure = { src: string; alt: string; width: number; height: number };

export type QuantProject = {
  slug: string;
  number: string;
  short: string;
  title: string;
  question: string;
  methods: string[];
  verdict: "holds" | "fails" | "mixed";
  verdictText: string;
  stats: { value: string; label: string }[];
  findings: string[];
  related?: string;
  figures: Figure[];
  code: string;
  split: string;
};

const fc = p1.forecast;

export const quantProjects: QuantProject[] = [
  {
    slug: "volatility",
    short: "Volatility",
    number: "01",
    title: "GARCH + ML volatility forecast",
    question:
      "Does a GARCH + machine-learning hybrid forecast next week's SPY volatility better than either alone, and does that matter once you trade on it?",
    methods: ["GARCH(1,1) by MLE", "HAR", "Gradient boosting", "Diebold-Mariano"],
    verdict: "mixed",
    verdictText: "Better forecast, not a better strategy",
    stats: [
      { value: signed(fc["GARCH + ML"].qlike_vs_har_pct), label: "forecast error vs HAR baseline" },
      { value: signed(p1.hybrid_vs_garch_qlike_pct), label: `vs GARCH alone, ${pval(p1.hybrid_vs_garch_dm[1])}` },
      {
        value: `${p1.dial["GARCH + ML"].sharpe.toFixed(2)} vs ${p1.dial["Naive 21-day"].sharpe.toFixed(2)}`,
        label: "Sharpe of a vol-target dial: hybrid vs trailing vol",
      },
    ],
    findings: [
      `GARCH(1,1) written from scratch and fitted by maximum likelihood (persistence ${p1.garch_params.persistence.toFixed(3)}).`,
      `The hybrid beats GARCH alone (${pval(p1.hybrid_vs_garch_dm[1])}), but beats boosting alone by only ${Math.abs(p1.hybrid_vs_ml_qlike_pct).toFixed(1)}% (${pval(p1.hybrid_vs_ml_dm[1])}): the trees already know what GARCH knows.`,
      `Used to size SPY, the most accurate forecast trades no better than plain 21-day volatility (bootstrap ${pval(p1.dial_sharpe_tests.hybrid_vs_naive.p)}).`,
    ],
    related:
      "My trading research system, moneybot, found the same in its test M02: an ML volatility forecast with 20% lower error made a worse risk dial than trailing volatility.",
    figures: [
      { src: "/quant/p1_forecast.png", alt: "GARCH and hybrid volatility forecasts against realized volatility around the 2020 crash", width: 1236, height: 557 },
      { src: "/quant/p1_loss.png", alt: "Out-of-sample QLIKE loss of each model relative to HAR", width: 1062, height: 543 },
      { src: "/quant/p1_dial.png", alt: "Sharpe ratio of a volatility-target dial built on each forecast", width: 1056, height: 518 },
    ],
    code: `${REPO}/p1_volatility.py`,
    split: `Train 1995-2012 · test 2013-2025 (${p1.test_days.toLocaleString()} days)`,
  },
  {
    slug: "pairs",
    short: "Pairs",
    number: "02",
    title: "Pairs trading and the multiple-testing trap",
    question:
      "Test all 91 pairs of 14 large stocks for cointegration. Do the pairs that pass keep behaving like pairs on data the search never saw?",
    methods: ["Engle-Granger", "Bonferroni", "Benjamini-Hochberg", "Z-score backtest"],
    verdict: "fails",
    verdictText: "Every pair found was noise",
    stats: [
      { value: `${p2.passed_raw_5pct} / ${p2.pairs}`, label: `passed at 5%; chance gives ${p2.expected_by_chance.toFixed(1)}` },
      { value: `${p2.passed_bonferroni}`, label: "survive a multiple-testing correction" },
      { value: `${p2.still_cointegrated_in_trading} / ${p2.passed_raw_5pct}`, label: "still cointegrated 2018-2025" },
    ],
    findings: [
      "The 14 stocks were fixed in advance and include the textbook pairs. KO/PEP, XOM/CVX and WMT/TGT never passed at all.",
      `The best pair, PG/JNJ (p = ${p2.passed_pairs[0].p_form.toFixed(3)}), drifted to a spread z-score of +${Math.round(p2.passed_pairs[0].max_abs_z)} after formation.`,
      `A book of all ${p2.passed_raw_5pct} passing pairs earned ${pct(p2.book_of_passed_pairs!.cagr)} a year over eight years, after 5 bps per leg.`,
    ],
    figures: [
      { src: "/quant/p2_pvalues.png", alt: "Histogram of 91 cointegration p-values against the flat line chance would give", width: 974, height: 543 },
      { src: "/quant/p2_spread.png", alt: "Spread z-score of the best pair, stable in formation and drifting away after", width: 1227, height: 532 },
    ],
    code: `${REPO}/p2_pairs.py`,
    split: "Formation 2010-2017 · trading 2018-2025",
  },
  {
    slug: "regimes",
    short: "Regimes",
    number: "03",
    title: "Market regimes with a Gaussian mixture",
    question:
      "Fitted only on data before 2008, can an unsupervised model spot the 2008 and 2020 crises as they happen, and does stepping aside help?",
    methods: ["Gaussian mixture", "Unsupervised", "Block bootstrap"],
    verdict: "mixed",
    verdictText: "Finds crises; no return edge",
    stats: [
      { value: pct(p3.flagged["2008-09_to_2009-03"], 0), label: "of Sep 2008 to Mar 2009 flagged" },
      { value: `${p3.vol_ratio_test.toFixed(1)}x`, label: "volatility in crisis vs calm" },
      {
        value: `${pct(p3.strategy["GMM regime switch"].max_drawdown, 0)} vs ${pct(p3.strategy["Buy and hold"].max_drawdown, 0)}`,
        label: "worst drawdown: switch vs hold",
      },
    ],
    findings: [
      `No labels and no data from 2008 on, yet it flags all of March 2020 and ${pct(p3.flagged["2017"], 0)} of calm 2017.`,
      `It measures risk, not direction: next-month returns after crisis days averaged ${signed(p3.fwd21_return_pct.crisis, 2)}, after calm days ${signed(p3.fwd21_return_pct.calm, 2)}.`,
      `Going to cash in crisis cut annual return from ${pct(p3.strategy["Buy and hold"].cagr)} to ${pct(p3.strategy["GMM regime switch"].cagr)}; the Sharpe gain is not significant (${pval(p3.sharpe_tests.gmm_vs_hold.p)}), and a plain volatility threshold agrees with it on ${pct(p3.agreement_with_vol_threshold, 0)} of days.`,
    ],
    related:
      "moneybot's tests of price-only timing (trend following A01, risk dial R01) on 25 ETFs reached the same verdict: real risk control, no return edge.",
    figures: [
      { src: "/quant/p3_regimes.png", alt: "SPY price with crisis days shaded, model frozen at the start of 2008", width: 1205, height: 557 },
      { src: "/quant/p3_scatter.png", alt: "Calm and crisis days by 21-day volatility and return", width: 924, height: 642 },
    ],
    code: `${REPO}/p3_regimes.py`,
    split: "Fit 1995-2007 · test 2008-2025",
  },
  {
    slug: "factors",
    short: "Factors",
    number: "04",
    title: "Hidden factors with PCA",
    question:
      "How many real common drivers are in 20 large stocks, which are signal rather than noise, and do they still hold a decade later?",
    methods: ["Eigen-decomposition", "Marchenko-Pastur", "Shuffle null"],
    verdict: "holds",
    verdictText: "Two real factors, stable out of sample",
    stats: [
      { value: pct(p4.share_top5_train[0], 0), label: "of all variance in one factor" },
      { value: p4.pc1_corr_spy_train.toFixed(2), label: "correlation of PC1 with SPY" },
      { value: `${p4.real_factors_vs_shuffle}`, label: "factors above both noise tests" },
    ],
    findings: [
      "PC2 splits banks and retailers from staples, pharma and oil. PC3 looks like a tidy retail factor but sits at the noise edge, so it does not count.",
      `Frozen 2005-2014 factors still explain ${pct(p4.oos_share_frozen_top5[0], 0)} of 2015-2025 variance through PC1 (cosine ${p4.cosine_pc1_train_vs_test.toFixed(2)} between decades).`,
      `The market factor's share swings from ${pct(p4.pc1_share_rolling_min.share, 0)} (2017) to ${pct(p4.pc1_share_rolling_max.share, 0)} (March 2020): diversification fails when it is needed.`,
    ],
    figures: [
      { src: "/quant/p4_eigen.png", alt: "Eigenvalues of real data against shuffled data and the Marchenko-Pastur edge", width: 1036, height: 532 },
      { src: "/quant/p4_pc2.png", alt: "PC2 loadings by stock, colored by sector", width: 1062, height: 585 },
      { src: "/quant/p4_absorption.png", alt: "Trailing one-year share of variance in PC1, peaking in 2008 and 2020", width: 1227, height: 507 },
    ],
    code: `${REPO}/p4_pca.py`,
    split: "Fit 2005-2014 · test 2015-2025",
  },
  {
    slug: "direction",
    short: "Direction",
    number: "05",
    title: "Can ML predict tomorrow's direction?",
    question:
      "A random forest calls 54% of days right. Is that skill, or just the market rising on more than half of all days?",
    methods: ["Random forest", "Walk-forward", "McNemar test", "AUC"],
    verdict: "fails",
    verdictText: "Beats a coin, not the real baseline",
    stats: [
      { value: pct(p5.models.rf.accuracy), label: "random forest accuracy" },
      { value: pct(p5.always_up_accuracy), label: 'just guess "up" every day' },
      { value: pval(p5.models.rf.mcnemar_vs_always_up.p), label: "forest vs always-up (McNemar)" },
    ],
    findings: [
      `Against a coin flip it looks like an edge (${pval(p5.models.rf.p_vs_coin)}). Its AUC is ${p5.models.rf.auc.toFixed(2)} and it predicts "up" on ${pct(p5.models.rf.share_predicted_up, 0)} of days.`,
      `Trading it earned ${pct(p5.trading["Random forest timing"].cagr)} a year against ${pct(p5.trading["Buy and hold"].cagr)} for holding SPY.`,
      "Every prediction is out of sample: the models are refitted each January on all earlier years only.",
    ],
    related:
      "moneybot's weekly version (test M01, 2001-2025) scored AUC 0.50 and earned 5.8% a year against 8.8% for holding SPY.",
    figures: [
      { src: "/quant/p5_accuracy.png", alt: "Accuracy of coin flip, logistic regression, random forest and always-up", width: 1114, height: 494 },
      { src: "/quant/p5_equity.png", alt: "Growth of one dollar, buy and hold against trading the forecast", width: 1232, height: 507 },
    ],
    code: `${REPO}/p5_direction.py`,
    split: `Walk-forward · test 2015-2025 (${p5.test_days.toLocaleString()} days)`,
  },
];

export const quantRepo = `${REPO}`;
