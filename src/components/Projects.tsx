import { projects } from "@/data/projects";
import { ProjectCard } from "./ProjectCard";

export function Projects() {
  const featured = projects.filter((p) => p.featured);
  const more = projects.filter((p) => !p.featured);
  return (
    <section id="projects" className="mx-auto max-w-4xl px-6 py-16">
      <h2 className="mb-6 font-mono text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
        Projects
      </h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {featured.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>
      {more.length > 0 && (
        <>
          <h3 className="mb-6 mt-14 font-mono text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
            Games and earlier projects
          </h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {more.map((project) => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
