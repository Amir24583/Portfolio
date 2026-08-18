import { profile } from "@/data/profile";

export function About() {
  return (
    <section id="about" className="mx-auto max-w-4xl px-6 py-16">
      <h2 className="mb-6 font-mono text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
        About
      </h2>
      <p className="max-w-2xl text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">
        {profile.bio}
      </p>
      <div className="mt-8 flex flex-wrap gap-2">
        {profile.skills.map((skill) => (
          <span
            key={skill}
            className="rounded-full border border-black/10 px-3 py-1 text-sm text-zinc-700 dark:border-white/10 dark:text-zinc-300"
          >
            {skill}
          </span>
        ))}
      </div>
    </section>
  );
}
