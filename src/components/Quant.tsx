import Link from "next/link";
import { quantProjects } from "@/data/quant";
import { QuantBadge } from "./QuantBadge";

// Home-page teaser for the quant research section.
export function Quant() {
  return (
    <section id="quant" className="mx-auto max-w-4xl px-6 py-16">
      <h2 className="mb-2 font-mono text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
        Quant research
      </h2>
      <p className="mb-6 max-w-2xl text-zinc-600 dark:text-zinc-400">
        Five classic quant projects on 30 years of free market data. Each model is fitted on the
        past, frozen, and judged on years it never saw against the hardest simple baseline.
        Some results hold up. Some don&apos;t, and the write-ups show exactly why.
      </p>
      <ol className="divide-y divide-black/5 overflow-hidden rounded-xl border border-black/10 dark:divide-white/5 dark:border-white/10">
        {quantProjects.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/quant#${p.slug}`}
              className="flex flex-col gap-2 bg-white p-4 transition-colors hover:bg-zinc-50 sm:flex-row sm:items-center sm:justify-between dark:bg-zinc-900 dark:hover:bg-zinc-800/60"
            >
              <span className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-zinc-400">{p.number}</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{p.title}</span>
              </span>
              <QuantBadge project={p} />
            </Link>
          </li>
        ))}
      </ol>
      <Link
        href="/quant"
        className="mt-5 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
      >
        Read the five write-ups →
      </Link>
    </section>
  );
}
