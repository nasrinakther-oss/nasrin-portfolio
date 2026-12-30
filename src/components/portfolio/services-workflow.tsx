"use client";

import { useState } from "react";
import {
  BookOpen,
  Film,
  LayoutGrid,
  Megaphone,
  Shirt,
} from "lucide-react";
import { Reveal } from "@/components/portfolio/motion-primitives";
import { cn } from "@/lib/utils";

interface ServicePanel {
  number: string;
  shortTitle: string;
  title: string;
  summary: string;
  deliverables: string[];
  image: string;
  imageCaption: string;
  icon: typeof Film;
}

const SERVICE_PANELS: ServicePanel[] = [
  {
    number: "01",
    shortTitle: "Product Films",
    title: "Product Commercials & Launch Films",
    summary:
      "Direct-response product video ads, FOOH 3D brand activations, and serialized agency commercials built from script to finished export.",
    deliverables: [
      "Exact packaging & product label fidelity",
      "Script, AI scenes, ElevenLabs VO & Suno music",
      "16:9, 9:16 & 4:5 paid social deliverables",
    ],
    image: "/media/images/skino-lotion-splash.jpg",
    imageCaption: "Product Launch Film",
    icon: Film,
  },
  {
    number: "02",
    shortTitle: "Paid Social Ads",
    title: "Static Ad Creatives & Lifestyle Systems",
    summary:
      "Conversion-ready static ad creatives and lived-in American home & workshop scenes built for Meta, seasonal drops, and evergreen DTC campaigns.",
    deliverables: [
      "1:1 hardware, finish & texture accuracy",
      "Variant lineup & comparison ad graphics",
      "2 to 3 day monthly retainer turnaround",
    ],
    image: "/media/images/tf-ad-creeper-garage.jpg",
    imageCaption: "Lifestyle Paid Ad",
    icon: Megaphone,
  },
  {
    number: "03",
    shortTitle: "Website & PDP",
    title: "Website & PDP Visual Remodeling",
    summary:
      "Product-detail feature sections, Amazon/Shopify A+ infographics, and true-to-scale room staging built to increase buyer clarity and cut returns.",
    deliverables: [
      "Structured PDP feature callout infographics",
      "Ergonomic scale & natural room lighting lock",
      "Zero variant cross-contamination",
    ],
    image: "/media/images/tf-ad-plant-stand.jpg",
    imageCaption: "PDP Variant Staging",
    icon: LayoutGrid,
  },
  {
    number: "04",
    shortTitle: "Fashion Lookbooks",
    title: "Apparel Lookbooks & AI Model Campaigns",
    summary:
      "Editorial resort lookbooks, drop-shoulder streetwear flatlays, and on-model fashion campaigns preserving exact garment prints, stitching, and drape.",
    deliverables: [
      "100% print, stripe & stitch lock",
      "Studio flatlays & on-model editorial shoots",
      "Storefront covers & seasonal drop sets",
    ],
    image: "/media/images/cloudz-oasis-drift.jpg",
    imageCaption: "Fashion Editorial",
    icon: Shirt,
  },
  {
    number: "05",
    shortTitle: "Editorial & 3D Lock",
    title: "Blog Editorial & Character Continuity",
    summary:
      "Magazine-grade interior design blog infographics, buyer's guide visuals, and 43-scene multi-angle character locking for long-form brand storytelling.",
    deliverables: [
      "Editorial SEO blog headers & diagrams",
      "Real-Face + AI-Body identity compositing",
      "40+ angle consistent character storyboards",
    ],
    image: "/media/images/tf-blog-home-bar.jpg",
    imageCaption: "Editorial Guide",
    icon: BookOpen,
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Brief & product lock",
    desc: "Share real product photos, references, and channel goals. Scope and delivery window are locked before generation starts.",
  },
  {
    step: "02",
    title: "Script & visual lock",
    desc: "Lock script, storyboard, character identity, and 1:1 product geometry upfront so there are zero off-brand surprises.",
  },
  {
    step: "03",
    title: "AI generation & sound",
    desc: "Multi-model video and image generation paired with natural ElevenLabs voiceover and custom Suno AI audio scores.",
  },
  {
    step: "04",
    title: "Assembly & delivery",
    desc: "Final polish, captioning, and audio sync in CapCut—plus a dedicated editor collaborator whenever heavy post-production is needed.",
  },
];

const TOOL_GROUPS = [
  {
    group: "Video & motion",
    tools: [
      "Seedance 2.5",
      "Kling AI",
      "Google OmniFlash",
      "Google Flow (Veo 3)",
      "Grok",
      "Higgsfield",
      "HeyGen",
    ],
  },
  {
    group: "Image & product lock",
    tools: [
      "Google Nano Banana",
      "GPT Image (2.5)",
      "Adobe Firefly",
      "Ideogram",
      "Leonardo AI",
    ],
  },
  {
    group: "Voice, sound & assembly",
    tools: [
      "ElevenLabs",
      "Suno AI",
      "CapCut",
      "Canva",
      "Claude & Gemini (Scripting)",
    ],
  },
];

