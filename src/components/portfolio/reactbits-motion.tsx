"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import {
  ArrowUp,
  Briefcase,
  Film,
  Image as ImageIcon,
  Layers,
  Mail,
  Receipt,
} from "lucide-react";
import { UNSLOP_EASE } from "@/components/portfolio/motion-primitives";
import { cn } from "@/lib/utils";

/* ============================================================================
 * 1. REACT BITS — BlurSplitText (Kinetic Word-by-Word Blur + Lift Reveal)
 * ============================================================================ */
export function BlurSplitText({
  text,
  className,
  as = "p",
  delay = 0,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  delay?: number;
}) {
  const words = text.split(" ");
  const Tag = motion[as];

  return (
    <Tag
      aria-label={text}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
      className={cn("inline-flex flex-wrap gap-x-[0.26em]", className)}
    >
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          aria-hidden="true"
          variants={{
            hidden: { opacity: 0.2, y: 10, filter: "blur(3px)" },
            visible: {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              transition: {
                duration: 0.34,
                delay: delay + idx * 0.02,
                ease: UNSLOP_EASE,
              },
            },
          }}
          className="inline-block will-change-transform"
        >
          {word}
        </motion.span>
      ))}
    </Tag>
  );
}

/* ============================================================================
 * 2. REACT BITS / MOTIONSITES — Magnet (Spring Magnetic Cursor Pull)
 * ============================================================================ */
export function Magnet({
  children,
  className,
  strength = 0.22,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.4 });

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        rawX.set(Math.max(-14, Math.min(14, dx * strength)));
        rawY.set(Math.max(-10, Math.min(10, dy * strength)));
      }}
      onMouseLeave={() => {
        rawX.set(0);
        rawY.set(0);
      }}
      className={cn("inline-block", className)}
    >
      {children}
    </motion.div>
  );
}

/* ============================================================================
 * 3. 21ST.DEV / REACT BITS — SpotlightCard (Cursor-Tracking Specular Glow)
 * ============================================================================ */
