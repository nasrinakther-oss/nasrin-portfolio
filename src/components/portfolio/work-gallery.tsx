"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, SlidersHorizontal } from "lucide-react";
import {
  Reveal,
  UNSLOP_EASE,
} from "@/components/portfolio/motion-primitives";
import { BlurSplitText } from "@/components/portfolio/reactbits-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { ImageCategory, ProjectItem } from "@/types/portfolio";

const FIDELITY_PROOFS = [
  {
    id: "packaging",
    label: "1:1 Packaging Lock",
    title: "Innsaei Pure Radiance Body Oil — Raw Bottle to Launch Film",
    detail:
      "Real client DSLR bottle photograph on the left → final warm-lit macro oil-pour commercial frame on the right with exact green typography, bottle neck geometry, and label legibility preserved.",
    beforeSrc: "/media/images/proof-innsaei-before.jpg",
    beforeLabel: "Raw DSLR",
    afterSrc: "/media/posters/innsaei-body-oil.jpg",
    afterLabel: "Final AI Film",
    aspect: "aspect-[16/9]",
  },
  {
    id: "garment",
    label: "Garment & Model Lock",
    title: "Cloudz Winter — Identical Model & Garment Across Locations",
    detail:
      "Same model identity, glasses, AVENUE chest embroidery, woven hem patch, and fit transferred cleanly from an overcast rooftop helipad to a sunlit Mediterranean limestone courtyard.",
    beforeSrc: "/media/images/cloudz-winter-rooftop.jpg",
    beforeLabel: "Rooftop Scene",
    afterSrc: "/media/images/cloudz-winter-courtyard.jpg",
    afterLabel: "Courtyard Scene",
    aspect: "aspect-[4/3]",
  },
  {
    id: "character",
    label: "43-Scene Character Lock",
    title: "Multi-Angle Continuity Across 43 Sequential Story Frames",
    detail:
      "Consistent character geometry, hair, wardrobe, and proportions held across 40+ camera angles and lighting shifts for serialized storytelling.",
    beforeSrc: "/media/images/char-scene-01.png",
    beforeLabel: "Frame 01",
    afterSrc: "/media/images/char-scene-10.png",
    afterLabel: "Frame 10",
    aspect: "aspect-[4/3]",
  },
];

const IMAGE_CRITERIA: {
  id: ImageCategory;
  label: string;
  subtitle: string;
  cardAspect: string;
}[] = [
  {
    id: "ad-creatives",
    label: "Ad Creatives",
    subtitle:
      "Paid social static ads and lived-in American lifestyle scenes with 1:1 product geometry lock",
    cardAspect: "aspect-square",
  },
  {
    id: "cloudz",
    label: "Fashion Lookbooks",
    subtitle:
      "Editorial fashion campaigns, drop-shoulder streetwear flatlays, and AI model shoots preserving exact garment weave & prints",
    cardAspect: "aspect-[4/5]",
  },
  {
    id: "website-images",
    label: "Website & PDP",
    subtitle:
      "E-commerce product-detail infographics, true-to-scale room staging, and A+ feature sections",
    cardAspect: "aspect-[16/10]",
  },
  {
    id: "blog-images",
    label: "Blog Editorial",
    subtitle:
      "Long-form interior design photography, optical reflection studies, and buyer's guide visuals",
    cardAspect: "aspect-[16/9]",
  },
  {
    id: "model-character",
    label: "Character Lock",
    subtitle:
      "43-scene multi-angle character continuity holding identical face, hair, and wardrobe across lighting shifts",
    cardAspect: "aspect-square",
  },
];

