import Image from "next/image";
import type { Project } from "@/data/projects";
import { ExternalLinkIcon, GithubIcon } from "./icons";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white transition-shadow hover:shadow-lg hover:shadow-black/5 dark:border-white/10 dark:bg-zinc-900 dark:hover:shadow-black/20">
      <div
        className={`relative h-36 w-full bg-gradient-to-br ${project.gradient}`}
      >
        {project.image && (
          <Image
            src={project.image}
            alt={`${project.title} preview`}
            fill
            className="object-cover"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
          {project.title}
        </h3>
        <p className="flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {project.description}
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-4 pt-2 text-sm">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-zinc-800 transition-colors hover:text-indigo-600 dark:text-zinc-200 dark:hover:text-indigo-400"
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
              className="inline-flex items-center gap-1.5 font-medium text-zinc-800 transition-colors hover:text-indigo-600 dark:text-zinc-200 dark:hover:text-indigo-400"
            >
              <GithubIcon className="size-3.5" />
              Code
            </a>
          )}
          {project.status && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              <span className="size-1.5 rounded-full bg-current" />
              {project.status}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