export function ServicesWorkflow() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      id="services"
      className="relative z-10 border-b border-[var(--border-hairline)] py-20 md:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-6">
        <Reveal>
          <div className="grid items-end gap-6 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="font-mono text-[12px] text-[var(--accent-soft)]">
                03 · Commercial capabilities &amp; workflow
              </p>
              <h2 className="font-editorial mt-2 text-[36px] leading-[1.04] tracking-[-0.015em] text-[var(--text-primary)] sm:text-[48px]">
                Commercial disciplines, built for real products
              </h2>
            </div>
            <p className="text-[15px] text-[var(--text-secondary)] md:col-span-5 md:text-right">
              Every discipline pairs strict product and identity locking with
              ready-to-run outputs across video, ads, web PDPs, and fashion.
            </p>
          </div>
        </Reveal>

        {/* Clean Responsive Expanding Accordion — Zero Clipping on Desktop or Mobile */}
        <Reveal delay={0.06} className="mt-10">
          <div className="flex flex-col gap-3 md:min-h-[430px] md:flex-row">
            {SERVICE_PANELS.map((panel, idx) => {
              const Icon = panel.icon;
              const isActive = activeIndex === idx;

              return (
                <div
                  key={panel.number}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isActive}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveIndex(idx);
                    }
                  }}
                  style={{
                    flexGrow: isActive ? 3.8 : 1,
                    flexShrink: 1,
                    flexBasis: "0%",
                  }}
                  className={cn(
                    "group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[18px] border p-5 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                    "transition-[flex-grow,background-color,border-color] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                    isActive
                      ? "border-[var(--accent)] bg-[var(--bg-card)] shadow-[0_18px_42px_rgba(139,185,217,0.1)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--accent)]/70"
                  )}
                >
                  {/* Subtle ambient preview on collapsed panels */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-0 transition-opacity duration-500",
                      isActive ? "opacity-0" : "opacity-30 group-hover:opacity-45"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={panel.image}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-page)] via-[var(--bg-page)]/80 to-[var(--bg-page)]/60" />
                  </div>

                  {/* Top Row: Icon Badge + Index Number */}
                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <span
                      className={cn(
                        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border transition-colors duration-300",
                        isActive
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                          : "border-[var(--border-strong)] bg-[var(--bg-raised)]/90 text-[var(--text-primary)]"
                      )}
                    >
                      <Icon className="h-4.5 w-4.5" strokeWidth={1.6} />
                    </span>

                    <span
                      className={cn(
                        "font-mono text-[13px] font-medium tabular-nums transition-colors duration-300",
                        isActive
                          ? "text-[var(--accent-soft)]"
                          : "text-[var(--text-muted)]"
                      )}
                    >
                      {panel.number}
                    </span>
                  </div>

                  {/* Expanded Content — Generous breathing room, zero clipping */}
                  <div className="relative z-10 mt-5 flex flex-1 flex-col justify-end">
                    {isActive ? (
                      <div className="grid items-center gap-5 lg:grid-cols-12">
                        <div className="overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-media)] lg:col-span-5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={panel.image}
                            alt={panel.title}
                            loading="lazy"
                            className="aspect-[4/3] w-full object-cover object-top"
                          />
                          <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-deep)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                            {panel.imageCaption}
                          </div>
                        </div>

                        <div className="flex flex-col justify-between lg:col-span-7">
                          <div>
                            <h3 className="text-[20px] font-medium leading-snug text-[var(--text-primary)]">
                              {panel.title}
                            </h3>
                            <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                              {panel.summary}
                            </p>
                          </div>
                          <ul className="mt-4 space-y-2 border-t border-[var(--border-hairline)] pt-3.5 text-[13px] text-[var(--text-secondary)]">
                            {panel.deliverables.map((pt) => (
                              <li key={pt} className="flex items-start gap-2.5">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-3">
                        <h3 className="text-[15px] font-medium leading-snug text-[var(--text-primary)]">
                          {panel.shortTitle}
                        </h3>
                        <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                          Tap to view
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* 4-Step Pipeline */}
        <div className="mt-16">
          <Reveal>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="font-editorial text-[28px] text-[var(--text-primary)]">
                How a brief becomes a finished cut
              </h3>
              <p className="font-mono text-[12px] text-[var(--text-muted)]">
                GMT+6 schedule · overnight US &amp; UK draft turnaround
              </p>
            </div>
          </Reveal>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.06}>
                <div className="border-t border-[var(--border-strong)] pt-4 transition-colors duration-200 hover:border-t-[var(--accent)]">
                  <span className="font-mono text-[12px] text-[var(--accent-soft)]">
                    Step {item.step}
                  </span>
                  <h4 className="mt-2 text-[15px] font-medium text-[var(--text-primary)]">
                    {item.title}
                  </h4>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Clean Production Tool Ledger */}
        <Reveal className="mt-14 border-t border-[var(--border-hairline)] pt-10">
          <div className="grid gap-8 md:grid-cols-3">
            {TOOL_GROUPS.map((grp) => (
              <div key={grp.group}>
                <p className="font-mono text-[12px] text-[var(--text-muted)]">
                  {grp.group}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {grp.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-[12px] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent)]/60"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
