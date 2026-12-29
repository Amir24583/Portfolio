import type { Metadata } from "next";
import Image from "next/image";
import { ViewTransition } from "react";
import { Footer } from "@/components/Footer";
import { GithubIcon } from "@/components/icons";
import { Nav } from "@/components/Nav";
import { QuantBadge } from "@/components/QuantBadge";
import { profile } from "@/data/profile";
import { quantProjects, quantRepo } from "@/data/quant";

export const metadata: Metadata = {
  title: `Quant research — ${profile.name}`,
  description:
    "Five quant projects with honest out-of-sample tests: GARCH + ML volatility, pairs trading, market regimes, PCA factors and ML direction prediction.",
};

export default function QuantPage() {
  return (
    <>
      <Nav />
      <ViewTransition name="page">
        <main className="flex-1">
          <header className="mx-auto max-w-4xl px-6 pb-8 pt-16">
            <p className="mb-3 font-mono text-sm font-semibold uppercase tracking-wider text-zinc-500">
              Quant research
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-100">
              Five projects, judged on data they never saw
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              Every model here is fitted on one period, frozen, and tested on a
              later one against the simplest baseline that could explain the
              result, with a significance test and trading costs. One result
              holds up cleanly, two only partly, and two fall apart, which is
              the most useful thing a backtest can tell you.
            </p>
            <p className="mt-4 text-sm text-zinc-500">
              Daily adjusted prices for 20 large US stocks, SPY and the VIX,
              1995 to October 2025 (Yahoo Finance). Python: numpy, pandas,
              scipy, scikit-learn, statsmodels.{" "}
              <a
                href={quantRepo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-zinc-800 hover:text-indigo-600 dark:text-zinc-200 dark:hover:text-indigo-400"
              >
                <GithubIcon className="size-3.5" />
                All code
              </a>
            </p>
            <nav className="mt-8 flex flex-wrap gap-2">
              {quantProjects.map((p) => (
                <a
                  key={p.slug}
                  href={`#${p.slug}`}
                  className="rounded-full border border-black/10 px-3 py-1 text-sm text-zinc-700 transition-colors hover:border-indigo-500 hover:text-indigo-600 dark:border-white/10 dark:text-zinc-300 dark:hover:text-indigo-400"
                >
                  {p.number} · {p.short}
                </a>
              ))}
            </nav>
          </header>

          {quantProjects.map((p) => (
            <article
              key={p.slug}
              id={p.slug}
              className="mx-auto max-w-4xl scroll-mt-20 border-t border-black/5 px-6 py-14 dark:border-white/5"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-sm text-zinc-400">
                  PROJECT {p.number}
                </span>
                <QuantBadge project={p} />
              </div>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                {p.title}
              </h2>
              <p className="mt-3 max-w-2xl text-zinc-600 dark:text-zinc-400">
                {p.question}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.methods.map((m) => (
                  <span
                    key={m}
                    className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                  >
                    {m}
                  </span>
                ))}
              </div>

              <dl className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {p.stats.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900"
                  >
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                      {s.value}
                    </dd>
                    <dd className="mt-1 text-sm text-zinc-500">{s.label}</dd>
                  </div>
                ))}
              </dl>

              <ul className="mt-8 max-w-2xl list-disc space-y-2 pl-5 text-zinc-700 marker:text-zinc-400 dark:text-zinc-300">
                {p.findings.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              {p.related && (
                <p className="mt-5 max-w-2xl border-l-2 border-indigo-500/60 pl-4 text-sm text-zinc-600 dark:text-zinc-400">
                  {p.related}
                </p>
              )}

              <div className="mt-8 grid grid-cols-1 gap-4">
                {p.figures.map((f) => (
                  <figure
                    key={f.src}
                    className="overflow-hidden rounded-xl border border-black/10 bg-white p-3 dark:border-white/10"
                  >
                    <Image
                      src={f.src}
                      alt={f.alt}
                      width={f.width}
                      height={f.height}
                      sizes="(min-width: 896px) 848px, 100vw"
                      className="h-auto w-full"
                    />
                  </figure>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-zinc-500">
                <span className="font-mono text-xs">{p.split}</span>
                <a
                  href={p.code}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-zinc-800 hover:text-indigo-600 dark:text-zinc-200 dark:hover:text-indigo-400"
                >
                  <GithubIcon className="size-3.5" />
                  Code
                </a>
              </div>
            </article>
          ))}

          <section className="mx-auto max-w-4xl border-t border-black/5 px-6 py-10 text-sm text-zinc-500 dark:border-white/5">
            Project ideas from a TikTok carousel by @datascibykashi. All code
            here is written from scratch, with longer samples, frozen
            out-of-sample tests and stricter baselines, so two of the
            conclusions differ from the original.
          </section>
        </main>
      </ViewTransition>
      <Footer />
    </>
  );
}
