import { profile } from "@/data/profile";
import { SectionHeading } from "./SectionHeading";
import { GithubIcon, LinkedInIcon, MailIcon } from "./icons";

export function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-5xl scroll-mt-20 px-6 py-20">
      <SectionHeading index="04" title="Contact" />
      <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-8 dark:border-white/10 dark:from-indigo-950/40 dark:via-zinc-900 dark:to-cyan-950/30 sm:p-12">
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
          </div>
        </div>
      </div>
    </section>
  );
}
