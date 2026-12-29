"use client";

import { useEffect, useRef } from "react";
import { cardPalettes, createSim, hashString } from "@/lib/signal-currents";

// A frozen long exposure of the same field, seeded by the project's name.
export function CardArt({ name }: { name: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const seed = hashString(name);
    const palette = cardPalettes[seed % cardPalettes.length];
    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, rect.width, rect.height);
      const sim = createSim({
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
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [name]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}
