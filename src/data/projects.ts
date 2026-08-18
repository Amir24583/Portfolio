// Edit this file to add / update / remove projects.
// `gradient` is a Tailwind "from-...to-..." pair used as a placeholder
// thumbnail until you swap in a real screenshot via the `image` field.

export type Project = {
  title: string;
  description: string;
  tags: string[];
  gradient: string;
  image?: string;
  liveUrl?: string;
  repoUrl?: string;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    title: "Project One",
    description:
      "A one or two sentence summary of what this project does, who it's for, and the problem it solves.",
    tags: ["Next.js", "TypeScript", "PostgreSQL"],
    gradient: "from-indigo-500 to-violet-500",
    liveUrl: "#",
    repoUrl: "#",
    featured: true,
  },
  {
    title: "Project Two",
    description:
      "Another short summary. Focus on outcomes and interesting technical decisions rather than a feature list.",
    tags: ["React", "Node.js", "Redis"],
    gradient: "from-cyan-500 to-blue-500",
    liveUrl: "#",
    repoUrl: "#",
    featured: true,
  },
  {
    title: "Project Three",
    description:
      "Swap this out with a real project — an internal tool, an open-source library, or something you built for fun.",
    tags: ["Python", "FastAPI"],
    gradient: "from-emerald-500 to-teal-500",
    repoUrl: "#",
  },
  {
    title: "Project Four",
    description:
      "Add as many of these as you like — this grid reflows automatically as items are added or removed.",
    tags: ["Swift", "iOS"],
    gradient: "from-orange-500 to-rose-500",
    liveUrl: "#",
  },
];
