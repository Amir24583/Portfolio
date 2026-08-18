import { profile } from "@/data/profile";

export function Footer() {
  return (
    <footer className="border-t border-black/5 dark:border-white/5">
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-2 px-6 py-8 text-sm text-zinc-500 sm:flex-row dark:text-zinc-500">
        <p>
          &copy; {new Date().getFullYear()} {profile.name}. All rights
          reserved.
        </p>
        <p>Built with Next.js &amp; Tailwind CSS.</p>
      </div>
    </footer>
  );
}
