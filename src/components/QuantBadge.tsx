import type { QuantProject } from "@/data/quant";

const styles: Record<QuantProject["verdict"], string> = {
  holds: "border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-950/40 dark:text-emerald-300",
  mixed: "border-amber-600/30 bg-amber-50 text-amber-800 dark:border-amber-400/30 dark:bg-amber-950/40 dark:text-amber-300",
  fails: "border-rose-600/30 bg-rose-50 text-rose-800 dark:border-rose-400/30 dark:bg-rose-950/40 dark:text-rose-300",
};
const icons: Record<QuantProject["verdict"], string> = { holds: "✓", mixed: "≈", fails: "✗" };

export function QuantBadge({ project }: { project: QuantProject }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${styles[project.verdict]}`}
    >
      <span aria-hidden>{icons[project.verdict]}</span>
      {project.verdictText}
    </span>
  );
}
