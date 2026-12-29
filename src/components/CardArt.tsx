"use client";

import { useEffect, useRef } from "react";
import { cardPalettes, createSim, hashString } from "@/lib/signal-currents";

// A frozen long exposure of the same field, seeded by the project's name.
// Hovering its card wakes it up: the field flows live and bends around the cursor.
export function CardArt({ name }: { name: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const seed = hashString(name);
    const palette = cardPalettes[seed % cardPalettes.length];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let sim: ReturnType<typeof createSim> | null = null;
    let size = { w: 0, h: 0 };
    let raf = 0;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = { w: rect.width, h: rect.height };
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, rect.width, rect.height);
      sim = createSim({
        width: rect.width,
        height: rect.height,
        seed,
        palette,
        density: 3,
        scale: 0.004,
        decay: 1,
        alpha: 0.3,
        lineWidth: 0.9,
      });
      for (let i = 0; i < 220; i++) sim.step(ctx, false);
    };

    const fade = `${palette.bg}06`; // ~2% of the background per frame, so density holds
    const live = () => {
      if (!sim) return;
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, size.w, size.h);
      sim.step(ctx, false);
      raf = requestAnimationFrame(live);
    };
    const host = canvas.closest("article") ?? canvas.parentElement;
    const enter = () => {
      if (reduced || raf) return;
      raf = requestAnimationFrame(live);
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      sim?.setPointer(-1e9, -1e9);
    };
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      sim?.setPointer(e.clientX - r.left, e.clientY - r.top);
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    host?.addEventListener("pointerenter", enter);
    host?.addEventListener("pointerleave", leave);
    host?.addEventListener("pointermove", move as EventListener);
    return () => {
      ro.disconnect();
      leave();
      host?.removeEventListener("pointerenter", enter);
      host?.removeEventListener("pointerleave", leave);
      host?.removeEventListener("pointermove", move as EventListener);
    };
  }, [name]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}
