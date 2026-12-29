"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Site-wide motion: staggered scroll reveals and a cursor ring that grows over
// anything clickable. CSS in globals.css does the animating; this only flips
// classes, so with JS off or reduced motion on, everything is simply visible.
export function Motion() {
  const ring = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    // stagger by position among revealing siblings (Uncommon-style grid cascade)
    for (const el of els) {
      const sibs = Array.from(el.parentElement?.children ?? []).filter((c) => c.classList.contains("reveal"));
      el.style.setProperty("--i", String(Math.min(sibs.indexOf(el) % 3, 5)));
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    const el = ring.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    let x = -100;
    let y = -100;
    let rx = x;
    let ry = y;
    let raf = 0;
    const tick = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      el.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.classList.add("is-on");
      const t = e.target as Element | null;
      el.classList.toggle("is-hover", !!t?.closest("a, button, article"));
    };
    const leave = () => el.classList.remove("is-on");
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <div ref={ring} aria-hidden className="cursor-ring" />;
}
