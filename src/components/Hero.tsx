import { profile } from "@/data/profile";
import { GithubIcon, LinkedInIcon, MailIcon, TwitterIcon } from "./icons";

export function Hero() {
  return (
    <section
      id="top"
      className="mx-auto flex max-w-4xl flex-col gap-6 px-6 pb-20 pt-16 sm:pt-24"
    >
      <p className="font-mono text-sm text-indigo-600 dark:text-indigo-400">
        Hi, I&apos;m {profile.name.split(" ")[0]} 👋
      </p>
      <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
        {profile.role}
      </h1>
      <p className="max-w-xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
        {profile.tagline}
      </p>
      <div className="flex flex-wrap items-center gap-4 pt-2">
        <a
          href="#projects"
          className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          View projects
        </a>
        <a
          href="#contact"
          className="rounded-full border border-black/10 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:border-black/20 dark:border-white/15 dark:text-zinc-200 dark:hover:border-white/30"
        >
          Get in touch
        </a>
        <div className="ml-1 flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
          <a
            href={profile.socials.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <GithubIcon className="size-5" />
          </a>
          <a
            href={profile.socials.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <LinkedInIcon className="size-5" />
          </a>
          <a
            href={profile.socials.twitter}
            target="_blank"
            rel="noreferrer"
            aria-label="Twitter"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <TwitterIcon className="size-5" />
          </a>
          <a
            href={`mailto:${profile.email}`}
            aria-label="Email"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <MailIcon className="size-5" />
          </a>
        </div>
      </div>
    </section>
  );
}
