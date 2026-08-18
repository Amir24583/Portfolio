import { profile } from "@/data/profile";
import { GithubIcon, LinkedInIcon, MailIcon, TwitterIcon } from "./icons";

export function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-4xl px-6 py-20">
      <h2 className="mb-6 font-mono text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
        Contact
      </h2>
      <div className="rounded-2xl border border-black/10 bg-zinc-50 p-8 dark:border-white/10 dark:bg-zinc-900 sm:p-10">
        <h3 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Let&apos;s build something together
        </h3>
        <p className="mt-2 max-w-md text-zinc-600 dark:text-zinc-400">
          I&apos;m open to new opportunities and interesting projects. Reach
          out and I&apos;ll get back to you.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            <MailIcon className="size-4" />
            {profile.email}
          </a>
          <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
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
          </div>
        </div>
      </div>
    </section>
  );
}