export function SpotlightCard({
  children,
  className,
  accentTone = "glacier",
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  accentTone?: "glacier" | "racing";
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, visible: false });

  const glowColor =
    accentTone === "racing"
      ? "rgba(214, 41, 53, 0.16)"
      : "rgba(139, 185, 217, 0.17)";

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        setPos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          visible: true,
        });
      }}
      onMouseLeave={() => setPos((p) => ({ ...p, visible: false }))}
      className={cn("relative overflow-hidden", className)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: pos.visible ? 1 : 0,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 72%)`,
        }}
      />
      {children}
    </div>
  );
}

/* ============================================================================
 * 4. REACT BITS — TiltedCard (Subtle 3D Spring Perspective Tilt + Glare)
 * ============================================================================ */
export function TiltedCard({
  children,
  className,
  maxTilt = 4.5,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 220, damping: 24 });
  const [glare, setGlare] = useState({ x: 50, y: 50, on: false });

  return (
    <div className={cn("[perspective:900px]", className)}>
      <motion.div
        ref={ref}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        onMouseMove={(e) => {
          const rect = ref.current?.getBoundingClientRect();
          if (!rect) return;
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          rawRy.set((px - 0.5) * 2 * maxTilt);
          rawRx.set((0.5 - py) * 2 * maxTilt);
          setGlare({ x: px * 100, y: py * 100, on: true });
        }}
        onMouseLeave={() => {
          rawRx.set(0);
          rawRy.set(0);
          setGlare((g) => ({ ...g, on: false }));
        }}
        className="relative h-full w-full will-change-transform"
      >
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: glare.on ? 0.55 : 0,
            background: `radial-gradient(280px circle at ${glare.x}% ${glare.y}%, rgba(139, 185, 217, 0.2), transparent 65%)`,
          }}
        />
      </motion.div>
    </div>
  );
}

/* ============================================================================
 * 5. REACT BITS — ScrollVelocityMarquee (Scroll-Velocity Reactive Strip)
 * ============================================================================ */
export function ScrollVelocityMarquee({
  brands,
  baseVelocity = -38,
}: {
  brands: string[];
  baseVelocity?: number;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 350,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 3.2], {
    clamp: false,
  });

  const directionRef = useRef(1);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
  }, []);

  useAnimationFrame((_, delta) => {
    if (reducedMotionRef.current) return;
    const dt = Math.min(delta, 40) / 1000;
    const vf = velocityFactor.get();
    if (vf < -0.1) directionRef.current = -1;
    else if (vf > 0.1) directionRef.current = 1;

    let moveBy = directionRef.current * baseVelocity * dt;
    moveBy += directionRef.current * moveBy * Math.min(Math.abs(vf), 3.5);

    const halfWidth = (trackRef.current?.scrollWidth || 1200) / 2;
    let next = baseX.get() + moveBy;
    if (next <= -halfWidth) next += halfWidth;
    if (next > 0) next -= halfWidth;
    baseX.set(next);
  });

  const doubled = [...brands, ...brands, ...brands, ...brands];

  return (
    <div
      className="relative overflow-hidden py-1"
      style={{
        maskImage:
          "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)",
      }}
    >
      <motion.div
        ref={trackRef}
        style={{ x: baseX }}
        className="flex w-max items-center gap-10 will-change-transform"
      >
        {doubled.map((brand, idx) => (
          <div
            key={`${brand}-${idx}`}
            className="inline-flex shrink-0 items-center gap-3 text-[13px] tracking-[0.02em] text-[var(--text-secondary)]"
          >
            <span
              className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
              aria-hidden="true"
            />
            <span className="font-mono text-[12px] uppercase tracking-[0.1em]">
              {brand}
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/* ============================================================================
 * 6. 21ST.DEV — BorderBeam (Animated Perimeter Light Trace)
 * ============================================================================ */
export function BorderBeam({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "border-beam-ring pointer-events-none absolute inset-0 rounded-[inherit]",
        className
      )}
    />
  );
}

/* ============================================================================
 * 7. REACT BITS — AuroraBackdrop (Subtle GPU Flowing Studio Light Field)
 * ============================================================================ */
export function AuroraBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="aurora-wave-a absolute -left-[12%] -top-[18%] h-[62%] w-[62%] rounded-full" />
      <div className="aurora-wave-b absolute -bottom-[20%] -right-[10%] h-[58%] w-[58%] rounded-full" />
    </div>
  );
}

/* ============================================================================
 * 8. REACT BITS — FloatingDock (Magnetic Quick-Jump Section Dock)
 * ============================================================================ */
const DOCK_ITEMS = [
  { href: "#top", label: "Top", icon: ArrowUp },
  { href: "#motion-stage", label: "3D Reel", icon: Layers },
  { href: "#services", label: "Services", icon: Briefcase },
  { href: "#videos", label: "Videos", icon: Film },
  { href: "#work", label: "Archive", icon: ImageIcon },
  { href: "#engagements", label: "Engage", icon: Receipt },
  { href: "#contact", label: "Contact", icon: Mail },
];

export function FloatingDock() {
  const [visible, setVisible] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.nav
          aria-label="Quick section dock"
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.94 }}
          transition={{ duration: 0.32, ease: UNSLOP_EASE }}
          className="fixed bottom-5 left-1/2 z-50 hidden -translate-x-1/2 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)]/86 px-3 py-2 shadow-[0_14px_38px_rgba(2,14,28,0.45)] backdrop-blur-xl md:flex"
        >
          {DOCK_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const dist =
              hoveredIdx === null ? 99 : Math.abs(hoveredIdx - idx);
            const scale = dist === 0 ? 1.24 : dist === 1 ? 1.1 : 1;

            return (
              <motion.a
                key={item.href}
                href={item.href}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                animate={{ scale, y: dist === 0 ? -5 : 0 }}
                transition={{ type: "spring", stiffness: 360, damping: 22 }}
                className="group relative flex h-9 w-9 items-center justify-center rounded-full border border-transparent text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
              >
                <Icon className="h-4 w-4" strokeWidth={1.6} />
                <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-deep)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-primary)] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100">
                  {item.label}
                </span>
              </motion.a>
            );
          })}
        </motion.nav>
      ) : null}
    </AnimatePresence>
  );
}