function FidelityProofBand() {
  const [activeId, setActiveId] = useState(FIDELITY_PROOFS[0].id);
  const [split, setSplit] = useState(50);

  const current =
    FIDELITY_PROOFS.find((p) => p.id === activeId) ?? FIDELITY_PROOFS[0];

  return (
    <div className="mb-16 rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-card)] p-5 md:p-7">
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent-soft)]">
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>1:1 Product &amp; Identity Proof</span>
          </div>
          <h3 className="font-editorial mt-2 text-[30px] leading-[1.08] text-[var(--text-primary)] sm:text-[34px]">
            {current.title}
          </h3>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--text-secondary)]">
            {current.detail}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {FIDELITY_PROOFS.map((proof) => {
              const active = proof.id === activeId;
              return (
                <button
                  key={proof.id}
                  type="button"
                  onClick={() => {
                    setActiveId(proof.id);
                    setSplit(50);
                  }}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer",
                    active
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {proof.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div
            className={cn(
              "relative w-full overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-media)] select-none",
              current.aspect
            )}
          >
            {/* Right / After Image (Full Base) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.afterSrc}
              alt={current.afterLabel}
              className={cn(
                "h-full w-full object-cover",
                current.id === "packaging" ? "object-center" : "object-top"
              )}
            />

            {/* Left / Before Image (Clipped by slider %) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.beforeSrc}
                alt={current.beforeLabel}
                className={cn(
                  "h-full w-full object-cover",
                  current.id === "packaging" ? "object-center" : "object-top"
                )}
              />
            </div>

            {/* Divider Hairline + Handle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 top-0 w-[2px] bg-white shadow-[0_0_12px_rgba(0,0,0,0.6)]"
              style={{ left: `${split}%` }}
            >
              <span className="absolute left-1/2 top-1/2 inline-flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-[#031A31]/90 font-mono text-[11px] text-white shadow-md">
                ↔
              </span>
            </div>

            {/* Corner Labels — Compact so they never collide on 390px mobile */}
            <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-[6px] bg-[#031A31]/86 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur-sm sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[11px]">
              {current.beforeLabel}
            </span>
            <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-[6px] bg-[#031A31]/86 px-2 py-0.5 font-mono text-[10px] text-[#8BB9D9] backdrop-blur-sm sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[11px]">
              {current.afterLabel}
            </span>

            {/* Accessible Range Input overlay for drag & keyboard control */}
            <input
              type="range"
              min={8}
              max={92}
              value={split}
              aria-label="Compare raw reference against final locked AI visual"
              onChange={(e) => setSplit(Number(e.target.value))}
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
          <p className="mt-2 text-right font-mono text-[11px] text-[var(--text-muted)]">
            Drag left or right to inspect 1:1 fidelity
          </p>
        </div>
      </div>
    </div>
  );
}

export function WorkGallery({
  images,
  masterDriveUrl,
}: {
  images: ProjectItem[];
  masterDriveUrl: string;
}) {
  const [activeCriterion, setActiveCriterion] =
    useState<ImageCategory>("ad-creatives");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const visibleImages = useMemo(
    () => images.filter((p) => p.category === activeCriterion),
    [activeCriterion, images]
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of images) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [images]);

  const currentMeta =
    IMAGE_CRITERIA.find((c) => c.id === activeCriterion) ?? IMAGE_CRITERIA[0];

  return (
    <section
      id="work"
      className="relative z-10 border-b border-[var(--border-hairline)] bg-[var(--bg-deep)] py-20 md:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-6">
        {/* Interactive Before -> After Proof Band */}
        <Reveal>
          <FidelityProofBand />
        </Reveal>

        <Reveal>
          <div className="grid items-end gap-6 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="font-mono text-[12px] text-[var(--accent-soft)]">
                02 · Campaign stills &amp; visual archive ({images.length}{" "}
                deliverables)
              </p>
              <BlurSplitText
                as="h2"
                text="Campaign stills & product visual systems"
                className="font-editorial mt-2 text-[36px] leading-[1.04] tracking-[-0.015em] text-[var(--text-primary)] sm:text-[48px]"
              />
            </div>
            <div className="flex flex-col items-start gap-3 md:col-span-4 md:items-end">
              <p className="text-[14px] text-[var(--text-secondary)] md:text-right">
                {currentMeta.subtitle}
              </p>
              <a
                href={masterDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent-soft)] transition-colors hover:text-[var(--text-primary)]"
              >
                <span>Open complete Drive archive</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>
        </Reveal>

        {/* Deliverable Criteria Tabs */}
        <div
          role="tablist"
          aria-label="Filter visual archive by deliverable criterion"
          className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-b border-[var(--border-hairline)]"
        >
          {IMAGE_CRITERIA.map((item) => {
            const isActive = activeCriterion === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCriterion(item.id)}
                className={cn(
                  "relative -mb-px inline-flex items-center gap-2 pb-3 text-[14px] transition-colors duration-150 cursor-pointer",
                  isActive
                    ? "font-medium text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                <span>{item.label}</span>
                <span className="font-mono text-[11px] tabular-nums">
                  {counts[item.id] ?? 0}
                </span>
                {isActive ? (
                  <motion.span
                    layoutId="image-criteria-underline"
                    transition={{ duration: 0.3, ease: UNSLOP_EASE }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent)]"
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Clean Edge-to-Edge Editorial Grid (Ratio-Matched, ZERO Dark Letterboxing Bars!) */}
        <motion.div
          layout
          className={cn(
            "mt-10 grid gap-x-6 gap-y-9 sm:grid-cols-2",
            activeCriterion === "blog-images" ||
              activeCriterion === "website-images"
              ? "lg:grid-cols-2"
              : "lg:grid-cols-3"
          )}
        >
          <AnimatePresence mode="popLayout">
            {visibleImages.map((project) => (
              <motion.article
                key={project.id}
                layout="position"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.4, ease: UNSLOP_EASE }}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${project.title}`}
                onClick={() => setActiveProject(project)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveProject(project);
                  }
                }}
                className="group flex flex-col cursor-pointer rounded-[12px] outline-none transition-transform duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)] hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-deep)]"
              >
                <div
                  className={cn(
                    "relative w-full overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-media)] transition-[border-color] duration-200 group-hover:border-[var(--accent)]/60",
                    currentMeta.cardAspect
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.thumbnail_url || project.media_url}
                    alt={project.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:scale-[1.03]"
                  />
                </div>

                <div className="mt-3.5">
                  <h3 className="text-[16px] font-medium leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-soft)]">
                    {project.title}
                  </h3>
                  <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    {project.client} · {project.format_label} ·{" "}
                    <span className="font-mono text-[11px]">
                      {project.aspect_ratio}
                    </span>
                  </p>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Clean link to full 43-scene Drive folder without duplicating the 3 images already above */}
        {activeCriterion === "model-character" ? (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)]/65 px-5 py-4">
            <p className="text-[13.5px] text-[var(--text-secondary)]">
              Showing 3 highlights from the full{" "}
              <span className="font-medium text-[var(--text-primary)]">
                43-scene multi-angle character lock study
              </span>
              .
            </p>
            <a
              href="https://drive.google.com/drive/folders/1hzqKeGR8mVLrv6A5S0Pa39GToIGMOQvW"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent-soft)] hover:text-[var(--text-primary)]"
            >
              <span>Inspect all 43 scenes</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </a>
          </div>
        ) : null}
      </div>

      {/* Full-Resolution Image Lightbox */}
      <Dialog
        open={Boolean(activeProject)}
        onOpenChange={(open) => {
          if (!open) setActiveProject(null);
        }}
      >
        <DialogContent>
          {activeProject ? (
            <div>
              <div className="pr-10">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-[var(--text-muted)]">
                  <span className="text-[var(--accent-soft)]">
                    {activeProject.format_label}
                  </span>
                  <span>·</span>
                  <span>{activeProject.aspect_ratio}</span>
                </div>
                <DialogTitle className="font-editorial mt-1 text-[28px] font-normal">
                  {activeProject.title}
                </DialogTitle>
                <DialogDescription className="mt-0.5">
                  {activeProject.client}
                </DialogDescription>
              </div>

              <div className="mt-4 overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-media)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeProject.media_url}
                  alt={activeProject.title}
                  className="max-h-[62vh] w-full object-contain"
                />
              </div>

              <div className="mt-5 grid gap-4 border-t border-[var(--border-hairline)] pt-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">
                    {activeProject.summary}
                  </p>
                  <p className="mt-2 text-[13px] text-[var(--text-muted)]">
                    <span className="text-[var(--text-primary)]">
                      Deliverables:{" "}
                    </span>
                    {activeProject.deliverables}
                  </p>
                </div>

                <div className="flex flex-col justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {activeProject.tools.map((t) => (
                      <span
                        key={t}
                        className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  {activeProject.external_link ? (
                    <a
                      href={activeProject.external_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent-soft)] hover:text-[var(--text-primary)]"
                    >
                      <span>Open original folder in Drive</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
