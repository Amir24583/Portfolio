"""Run all five projects in order: writes results/*.json and public/quant/*.png."""

import runpy
from pathlib import Path

HERE = Path(__file__).resolve().parent
for name in ["p1_volatility", "p2_pairs", "p3_regimes", "p4_pca", "p5_direction"]:
    print(f"\n=== {name} ===")
    runpy.run_path(str(HERE / f"{name}.py"), run_name="__main__")
