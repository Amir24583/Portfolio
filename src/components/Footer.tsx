import { profile } from "@/data/profile";

export function Footer() {
  return (
    <footer className="border-t border-black/5 dark:border-white/5">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-10 text-sm text-zinc-500 sm:flex-row">
        <p>
          &copy; {new Date().getFullYear()} {profile.name}
        </p>
        <p className="text-center font-mono text-xs">
          Next.js · Tailwind · hero art is a seeded flow field, drawn live
        </p>
        <a href="#top" className="font-mono text-xs transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
