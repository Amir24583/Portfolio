export function SectionHeading({
  index,
  title,
  as: Tag = "h2",
}: {
  index: string;
  title: string;
  as?: "h2" | "h3";
}) {
  return (
    <Tag className="mb-8 flex items-center gap-4 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
      <span className="text-indigo-600 dark:text-cyan-400">{index}</span>
      <span>{title}</span>
      <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-black/10 to-transparent dark:from-white/10" />
    </Tag>
  );
}
