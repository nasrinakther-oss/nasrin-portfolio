"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

export const UNSLOP_EASE = [0.22, 0.61, 0.36, 1] as const;

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed left-0 right-0 top-16 z-40 h-[2px] origin-left bg-[var(--accent)] pointer-events-none"
    />
  );
}

/**
 * Desktop-only smooth cursor-follow ambient brand tint (420px, lerp 0.08).
 * Quietly disabled on touch devices and prefers-reduced-motion.
 */
export function CursorAura() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!canHover || reduced || !ref.current) return;

    const el = ref.current;
    let targetX = -500;
    let targetY = -500;
    let x = -500;
    let y = -500;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX - 210;
      targetY = e.clientY - 210;
      el.style.opacity = "1";
    };

    const onLeave = () => {
      el.style.opacity = "0";
    };

    const tick = () => {
      x += (targetX - x) * 0.08;
      y += (targetY - y) * 0.08;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-0 h-[420px] w-[420px] rounded-full opacity-0 transition-opacity duration-500"
      style={{
        background:
          "radial-gradient(circle, var(--accent-cursor) 0%, transparent 70%)",
        filter: "blur(24px)",
        willChange: "transform",
      }}
    />
  );
}

/**
 * Distinct, silky scroll-motion reveal (y: 32 -> 0, 0.8s smooth ease-out).
 * Uses amount: "some" so tall blocks never stay hidden on fast scrolls.
 */
export function Reveal({
  children,
  delay = 0,
  y = 32,
  x = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.78, delay, ease: UNSLOP_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Sumaia-inspired 3-layer circular portrait showcase in Nasrin's brand violet:
 * 1. Morphing organic circle behind the head (18s alternate)
 * 2. Rotating thin SVG orbital ring with 3 perimeter dots (40s linear)
 * 3. Circular portrait frame holding Nasrin's background-free cutout PNG
 */
export function PortraitOrbitFrame({
  src,
  alt,
  size = "hero",
  showRing = true,
}: {
  src: string;
  alt: string;
  size?: "hero" | "about";
  showRing?: boolean;
}) {
  const wrapperClass =
    size === "hero"
      ? "w-[clamp(260px,74vw,380px)] lg:w-[clamp(320px,32vw,420px)]"
      : "w-[clamp(220px,65vw,310px)]";

  return (
    <div className="relative grid place-items-center">
      {/* Layer 1: Morphing organic aura behind portrait */}
      <div
        aria-hidden="true"
        className="portrait-morph-blob pointer-events-none absolute aspect-square w-[114%] max-w-[490px]"
      />

      {/* Concentric circular portrait wrapper */}
      <div className={cn("relative aspect-square", wrapperClass)}>
        {/* Layer 2: Continuous 40s rotating orbital ring + 3 dots */}
        {showRing ? (
          <svg
            viewBox="0 0 200 200"
            aria-hidden="true"
            className="portrait-orbital-ring pointer-events-none absolute inset-0 h-full w-full text-[var(--accent-soft)]"
          >
            <circle
              cx="100"
              cy="100"
              r="97"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.7"
              strokeOpacity="0.65"
            />
            <circle cx="100" cy="3" r="2.8" fill="currentColor" />
            <circle cx="197" cy="100" r="1.8" fill="currentColor" />
            <circle cx="31.4" cy="168.6" r="2.2" fill="currentColor" />
          </svg>
        ) : null}

        {/* Layer 3: Circular frame with subtle brand-tinted inner backdrop + transparent cutout portrait */}
        <div className="absolute inset-[9%] overflow-hidden rounded-full border border-[var(--accent)]/55 bg-[radial-gradient(circle_at_50%_38%,var(--accent-tint)_0%,var(--bg-card)_72%)] shadow-[0_20px_50px_rgba(0,0,0,0.28)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className="h-full w-full translate-y-[4%] scale-[1.03] object-contain object-bottom"
          />
        </div>
      </div>
    </div>
  );
}

export function AnimatedMetric({
  target,
  suffix = "",
  prefix = "",
}: {
  target: number;
  suffix?: string;
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const [value, setValue] = useState(target);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (!inView || animatedRef.current) return;
    animatedRef.current = true;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      setValue(target);
      return;
    }

    const startVal = Math.max(1, Math.floor(target * 0.5));
    let raf = 0;
    const duration = 520;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(startVal + eased * (target - startVal)));
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

export function ClientMarquee({ brands }: { brands: string[] }) {
  return (
    <div
      className="relative overflow-hidden py-1"
      style={{
        maskImage:
          "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
        WebkitMaskImage:
          "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
      }}
    >
      <div className="marquee-track flex w-max items-center gap-10">
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1}
            className="flex shrink-0 items-center gap-10"
          >
            {brands.map((brand) => (
              <span
                key={`${dup}-${brand}`}
                className="flex items-center gap-10 whitespace-nowrap text-[14px] font-medium text-[var(--text-secondary)]"
              >
                <span>{brand}</span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
