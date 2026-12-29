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
  // Shown instead of a Code link, e.g. for private repos.
  status?: string;
};

export const projects: Project[] = [
  {
    title: "AgentGuard",
    description:
      "Deterministic security scanner for AI agent and MCP config files. Flags leaked API keys, unpinned packages, risky permissions and prompt-injection text, with JSON and SARIF output for GitHub code scanning. No model, no network, no dependencies.",
    tags: ["Python", "Security", "MCP", "SARIF"],
    gradient: "from-red-500 to-orange-500",
    liveUrl: "https://amir24583.github.io/agentguard/",
    repoUrl: "https://github.com/Amir24583/agentguard",
    featured: true,
  },
  {
    title: "Cybersecurity LLM",
    description:
      "QLoRA fine-tune of Qwen2.5-3B into a local cybersecurity assistant on a single 8 GB laptop GPU. 928 curated examples across blue team, threat intel, CTF and education, with a held-out eval judged by Claude and a RAG comparison.",
    tags: ["Python", "PyTorch", "QLoRA", "LLMs"],
    gradient: "from-emerald-500 to-teal-600",
    repoUrl: "https://github.com/Amir24583/cybersec_agent",
    featured: true,
  },
  {
    title: "EchoMap",
    description:
      "Echolocation in the browser: a phone's speaker and mic become a short-range sonar that maps a room as you turn. Also a camera 3D scan mode and a Livox LiDAR mapping pipeline tested in simulation.",
    tags: ["JavaScript", "Web Audio", "DSP", "Python"],
    gradient: "from-cyan-500 to-blue-600",
    liveUrl: "https://amir24583.github.io/Echomap/",
    repoUrl: "https://github.com/Amir24583/Echomap",
    featured: true,
  },
  {
    title: "CalSnap",
    description:
      "Snap a photo of a meal and get calories and macros. Expo (React Native) app plus a small Hono server that sends the photo to Claude vision and returns structured nutrition estimates you can review and log.",
    tags: ["TypeScript", "React Native", "Expo", "Claude API"],
    gradient: "from-lime-500 to-green-600",
    repoUrl: "https://github.com/Amir24583/Calsnap",
    featured: true,
  },
  {
    title: "Second Brain",
    description:
      "An Obsidian vault that sorts itself. Notes, web clips and OneNote exports go in, and Claude Code keeps a linked, cited wiki up to date for both me and my agents.",
    tags: ["Python", "Obsidian", "Claude Code"],
    gradient: "from-violet-500 to-purple-600",
    repoUrl: "https://github.com/Amir24583/Obsidian-SecondBrain",
    featured: true,
  },
  {
    title: "CCC Professor Rate",
    description:
      "Professor rating site for California community college students: reviews and ratings for teaching style, clarity and engagement.",
    tags: ["TypeScript", "React", "Vite", "Tailwind CSS"],
    gradient: "from-indigo-500 to-violet-500",
    repoUrl: "https://github.com/Amir24583/cccprofessorrate",
    featured: true,
  },
  {
    title: "R-Tex",
    description:
      "Go bridge that runs the ARTEX pentest agent's planner and workers as Claude Code jobs, serving ARTEX's own tools over a local MCP endpoint with every permission and scope check kept in place.",
    tags: ["Go", "MCP", "AI agents"],
    gradient: "from-slate-500 to-zinc-700",
    repoUrl: "https://github.com/Amir24583/R-Tex",
    featured: true,
  },
  {
    title: "moneybot",
    description:
      "Risk-managed automated trading system for a Schwab account: position sizing, broker-side stops, a daily loss circuit breaker and paper trading, plus an agent research lab that tests trading ideas on decades of data before anything trades.",
    tags: ["Python", "Docker", "Quant research", "AI agents"],
    gradient: "from-green-500 to-emerald-700",
    status: "In progress",
    featured: true,
  },
  {
    title: "EyesEverywhere",
    description:
      "Live 3D globe built on Cesium with a plugin SDK and an MCP server, showing live layers such as flights and satellites.",
    tags: ["TypeScript", "Next.js", "Cesium", "MCP"],
    gradient: "from-blue-600 to-indigo-800",
    status: "In progress",
    featured: true,
  },
  {
    title: "OneNote to Obsidian",
    description:
      "Converter that moves OneNote notebooks into Obsidian and keeps syncing: every page becomes a linked Markdown note, with section hubs and searchable PDFs.",
    tags: ["PowerShell", "OneNote", "Obsidian"],
    gradient: "from-purple-500 to-fuchsia-600",
    status: "In progress",
    featured: true,
  },
  {
    title: "Projectile Motion",
    description:
      "Physics honors project (PHYS 195): computes time of flight, range, max height and impact velocity from derived equations and plots height over time.",
    tags: ["Python", "NumPy", "Matplotlib", "Physics"],
    gradient: "from-sky-500 to-indigo-500",
    repoUrl: "https://github.com/Amir24583/physics-projects",
  },
  {
    title: "Worldgen RPG",
    description:
      "A Python RPG experimenting with procedural world generation.",
    tags: ["Python", "Pygame", "Procedural generation"],
    gradient: "from-amber-500 to-orange-600",
    repoUrl: "https://github.com/Amir24583/worldgen-RPG",
  },
  {
    title: "First RPG",
    description:
      "My first Python game, built to learn classes and object-oriented programming.",
    tags: ["Python", "Pygame", "OOP"],
    gradient: "from-yellow-500 to-amber-600",
    repoUrl: "https://github.com/Amir24583/firstRPG",
  },
  {
    title: "Platformer",
    description:
      "A Doodle Jump style platformer in Pygame with physics, friction and scoring.",
    tags: ["Python", "Pygame"],
    gradient: "from-pink-500 to-rose-500",
    repoUrl: "https://github.com/Amir24583/Platformer",
  },
  {
    title: "Doodle Jump",
    description:
      "A simple Doodle Jump clone.",
    tags: ["Game"],
    gradient: "from-fuchsia-500 to-pink-500",
    repoUrl: "https://github.com/Amir24583/DoodleJump",
  },
  {
    title: "TV Catalog",
    description:
      "Searchable, filterable catalog website of TV shows, built for the Snap Engineering Academy application.",
    tags: ["JavaScript", "HTML", "CSS"],
    gradient: "from-yellow-400 to-orange-500",
    repoUrl: "https://github.com/Amir24583/Snapchat_Interview",
  },
  {
    title: "OpenTrader",
    description:
      "Early-stage trading livestream platform.",
    tags: ["TypeScript", "React", "Vite"],
    gradient: "from-teal-500 to-cyan-600",
    repoUrl: "https://github.com/Amir24583/OpenTrader",
  },
  {
    title: "Market Research",
    description:
      "Free market data for equities, crypto, forex and macro pulled into one normalized shape, with incremental backfill, live streaming and data-quality checks.",
    tags: ["Python", "Data pipelines"],
    gradient: "from-emerald-400 to-cyan-600",
    status: "In progress",
  },
  {
    title: "First SDL Game",
    description:
      "My first C++ game, built with SDL.",
    tags: ["C++", "SDL"],
    gradient: "from-blue-500 to-cyan-500",
    status: "In progress",
  },
];
