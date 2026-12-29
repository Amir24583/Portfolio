"use client";

import { useEffect, useRef, useState } from "react";

const TEXT =
  "I don't trust a result until it survives data it has never seen. So I build the tests first, then the thing, and I keep what holds up.";

// One message that fills the viewport and lights up word by word as you
// scroll past it (Apple-style). Reduced motion shows it fully lit.
export function Statement() {
  const ref = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(1);
  const words = TEXT.split(" ");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setProgress(Math.max(0, Math.min(1, -r.top / Math.max(1, total * 0.8))));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={ref} aria-label="Approach" className="relative h-[170vh]">
      <div className="sticky top-0 flex h-screen items-center">
        <p className="mx-auto max-w-5xl px-6 font-serif text-4xl leading-[1.15] text-zinc-900 sm:text-6xl dark:text-zinc-50">
          {words.map((w, i) => {
            const on = progress * words.length > i;
            const accent = w.startsWith("never") || w.startsWith("holds");
            return (
              <span
                key={i}
                className={`transition-[opacity,color] duration-300 ${on ? "opacity-100" : "opacity-15"} ${
                  accent && on ? "italic text-indigo-600 dark:text-cyan-300" : ""
                }`}
              >
                {w}{" "}
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
}
