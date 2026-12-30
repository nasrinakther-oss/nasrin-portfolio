"use client";

import {
  AnimatedMetric,
  Reveal,
} from "@/components/portfolio/motion-primitives";
import { BlurSplitText } from "@/components/portfolio/reactbits-motion";
import type { SiteSettings } from "@/types/portfolio";

const EXPERIENCE = [
  {
    period: "2025 – Present",
    role: "AI Product, Lifestyle & Ad Creative Producer",
    org: "TRUFAIRS · US Interior & Furniture Brand",
    scope:
      "Continuous 12+ month retainer producing photorealistic furniture staging, website PDP remodeling visuals, blog editorial guides, and paid social ad creatives on 2–3 day turnarounds.",
  },
  {
    period: "2026",
    role: "AI Animated Commercial Series Producer",
    org: "Giraffe Marketing LLC · US Marketing Agency",
    scope:
      "Delivered a 6-episode animated marketing series and home-builder mascot spots from script to final edit, maintaining consistent characters and natural ElevenLabs narration.",
  },
  {
    period: "2026",
    role: "AI Fashion & Apparel Visual Producer",
    org: "Cloudz · Apparel & Streetwear Brand",
    scope:
      "Created editorial lookbooks, drop-shoulder streetwear product flatlays, AI model campaigns, and storefront cover creatives under strict garment print and fit locking.",
  },
  {
    period: "2024 – 2026",
    role: "Co-Founder, COO & AI Creative Workflow Lead",
    org: "Branta Tech · Innsaei, Skin'O & Chardike Retainers",
    scope:
      "Led monthly AI product commercial production (concept, script, Seedance 2.5 / Kling / OmniFlash scenes, ElevenLabs VO, music) and static product ads alongside a dedicated finishing editor.",
  },
];

export function AboutExperience({ settings }: { settings: SiteSettings }) {
  return (
    <section
      id="about"
      className="relative z-10 border-b border-[var(--border-hairline)] bg-[var(--bg-deep)] py-20 md:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Sticky Executive Summary + Clean Trust Ledger (no duplicate hero cutout) */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <Reveal>
                <p className="font-mono text-[12px] text-[var(--accent-soft)]">
                  06 · Creator profile
                </p>
                <BlurSplitText
                  as="h2"
                  text="The producer behind the studio"
                  className="font-editorial mt-2 text-[36px] leading-[1.04] text-[var(--text-primary)] sm:text-[44px]"
                />
                <p className="mt-4 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                  {settings.location_label}. Built for calm async collaboration
                  with US, UK, and global marketing teams.
                </p>

                {/* Clean Minimal Trust Metrics Ledger */}
                <dl className="mt-8 grid grid-cols-2 gap-3 border-t border-[var(--border-hairline)] pt-6">
                  <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-card)]/75 p-3.5">
                    <dt className="text-[12px] text-[var(--text-muted)]">
                      Longest retainer
                    </dt>
                    <dd className="mt-1 font-mono text-[22px] font-medium text-[var(--text-primary)]">
                      <AnimatedMetric target={12} suffix="+ mo" />
                    </dd>
                  </div>
                  <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-card)]/75 p-3.5">
                    <dt className="text-[12px] text-[var(--text-muted)]">
                      US agency series
                    </dt>
                    <dd className="mt-1 font-mono text-[22px] font-medium text-[var(--text-primary)]">
                      <AnimatedMetric target={6} suffix=" spots" />
                    </dd>
                  </div>
                  <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-card)]/75 p-3.5">
                    <dt className="text-[12px] text-[var(--text-muted)]">
                      Consistent scenes
                    </dt>
                    <dd className="mt-1 font-mono text-[22px] font-medium text-[var(--text-primary)]">
                      <AnimatedMetric target={43} suffix=" angles" />
                    </dd>
                  </div>
                  <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-card)]/75 p-3.5">
                    <dt className="text-[12px] text-[var(--text-muted)]">
                      Brief to delivery
                    </dt>
                    <dd className="mt-1 font-mono text-[22px] font-medium tabular-nums text-[var(--text-primary)]">
                      2–6 days
                    </dd>
                  </div>
                </dl>
              </Reveal>
            </div>
          </div>

          {/* Right Editorial Bio + Chronological Commercial Track Record */}
          <div className="lg:col-span-8">
            <Reveal>
              <p className="text-[18px] leading-[1.6] text-[var(--text-primary)]">
                I am {settings.brand_name}, an AI Video &amp; Ad Creative
                Producer partnering 100% remotely with DTC brands and marketing
                agencies across the US, UK, and worldwide.
              </p>
              <p className="mt-4 text-[15px] leading-[1.7] text-[var(--text-secondary)]">
                Most AI visuals fail for real brands because bottles warp,
                labels misspell, and characters drift between cuts. My workflow
                solves that first—locking exact product geometry, packaging
                typography, garment weave, and human identity before motion
                starts.
              </p>
            </Reveal>

            <div className="mt-10 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {EXPERIENCE.map((item, idx) => (
                <Reveal key={item.org} delay={idx * 0.06}>
                  <div className="grid gap-2 py-6 sm:grid-cols-12 sm:gap-6">
                    <div className="font-mono text-[13px] tabular-nums text-[var(--text-muted)] sm:col-span-3">
                      {item.period}
                    </div>
                    <div className="sm:col-span-9">
                      <h3 className="text-[16px] font-medium text-[var(--text-primary)]">
                        {item.role}
                      </h3>
                      <p className="mt-0.5 text-[14px] text-[var(--accent-soft)]">
                        {item.org}
                      </p>
                      <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                        {item.scope}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
