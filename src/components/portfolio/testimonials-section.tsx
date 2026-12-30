"use client";

import { Quote, Star } from "lucide-react";
import { Reveal } from "@/components/portfolio/motion-primitives";
import { BlurSplitText } from "@/components/portfolio/reactbits-motion";

interface TestimonialItem {
  id: string;
  initials: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  scopeBadge: string;
  highlight: string;
}

const CLIENT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "trufairs",
    initials: "TF",
    quote:
      "Every furniture piece keeps its exact frame geometry, hardware, and scale inside lived-in American rooms. Having reliable 2–3 day turnarounds for our PDPs, blog visuals, and static ads for over a year has saved us countless physical studio shoots.",
    author: "Creative & E-Commerce Team",
    role: "US Home & Furniture Brand",
    company: "TRUFAIRS",
    scopeBadge: "12+ Month Ongoing Retainer",
    highlight: "PDP Staging · Blog Guides · Ad Creatives",
  },
  {
    id: "velora-skincare",
    initials: "VL",
    quote:
      "Most AI video creators struggle to keep real product packaging intact once the camera moves. Nasrin owns the entire flow—script, AI scenes, ElevenLabs voiceover, and sound—delivering monthly skincare and DTC OVCs that clear approval smoothly.",
    author: "Brand Marketing Team",
    role: "Luxury Skincare & DTC Campaigns",
    company: "Velora",
    scopeBadge: "6+ Month OVC Retainer",
    highlight: "Monthly Product OVCs · Animated Spots",
  },
  {
    id: "cloudz",
    initials: "CZ",
    quote:
      "Our back-prints, fabric weave, and model consistency stayed locked across rooftops, sunlit courtyards, and studio flatlays. The visuals look like a full editorial lookbook shoot without booking models or physical locations.",
    author: "Apparel Brand Founder",
    role: "Streetwear & Fashion Lookbooks",
    company: "Cloudz",
    scopeBadge: "1:1 Garment & Print Lock",
    highlight: "Editorial Lookbooks · Storefront Ads",
  },
];

function FiveStars() {
  return (
    <div
      className="flex items-center gap-0.5 text-[var(--accent)]"
      aria-label="5 out of 5 stars"
    >
      {[0, 1, 2, 3, 4].map((star) => (
        <Star key={star} className="h-3.5 w-3.5 fill-current" strokeWidth={1.5} />
      ))}
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      className="relative z-10 border-b border-[var(--border-hairline)] bg-[var(--bg-deep)] py-20 md:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-6">
        {/* Section Header */}
        <Reveal>
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[12px] text-[var(--accent-soft)]">
                04 · Client testimonials
              </p>
              <BlurSplitText
                as="h2"
                text="What brands & agencies say"
                className="font-editorial mt-2 text-[36px] leading-[1.04] tracking-[-0.015em] text-[var(--text-primary)] sm:text-[48px]"
              />
            </div>
            <p className="max-w-[26rem] text-[14px] leading-relaxed text-[var(--text-secondary)]">
              Repeat commissions, multi-month retainers, and referrals from US
              agencies and international DTC teams.
            </p>
          </div>
        </Reveal>

        {/* Featured Full-Width Spotlight Testimonial (Edwin Gerace — Giraffe Marketing LLC) */}
        <Reveal className="mt-12">
          <figure className="relative overflow-hidden rounded-[20px] border border-[var(--accent)]/55 bg-[var(--bg-card)] p-7 sm:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, var(--accent-blob) 0%, transparent 72%)",
              }}
            />

            <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <div className="flex flex-wrap items-center gap-3">
                  <FiveStars />
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-tint)] px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--accent)]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[var(--cta-red)]"
                    />
                    Featured US Agency Review
                  </span>
                </div>

                <blockquote className="mt-5">
                  <p className="font-editorial text-[28px] leading-[1.16] tracking-[-0.015em] text-[var(--text-primary)] sm:text-[38px]">
                    &ldquo;That&apos;s freaking amazing — LOVE IT. Nasrin nailed
                    the animated characters, pacing, and voiceover right out of
                    the gate.&rdquo;
                  </p>
                </blockquote>

                <figcaption className="mt-6 flex flex-wrap items-center gap-3.5">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-raised)] font-mono text-[13px] font-medium text-[var(--accent-soft)]"
                  >
                    EG
                  </span>
                  <div>
                    <p className="text-[15px] font-medium text-[var(--text-primary)]">
                      Edwin Gerace
                    </p>
                    <p className="text-[12.5px] text-[var(--text-muted)]">
                      Founder, Giraffe Marketing LLC · South Carolina, USA
                    </p>
                  </div>
                </figcaption>
              </div>

              {/* Right 4-Col Real Engagement Outcomes */}
              <div className="flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--accent-soft)]">
                    Engagement Highlights
                  </span>
                  <Quote
                    className="h-5 w-5 text-[var(--accent)]/50"
                    strokeWidth={1.4}
                    aria-hidden="true"
                  />
                </div>
                <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
                  <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-raised)]/55 px-3.5 py-2.5">
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Delivered
                    </dt>
                    <dd className="mt-0.5 text-[13.5px] font-medium text-[var(--text-primary)]">
                      6 Animated Commercials
                    </dd>
                  </div>
                  <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-raised)]/55 px-3.5 py-2.5">
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Client Action
                    </dt>
                    <dd className="mt-0.5 text-[13.5px] font-medium text-[var(--text-primary)]">
                      Tipped Above Project Fee
                    </dd>
                  </div>
                  <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-raised)]/55 px-3.5 py-2.5">
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Referrals
                    </dt>
                    <dd className="mt-0.5 text-[13.5px] font-medium text-[var(--text-primary)]">
                      Conquest Homes &amp; Miles Agency
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </figure>
        </Reveal>

        {/* 3 Companion Full Client Testimonial Cards */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {CLIENT_TESTIMONIALS.map((item, idx) => (
            <Reveal key={item.id} delay={(idx + 1) * 0.06} className="min-w-0">
              <figure className="flex h-full min-w-0 flex-col justify-between overflow-hidden rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-card)]/80 p-6 transition-colors hover:border-[var(--border-strong)]">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <FiveStars />
                    <Quote
                      className="h-5 w-5 text-[var(--accent)]/40"
                      strokeWidth={1.4}
                      aria-hidden="true"
                    />
                  </div>

                  <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--accent-soft)]">
                    {item.scopeBadge}
                  </p>

                  <blockquote className="mt-3">
                    <p className="text-[14.5px] leading-[1.7] text-[var(--text-primary)]">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </blockquote>
                </div>

                <figcaption className="mt-6 border-t border-[var(--border-hairline)] pt-4">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-raised)] font-mono text-[11.5px] font-medium text-[var(--accent-soft)]"
                    >
                      {item.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[var(--text-primary)]">
                        {item.company}
                      </p>
                      <p className="text-[12px] leading-snug text-[var(--text-muted)]">
                        {item.author} · {item.role}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 font-mono text-[10.5px] text-[var(--text-muted)]">
                    {item.highlight}
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
