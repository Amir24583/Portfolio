import { profile } from "@/data/profile";
import { CardArt } from "./CardArt";
import { SectionHeading } from "./SectionHeading";
import { GithubIcon, LinkedInIcon, MailIcon } from "./icons";

export function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-5xl scroll-mt-20 px-6 py-20">
      <SectionHeading index="04" title="Contact" />
      <div className="reveal relative isolate overflow-hidden rounded-3xl border border-white/10 bg-[#0b1020] p-8 sm:p-14">
        <div aria-hidden className="absolute inset-0 -z-10 opacity-90">
          <CardArt name="contact-signal" />
        </div>
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b1020] via-[#0b1020]/85 to-[#0b1020]/20"
        />
        <h3 className="max-w-lg font-serif text-4xl leading-tight text-white sm:text-5xl">
          Let&apos;s build something <span className="italic text-cyan-300">together.</span>
        </h3>
        <p className="mt-4 max-w-md text-zinc-300">
          I&apos;m open to new opportunities and interesting projects. Reach out and I&apos;ll get
          back to you.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-zinc-900 transition hover:-translate-y-0.5 hover:bg-cyan-50"
          >
            <MailIcon className="size-4" />
            {profile.email}
          </a>
          <div className="flex items-center gap-3 text-zinc-400">
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="transition-colors hover:text-white"
            >
              <GithubIcon className="size-5" />
            </a>
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="transition-colors hover:text-white"
            >
              <LinkedInIcon className="size-5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
