"use client";

import { useEffect, useRef } from "react";

/**
 * Pip's thinking indicator: a small Canvas 2D dot lattice that spins like a
 * tiny paper globe. No WebGL, no dependency; holds a still frame when the
 * visitor prefers reduced motion.
 */
export function PipOrb({ size = 72, className }: { size?: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    // Fibonacci lattice — evenly spaced points on a sphere.
    const N = 120;
    const points: { x: number; y: number; z: number }[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      points.push({ x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius });
    }

    const palette = ["#FF5A36", "#F5C84C", "#A9D5F5", "#FF5A36", "#EFF2EA"];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let angle = 0.6;
    let last = 0;

    const draw = (now: number) => {
      if (now - last > 32) {
        last = now;
        ctx.clearRect(0, 0, size, size);
        const R = size * 0.38;
        const cx = size / 2;
        const cy = size / 2;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const tilt = 0.35;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);

        for (let i = 0; i < points.length; i++) {
          const p = points[i]!;
          // Rotate around Y, then tilt around X.
          const x1 = p.x * cosA + p.z * sinA;
          const z1 = -p.x * sinA + p.z * cosA;
          const y1 = p.y * cosT - z1 * sinT;
          const z2 = p.y * sinT + z1 * cosT;
          const perspective = 2.6 / (2.6 - z2);
          const px = cx + x1 * R * perspective;
          const py = cy + y1 * R * perspective;
          const depth = (z2 + 1) / 2;
          ctx.globalAlpha = 0.22 + depth * 0.78;
          ctx.fillStyle = palette[i % palette.length]!;
          ctx.beginPath();
          ctx.arc(px, py, 0.8 + depth * 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        angle += 0.055;
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [size]);

  return (
    <span className={className ? `pip-orb ${className}` : "pip-orb"} aria-hidden="true">
      <canvas ref={canvasRef} style={{ width: size, height: size }} />
    </span>
  );
}
