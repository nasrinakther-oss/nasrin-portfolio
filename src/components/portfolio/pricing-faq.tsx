"use client";

import { ArrowRight, Briefcase, Check, Layers, Repeat } from "lucide-react";
import { Reveal } from "@/components/portfolio/motion-primitives";
import { BlurSplitText } from "@/components/portfolio/reactbits-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import type { FaqItem, SiteSettings } from "@/types/portfolio";

interface EngagementTrack {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  turnaround: string;
  popular?: boolean;
  icon: typeof Layers;
  bullets: string[];
  ctaLabel: string;
  senderType: "brand-client" | "hiring-manager" | "agency";
  projectType: string;
}

const ENGAGEMENT_TRACKS: EngagementTrack[] = [
  {
    id: "pilot",
    badge: "Track 01 · Low-Risk Trial",
    title: "Paid Pilot Sprint",
    subtitle:
      "Validate visual fidelity and turnaround speed on one focused commercial or ad set before committing long term.",
    turnaround: "2–6 days delivery",
    icon: Layers,
    bullets: [
      "1 product commercial (30–60s) OR 6–10 ad/PDP visuals",
      "1:1 real product geometry, label & garment locking",
      "Script, AI scenes, ElevenLabs VO, music & final export",
    ],
    ctaLabel: "Start a paid pilot",
    senderType: "brand-client",
    projectType: "Paid Pilot Sprint",
  },
  {
    id: "retainer",
    badge: "Track 02 · Ongoing Output",
    title: "Monthly Retainer",
    subtitle:
      "Predictable creative pipeline for DTC brands and agencies shipping weekly ads, PDP upgrades, lookbooks, and launches.",
    turnaround: "2–3 day turnaround cadence",
    popular: true,
    icon: Repeat,
    bullets: [
      "Dedicated monthly volume across ads, PDPs, blogs & video",
      "Proven 12+ month continuous retainer track record",
      "Overnight draft delivery for US & UK creative teams",
    ],
    ctaLabel: "Scope a monthly retainer",
    senderType: "brand-client",
    projectType: "Monthly Retainer",
  },
  {
    id: "remote",
    badge: "Track 03 · Embedded Team",
    title: "Full-Time Remote",
    subtitle:
      "Join your brand or creative agency as a dedicated AI Video & Ad Creative Producer owning briefs from concept to final cut.",
    turnaround: "US & UK timezone overlap",
    icon: Briefcase,
    bullets: [
      "Full-time or long-term remote contract availability",
      "Paid trial task ready to evaluate workflow & craft fit",
      "End-to-end ownership + editor collaboration on heavy cuts",
    ],
    ctaLabel: "Discuss a remote role",
    senderType: "hiring-manager",
    projectType: "Remote Full-Time / Contract Role",
  },
];

export function PricingFaq({
  faqs,
}: {
  faqs: FaqItem[];
  settings: SiteSettings;
}) {
  function selectTrack(track: EngagementTrack) {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("nasrin:select-track", {
          detail: {
            senderType: track.senderType,
            projectType: track.projectType,
          },
        })
      );
      const target = document.getElementById("contact");
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <section
      id="engagements"
      className="relative z-10 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] py-20 md:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-6">
        {/* Header — Clean, No Duplicate Calendly CTA */}
        <Reveal>
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[12px] text-[var(--accent-soft)]">
                05 · Ways to work together
              </p>
              <BlurSplitText
                as="h2"
                text="Three clear ways to engage"
                className="font-editorial mt-2 text-[36px] leading-[1.04] tracking-[-0.015em] text-[var(--text-primary)] sm:text-[48px]"
              />
            </div>
            <p className="max-w-[28rem] text-[15px] text-[var(--text-secondary)] md:text-right">
              Test one campaign first, build a recurring monthly creative
              pipeline, or hire an embedded remote producer.
            </p>
          </div>
        </Reveal>

        {/* 3 Clean Engagement Tracks — Single Focused Action per Card */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {ENGAGEMENT_TRACKS.map((track, idx) => {
            const Icon = track.icon;
            return (
              <Reveal key={track.id} delay={idx * 0.06}>
                <div
                  className={`flex h-full flex-col justify-between rounded-[16px] border p-6 transition-colors ${
                    track.popular
                      ? "border-[var(--accent)]/65 bg-[var(--bg-card)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-card)]/75 hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--accent-soft)]">
                        <Icon className="h-4.5 w-4.5" strokeWidth={1.6} />
                      </span>
                      {track.popular ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-tint)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[var(--cta-red)]"
                          />
                          Most popular
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent-soft)]">
                      {track.badge}
                    </p>
                    <h3 className="font-editorial mt-1 text-[30px] leading-tight text-[var(--text-primary)]">
                      {track.title}
                    </h3>
                    <p className="mt-1 font-mono text-[12px] text-[var(--text-muted)]">
                      {track.turnaround}
                    </p>
                    <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                      {track.subtitle}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-[var(--border-hairline)] pt-5 text-[13.5px] text-[var(--text-secondary)]">
                      {track.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-soft)]"
                            strokeWidth={1.7}
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 border-t border-[var(--border-hairline)] pt-5">
                    <Button
                      type="button"
                      variant={track.popular ? "primary" : "light"}
                      className="w-full justify-between"
                      onClick={() => selectTrack(track)}
                    >
                      <span>{track.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                    </Button>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* FAQs */}
        <div className="mt-16 grid gap-8 border-t border-[var(--border-hairline)] pt-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-[12px] text-[var(--accent-soft)]">
              Common questions
            </p>
            <h3 className="font-editorial mt-1 text-[30px] text-[var(--text-primary)]">
              Before we start
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
              Clear turnaround windows, product fidelity process, and
              availability for both brand retainers and full-time remote roles.
            </p>
          </div>

          <div className="lg:col-span-8">
            <Accordion
              type="single"
              collapsible
              className="border-t border-[var(--border-hairline)]"
            >
              {faqs.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}
