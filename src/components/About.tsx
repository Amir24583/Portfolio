import { profile } from "@/data/profile";
import { SectionHeading } from "./SectionHeading";

export function About() {
  return (
    <section id="about" className="mx-auto max-w-5xl scroll-mt-20 px-6 py-20">
      <SectionHeading index="01" title="About" />
      <div className="reveal grid gap-10 md:grid-cols-[1.4fr_1fr]">
        <p className="text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">{profile.bio}</p>
        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-wider text-zinc-500">Toolbox</p>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-black/10 bg-zinc-50 px-2.5 py-1 font-mono text-xs text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
