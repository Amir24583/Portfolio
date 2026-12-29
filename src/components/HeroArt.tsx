"use client";

import { useEffect, useRef, useState } from "react";
import { createSim, heroPalettes } from "@/lib/signal-currents";

const DEFAULT_SEED = 2026;

// Live "Signal Currents" field behind the hero. Pauses off-screen, renders a
// single still frame when the visitor prefers reduced motion.
export function HeroArt() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [seed, setSeed] = useState(DEFAULT_SEED);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    let sim: ReturnType<typeof createSim>;

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const dark = document.documentElement.classList.contains("dark");
      const palette = heroPalettes[dark ? "dark" : "light"];
      sim = createSim({ width: rect.width, height: rect.height, seed, palette, density: dark ? 1.6 : 1.4, decay: dark ? 0.975 : 0.965, alpha: dark ? 0.9 : 0.6, lineWidth: 1.3, speed: 1.2 });
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, rect.width, rect.height);
      // warm up so the first visible frame already has currents
      for (let i = 0; i < (reduced ? 260 : 90); i++) sim.step(ctx, !reduced);
    };

    const loop = () => {
      if (visible) sim.step(ctx);
      raf = requestAnimationFrame(loop);
    };

    build();
    if (!reduced) raf = requestAnimationFrame(loop);

    // scroll-out: copy lifts and fades while the field keeps flowing
    const section = canvas.parentElement;
    const onScroll = () => {
      if (!section || reduced) return;
      const p = Math.max(0, Math.min(1, window.scrollY / (section.offsetHeight * 0.75)));
      section.style.setProperty("--hp", p.toFixed(3));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    const ro = new ResizeObserver(() => build());
    ro.observe(canvas);
    const mo = new MutationObserver(() => build());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      sim.setPointer(e.clientX - r.left, e.clientY - r.top);
    };
    const onLeave = () => sim.setPointer(-1e9, -1e9);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [seed]);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 -z-10 size-full" />
      {/* soft wash so the copy stays readable over the field */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_25%_50%,white_0%,rgb(255_255_255/0.85)_35%,rgb(255_255_255/0)_75%)] dark:bg-[radial-gradient(ellipse_at_25%_50%,#000000_0%,rgb(0_0_0/0.8)_35%,rgb(0_0_0/0)_75%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-b from-transparent to-white dark:to-[#000000]"
      />
      <button
        type="button"
        onClick={() => setSeed((s) => (s * 48271) % 2147483647)}
        className="absolute bottom-6 right-6 rounded-full border border-black/10 bg-white/70 px-3 py-1.5 font-mono text-[11px] text-zinc-500 backdrop-blur transition-colors hover:text-zinc-900 dark:border-white/10 dark:bg-black/50 dark:text-zinc-400 dark:hover:text-zinc-100"
        title="Grow a new field from the next seed"
      >
        seed {seed} · reshuffle
      </button>
    </>
  );
}
