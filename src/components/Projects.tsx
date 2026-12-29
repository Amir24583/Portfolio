import { projects } from "@/data/projects";
import { ProjectCard } from "./ProjectCard";
import { SectionHeading } from "./SectionHeading";

export function Projects() {
  const featured = projects.filter((p) => p.featured);
  const more = projects.filter((p) => !p.featured);
  return (
    <section id="projects" className="mx-auto max-w-5xl scroll-mt-20 px-6 py-20">
      <SectionHeading index="02" title="Projects" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((project, i) => (
          <ProjectCard key={project.title} project={project} spotlight={i === 0} />
        ))}
      </div>
      {more.length > 0 && (
        <div className="mt-20">
          <SectionHeading as="h3" index="02.b" title="Games and earlier projects" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((project) => (
              <ProjectCard key={project.title} project={project} compact />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
