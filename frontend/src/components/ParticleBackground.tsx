import { useEffect, useRef, useCallback } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  opacity: number;
}

const ParticleBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const animationRef = useRef<number>(0);

  const getTheme = () => document.documentElement.classList.contains("light") ? "light" : "dark";

  const initParticles = useCallback((w: number, h: number) => {
    const particles: Particle[] = [];
    // Fewer particles on small screens: the link pass is O(n^2) per frame.
    const count = Math.round(Math.min(120, Math.max(36, (w * h) / 11000)));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: 1 + Math.random() * 2,
        color: Math.random() > 0.6 ? "232,146,42" : Math.random() > 0.3 ? "217,81,43" : "232,146,42",
        opacity: 0.3 + Math.random() * 0.4,
      });
    }
    particlesRef.current = particles;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (particlesRef.current.length === 0) {
        initParticles(canvas.width, canvas.height);
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 };
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseleave", onMouseLeave);

    const animate = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const particles = particlesRef.current;
      const mouse = mouseRef.current;
      const isLight = getTheme() === "light";

      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150 && dist > 0) {
          const force = (150 - dist) / 150 * 0.8;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }

        p.vx *= 0.98;
        p.vy *= 0.98;

        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed > 2) {
          p.vx = (p.vx / speed) * 2;
          p.vy = (p.vy / speed) * 2;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) { p.x = 0; p.vx *= -1; }
        if (p.x > w) { p.x = w; p.vx *= -1; }
        if (p.y < 0) { p.y = 0; p.vy *= -1; }
        if (p.y > h) { p.y = h; p.vy *= -1; }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        if (isLight) {
          // Warm bronze/amber particles visible on light bg
          ctx.fillStyle = `rgba(${p.color},${p.opacity * 0.55})`;
        } else {
          ctx.fillStyle = `rgba(${p.color},${p.opacity})`;
        }
        ctx.fill();
      }

      // Connection lines. Lines away from the cursor are grouped into opacity steps and stroked
      // once per step (one path per step instead of one per line). A step is 1/12 of the max
      // opacity (0.15), too small to see. Lines near the cursor keep their own glow, as before.
      const BUCKETS = 12;
      const MAX = 120;
      const MAX2 = MAX * MAX;
      const NEAR2 = 150 * 150;
      const buckets: number[][] = Array.from({ length: BUCKETS }, () => []);
      const near: number[] = [];
      const mouseActive = mouse.x > -9000;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 >= MAX2) continue;
          const opacity = (1 - Math.sqrt(d2) / MAX) * 0.15;
          if (mouseActive) {
            const mx = (a.x + b.x) / 2 - mouse.x;
            const my = (a.y + b.y) / 2 - mouse.y;
            if (mx * mx + my * my < NEAR2) {
              near.push(a.x, a.y, b.x, b.y, opacity);
              continue;
            }
          }
          const k = Math.min(BUCKETS - 1, Math.floor((opacity / 0.15) * BUCKETS));
          buckets[k].push(a.x, a.y, b.x, b.y);
        }
      }

      ctx.shadowBlur = 0;
      ctx.lineWidth = 0.5;
      for (let k = 0; k < BUCKETS; k++) {
        const seg = buckets[k];
        if (seg.length === 0) continue;
        const opacity = ((k + 0.5) / BUCKETS) * 0.15;
        ctx.strokeStyle = isLight ? `rgba(190,140,80,${opacity * 1.8})` : `rgba(217,81,43,${opacity})`;
        ctx.beginPath();
        for (let n = 0; n < seg.length; n += 4) {
          ctx.moveTo(seg[n], seg[n + 1]);
          ctx.lineTo(seg[n + 2], seg[n + 3]);
        }
        ctx.stroke();
      }

      for (let n = 0; n < near.length; n += 5) {
        ctx.beginPath();
        ctx.moveTo(near[n], near[n + 1]);
        ctx.lineTo(near[n + 2], near[n + 3]);
        ctx.strokeStyle = `rgba(232,146,42,${near[n + 4] * (isLight ? 3 : 2)})`;
        ctx.shadowColor = isLight ? "rgba(232,146,42,0.15)" : "rgba(232,146,42,0.2)";
        ctx.shadowBlur = 4;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      animationRef.current = requestAnimationFrame(animate);
    };

    // Reduced motion: draw one still frame and stop.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      const loop = animate;
      animationRef.current = requestAnimationFrame(() => { loop(); cancelAnimationFrame(animationRef.current); });
    } else {
      animationRef.current = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [initParticles]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[2] pointer-events-none transition-opacity duration-300"
      style={{ pointerEvents: "none" }}
    />
  );
};

export default ParticleBackground;
