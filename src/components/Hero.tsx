import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { quantProjects } from "@/data/quant";
import { HeroArt } from "./HeroArt";
import { SplitText } from "./SplitText";
import { GithubIcon, LinkedInIcon, MailIcon } from "./icons";

export function Hero() {
  const stats = [
    { value: projects.length, label: "projects" },
    { value: quantProjects.length, label: "quant studies" },
    { value: new Set(projects.flatMap((p) => p.tags)).size, label: "tools & topics" },
  ];
  return (
    <section id="top" className="relative isolate -mt-[60px] overflow-hidden">
      <HeroArt />
      <div className="hero-content mx-auto flex max-w-5xl flex-col gap-7 px-6 pb-28 pt-36 sm:pt-48">
        <p className="inline-flex w-fit items-center gap-2 rounded-full border border-black/10 bg-white/70 px-3 py-1 font-mono text-xs text-zinc-600 backdrop-blur dark:border-white/10 dark:bg-black/40 dark:text-zinc-400">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          {profile.location}
        </p>
        <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-zinc-900 sm:text-7xl dark:text-zinc-50">
          <SplitText text={`Hi, I'm ${profile.name.split(" ")[0]}.`} />
          <span className="mt-3 block pb-1 font-serif text-4xl font-normal italic tracking-normal sm:text-5xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-cyan-300">
            Software &amp; cybersecurity engineer.
          </span>
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
          {profile.tagline}
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href="#projects"
            className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/10 transition hover:-translate-y-0.5 hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            View projects
          </a>
          <a
            href="#contact"
            className="rounded-full border border-black/10 bg-white/60 px-5 py-2.5 text-sm font-medium text-zinc-800 backdrop-blur transition hover:-translate-y-0.5 hover:border-black/20 dark:border-white/15 dark:bg-black/30 dark:text-zinc-200 dark:hover:border-white/30"
          >
            Get in touch
          </a>
          <div className="ml-2 flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
            <a href={profile.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
              <GithubIcon className="size-5" />
            </a>
            <a href={profile.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
              <LinkedInIcon className="size-5" />
            </a>
            <a href={`mailto:${profile.email}`} aria-label="Email" className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
              <MailIcon className="size-5" />
            </a>
          </div>
        </div>
        <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                {s.value}
                <span className="ml-2 align-middle text-xs font-normal uppercase tracking-wider text-zinc-500">
                  {s.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
