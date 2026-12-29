import Image from "next/image";
import type { Project } from "@/data/projects";
import { CardArt } from "./CardArt";
import { ExternalLinkIcon, GithubIcon } from "./icons";

export function ProjectCard({
  project,
  compact = false,
  spotlight = false,
}: {
  project: Project;
  compact?: boolean;
  spotlight?: boolean;
}) {
  const artHeight = spotlight ? "h-56 lg:h-auto lg:min-h-72 lg:w-[55%]" : compact ? "h-24" : "h-36";
  return (
    <article className={`reveal group relative flex flex-col ${spotlight ? "sm:col-span-2 lg:col-span-3 lg:flex-row" : ""} overflow-hidden rounded-2xl border border-black/10 bg-white transition duration-300 hover:-translate-y-1 hover:border-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-zinc-900/60 dark:hover:border-cyan-400/30 dark:hover:shadow-cyan-500/5`}>
      <div className={`relative w-full shrink-0 overflow-hidden ${artHeight}`}>
        {project.image ? (
          <Image src={project.image} alt={`${project.title} preview`} fill className="object-cover" />
        ) : (
          <div className="wipe absolute inset-0 transition duration-700 group-hover:scale-105">
            <CardArt name={project.title} />
          </div>
        )}
        {project.status && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-amber-200 backdrop-blur">
            <span className="size-1.5 rounded-full bg-amber-300" />
            {project.status}
          </span>
        )}
      </div>
      <div className={`flex flex-1 flex-col gap-3 ${spotlight ? "p-6 lg:p-8" : "p-5"}`}>
        {spotlight && (
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-indigo-600 dark:text-cyan-400">
            Spotlight
          </p>
        )}
        <h3
          className={`tracking-tight text-zinc-900 dark:text-zinc-100 ${
            spotlight ? "font-serif text-4xl" : "font-semibold"
          }`}
        >
          {project.title}
        </h3>
        <p
          className={`flex-1 leading-relaxed text-zinc-600 dark:text-zinc-400 ${
            spotlight ? "text-base" : "text-sm"
          }`}
        >
          {project.description}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
            >
              {tag}
            </span>
          ))}
        </div>
        {(project.liveUrl || project.repoUrl) && (
          <div className="flex items-center gap-4 border-t border-black/5 pt-3 text-sm dark:border-white/5">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-zinc-800 transition-colors hover:text-indigo-600 dark:text-zinc-200 dark:hover:text-cyan-300"
              >
                <ExternalLinkIcon className="size-3.5" />
                Live
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-zinc-800 transition-colors hover:text-indigo-600 dark:text-zinc-200 dark:hover:text-cyan-300"
              >
                <GithubIcon className="size-3.5" />
                Code
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
