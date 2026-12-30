"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Play } from "lucide-react";
import { UNSLOP_EASE } from "@/components/portfolio/motion-primitives";
import {
  Magnet,
  ScrollVelocityMarquee,
} from "@/components/portfolio/reactbits-motion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { SiteSettings } from "@/types/portfolio";

const HERO_DISCIPLINES = [
  "AI Product Commercials",
  "3D Brand Films",
  "Paid Ad Creatives",
  "Fashion Lookbooks",
  "PDP & Website Staging",
];

const CLIENT_BRANDS = [
  "TRUFAIRS · 12+ Mo Retainer",
  "Giraffe Marketing LLC (US Agency)",
  "Innsaei · Skincare Commercials",
  "Cloudz · Fashion Lookbooks",
  "Skin'O · Monthly Product Ads",
  "Auto Crop Care · Livina 3D",
  "Chardike · DTC Campaigns",
];

function renderHeroHeadline(headline: string) {
  const marker = "1:1 locked";
  const idx = headline.toLowerCase().indexOf(marker);
  if (idx === -1) return headline;

  const before = headline.slice(0, idx);
  const match = headline.slice(idx, idx + marker.length);
  const after = headline.slice(idx + marker.length);

  return (
    <>
      {before}
      <span className="italic text-[var(--accent)]">{match}</span>
      {after}
    </>
  );
}

