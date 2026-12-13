import { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

/**
 * Viewport-aware twinkling starfield canvas
 */
export function StarfieldCanvas({ className = "", count = 160 }) {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    let animId;
    let isVisible = true;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resize();

    const stars = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.4 + 0.4,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.008,
      warm: Math.random() > 0.72,
    }));

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
    window.addEventListener("resize", resize);

    const draw = () => {
      if (isVisible && canvas.width > 0 && canvas.height > 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const s of stars) {
          if (!prefersReduced) s.phase += s.speed;
          const alpha = (Math.sin(s.phase) * 0.4 + 0.55) * (isDark ? 0.85 : 0.65);
          ctx.beginPath();
          ctx.arc(s.x * canvas.width, s.y * canvas.height, isDark ? s.r : s.r * 1.25, 0, Math.PI * 2);
          ctx.fillStyle = s.warm
            ? `rgba(255, 140, 66, ${alpha})`
            : isDark
            ? `rgba(255, 255, 255, ${alpha})`
            : `rgba(255, 87, 61, ${alpha * 0.85})`;
          ctx.fill();
        }
      }
      if (!prefersReduced) {
        animId = requestAnimationFrame(draw);
      }
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [isDark, count]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
}

/**
 * Flowing glowing sine-wave lines canvas in TravelGenie orange
 */
export function WaveLinesCanvas({ className = "", lines = 12 }) {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    let animId;
    let isVisible = true;
    let t = 0;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resize();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
    window.addEventListener("resize", resize);

    const draw = () => {
      if (isVisible && canvas.width > 0 && canvas.height > 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";

        for (let i = 0; i < lines; i++) {
          const ratio = i / lines;
          ctx.beginPath();
          const amp = 18 + ratio * 28;
          const freq = 0.0045 + ratio * 0.002;
          const yBase = canvas.height * (0.28 + ratio * 0.45);

          for (let x = 0; x <= canvas.width; x += 14) {
            const y =
              yBase +
              Math.sin(x * freq + t + ratio * 2.2) * amp +
              Math.cos(x * freq * 0.5 - t * 0.7) * (amp * 0.35);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          const alpha = isDark ? 0.16 + (1 - ratio) * 0.18 : 0.28 + (1 - ratio) * 0.28;
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(255, 87, 61, ${alpha})`
              : `rgba(255, 140, 66, ${alpha})`;
          ctx.lineWidth = isDark ? 1.35 : 1.75;
          ctx.stroke();
        }
        ctx.restore();
      }
      if (!prefersReduced) {
        t += 0.015;
        animId = requestAnimationFrame(draw);
      }
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [isDark, lines]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
}