export function HeroSection({ settings }: { settings: SiteSettings }) {
  const [showreelOpen, setShowreelOpen] = useState(false);
  const portraitSrc =
    settings.portrait_url || "/media/images/nasrin-portrait-nobg.png";
  const headlineText =
    settings.hero_headline?.trim() ||
    "AI product commercials & ad visuals—1:1 locked to your real product.";

  return (
    <>
      {/* STAGE 1: Full-Bleed Editorial Magazine Cover Hero — Zero Navbar Duplication */}
      <section
        id="top"
        className="relative flex min-h-[calc(100vh-64px)] flex-col justify-between overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-page)]"
      >
        {/* Dramatic warm-cool studio radial backdrop behind portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 56% 62% at 50% 42%, var(--accent-blob) 0%, var(--accent-blob-mid) 44%, transparent 78%)",
          }}
        />

        {/* Top Editorial Micro-Header Bar */}
        <div className="relative z-30 mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-2 px-6 pt-5 text-[11.5px]">
          <div className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
            <span
              className="h-2 w-2 rounded-full bg-[var(--live-green)]"
              aria-hidden="true"
            />
            <span className="font-mono uppercase tracking-[0.12em]">
              {settings.availability_text}
            </span>
          </div>

          <span className="hidden font-mono uppercase tracking-[0.14em] text-[var(--text-muted)] sm:inline">
            2–6 Day Turnaround · US &amp; UK Async
          </span>
        </div>

        {/* Center Full-Stage Editorial Magazine Composition */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1240px] flex-1 flex-col justify-end px-6 pt-2">
          <div className="relative flex min-h-[450px] w-full flex-col items-center justify-end sm:min-h-[520px] lg:min-h-[560px] xl:min-h-[600px]">
            {/* Layer 1 (Back): Giant Edge-to-Edge Editorial Wordmark behind the portrait */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[2%] z-0 flex select-none items-center justify-center sm:top-[3%]"
            >
              <span className="font-condensed text-[clamp(4.4rem,18vw,16rem)] uppercase leading-[0.82] tracking-[0.015em] text-[var(--text-primary)]/90">
                PORTFOLIO
              </span>
            </div>

            {/* Layer 2 (Mid-Back): Animated Morphing Halo + Glacier Orbital Ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[50%] z-10 h-[310px] w-[310px] -translate-x-1/2 -translate-y-1/2 sm:h-[380px] sm:w-[380px] xl:h-[455px] xl:w-[455px]"
            >
              <div className="portrait-morph-blob absolute inset-6 opacity-80" />
              {/* Rotated 112deg so initial red dot starts cleanly in open navy sky, away from PORTFOLIO letters */}
              <div className="h-full w-full rotate-[112deg]">
                <svg
                  viewBox="0 0 420 420"
                  className="portrait-orbital-ring h-full w-full"
                >
                  <circle
                    cx="210"
                    cy="210"
                    r="196"
                    fill="none"
                    stroke="var(--accent)"
                    strokeOpacity="0.4"
                    strokeWidth="1.2"
                    strokeDasharray="6 10"
                  />
                  <circle
                    cx="210"
                    cy="14"
                    r="5"
                    fill="var(--cta-red)"
                    fillOpacity="0.95"
                  />
                  <circle
                    cx="380"
                    cy="308"
                    r="4"
                    fill="var(--accent-soft)"
                    fillOpacity="0.9"
                  />
                </svg>
              </div>
            </div>

            {/* Floating 3D-Shaded Brand Studio Orbs (left & right flanking accents) */}
            <div
              aria-hidden="true"
              className="hero-orb-a pointer-events-none absolute left-[8%] top-[34%] z-20 hidden h-14 w-14 rounded-full md:block lg:left-[22%] lg:top-[38%] lg:h-16 lg:w-16"
              style={{
                background:
                  "radial-gradient(circle at 30% 28%, #EAF5FC 0%, #8BB9D9 42%, #1E5F8F 82%, #031A31 100%)",
                boxShadow:
                  "0 14px 28px rgba(2, 14, 28, 0.34), inset 0 2px 6px rgba(255, 255, 255, 0.55)",
              }}
            />
            <div
              aria-hidden="true"
              className="hero-orb-b pointer-events-none absolute right-[10%] top-[44%] z-20 hidden h-9 w-9 rounded-full md:block lg:right-[23%] lg:top-[48%] lg:h-11 lg:w-11"
              style={{
                background:
                  "radial-gradient(circle at 32% 28%, #FFFFFF 0%, #BDD7EA 38%, #4F88B3 78%, #082745 100%)",
                boxShadow:
                  "0 12px 24px rgba(2, 14, 28, 0.3), inset 0 1.5px 4px rgba(255, 255, 255, 0.7)",
              }}
            />

            {/* Layer 3 (Center Foreground): Seamless Edge-Feathered Cutout Portrait */}
            <motion.div
              initial={{ opacity: 0.92, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: UNSLOP_EASE }}
              className="relative z-20 flex w-full max-w-[350px] flex-col items-center justify-end sm:max-w-[430px] lg:max-w-[405px] xl:max-w-[515px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={portraitSrc}
                alt={`Portrait of ${settings.brand_name}`}
                width={900}
                height={846}
                fetchPriority="high"
                className="portrait-edge-feather h-auto w-full select-none object-contain object-bottom"
              />

              {/* Subtle theme-aware base scrim behind signature for crisp WCAG legibility in both themes */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 bottom-0 z-25 h-24 rounded-full blur-xl"
                style={{
                  background:
                    "radial-gradient(ellipse 68% 72% at 50% 72%, var(--bg-page) 0%, transparent 78%)",
                }}
              />

              {/* Handwritten Signature Script Overlaid Gracefully Across Lower Foreground */}
              <span
                aria-hidden="true"
                style={{
                  color: "var(--hero-sig-color)",
                  textShadow: "var(--hero-sig-shadow)",
                }}
                className="font-signature pointer-events-none absolute bottom-5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap text-[clamp(2.5rem,5.2vw,4.25rem)] leading-none sm:bottom-6"
              >
                {settings.brand_name}
              </span>
            </motion.div>

            {/* Layer 4 (Zero-Duplication Flanking Columns — Complement Sticky Navbar) */}
            <div className="relative z-30 mt-5 grid w-full grid-cols-1 gap-6 pb-7 md:mt-0 md:grid-cols-2 md:pb-8 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-7 lg:flex lg:items-end lg:justify-between lg:pb-0">
              {/* Bottom-Left: Editable H1 + Unique Showreel Trigger (no duplicate nav links) */}
              <div className="pointer-events-auto mx-auto max-w-[19rem] text-center md:mx-0 md:text-left lg:max-w-[16.5rem] xl:max-w-[18.5rem]">
                <h1 className="font-editorial text-[22px] leading-[1.16] text-[var(--text-primary)] sm:text-[25px]">
                  {renderHeroHeadline(headlineText)}
                </h1>
                <div className="mt-4 flex items-center justify-center md:justify-start">
                  <Magnet>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setShowreelOpen(true)}
                      className="rounded-full px-4 hover:-translate-y-0.5"
                    >
                      <Play
                        className="h-3.5 w-3.5 fill-current text-[var(--accent)]"
                        strokeWidth={1.6}
                      />
                      <span>Watch 48s Showreel</span>
                    </Button>
                  </Magnet>
                </div>
              </div>

              {/* Bottom-Right: Unique Social Proof + Quiet Brief Action (no duplicate red Book a call) */}
              <div className="pointer-events-auto mx-auto flex max-w-[19rem] flex-col items-center text-center md:mx-0 md:items-end md:text-right lg:max-w-[16.5rem] xl:max-w-[18.5rem]">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--accent-soft)]">
                  Trusted by US &amp; Global DTC Teams
                </p>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                  Built from your real product photos—exact labels, hardware
                  &amp; human identity held in motion.
                </p>
                <p className="mt-2 font-mono text-[10.5px] text-[var(--text-muted)]">
                  12+ mo US retainer · 6-spot agency series · 50+ shipped assets
                </p>
                <a
                  href="#contact"
                  className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--accent-soft)]"
                >
                  <span>Send a brief</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-[var(--accent)]"
                    strokeWidth={1.6}
                  />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Editorial Discipline Strip Anchored at Hero Base (Only Discipline List Above Fold) */}
        <div className="relative z-30 border-t border-[var(--accent)]/35 bg-[var(--bg-card)]/95 py-3.5 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-center gap-x-6 gap-y-2 px-6 md:justify-between">
            {HERO_DISCIPLINES.map((discipline, idx) => (
              <div
                key={discipline}
                className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-primary)]"
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    idx === 0 || idx === 3
                      ? "bg-[var(--cta-red)]"
                      : "bg-[var(--accent)]"
                  }`}
                />
                <span>{discipline}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STAGE 2: Compact Client Proof Marquee Strip (No Redundant Prose Wall) */}
      <section
        aria-label="Client brands"
        className="relative z-10 border-b border-[var(--border-hairline)] bg-[var(--bg-deep)] py-5"
      >
        <div className="mx-auto max-w-[1240px] px-6">
          <ScrollVelocityMarquee brands={CLIENT_BRANDS} />
        </div>
      </section>

      {/* Instant Hero 48s Master Showreel Lightbox */}
      <Dialog open={showreelOpen} onOpenChange={setShowreelOpen}>
        <DialogContent className="max-w-4xl">
          <div>
            <div className="pr-10">
              <p className="font-mono text-[12px] text-[var(--accent-soft)]">
                Master Showreel · 0:48 · 16:9
              </p>
              <DialogTitle className="font-editorial mt-1 text-[28px] font-normal">
                2026 Director&apos;s Showreel — AI Commercials &amp; Films
              </DialogTitle>
              <DialogDescription className="mt-0.5">
                Product commercials, luxury jewellery, denim &amp; fashion
                spots, and 3D animated brand films
              </DialogDescription>
            </div>
            <div className="mt-4 overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-black">
              <video
                src="/media/videos/ai-video-showreel.mp4"
                poster="/media/posters/ai-video-showreel.jpg"
                controls
                autoPlay
                playsInline
                className="max-h-[65vh] w-full bg-black object-contain"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
