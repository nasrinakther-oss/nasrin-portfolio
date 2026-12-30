"use client";

import { ArrowUpRight } from "lucide-react";
import { BrandLogo } from "@/components/portfolio/brand-logo";
import { Magnet } from "@/components/portfolio/reactbits-motion";
import type { SiteSettings } from "@/types/portfolio";

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="relative z-10 overflow-hidden border-t border-[var(--border-strong)] bg-[#021121] text-[#F2F7FB]">
      <div className="mx-auto max-w-[1240px] px-6 py-16 md:py-24">
        {/* Editorial High-Contrast Midnight Navy & Glacier Blue Statement Band */}
        <div className="flex flex-col justify-between gap-8 border-b border-[#8BB9D9]/20 pb-12 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8BB9D9]">
              {settings.availability_text} · GMT+6
            </p>
            <h2 className="font-condensed mt-3 text-[clamp(3.2rem,9.5vw,8rem)] uppercase leading-[0.86] text-[#F2F7FB]">
              LET&apos;S WORK TOGETHER
              <span className="text-[var(--cta-red)]">.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Magnet>
              <a
                href={settings.calendly_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--cta-red)] px-6 py-3 text-[14px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--cta-red-hover)]"
              >
                <span>Book a 1:1 discovery call</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
              </a>
            </Magnet>
            <a
              href={settings.master_drive_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#8BB9D9]/35 bg-[#082745]/75 px-5 py-3 text-[14px] font-medium text-[#F2F7FB] backdrop-blur-sm transition-colors hover:border-[#8BB9D9]/65 hover:bg-[#0E3357]"
            >
              <span>Open Drive Archive</span>
              <ArrowUpRight className="h-4 w-4 text-[#8BB9D9]" strokeWidth={1.6} />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <BrandLogo
              variant="dark"
              label={settings.brand_name}
              className="h-11 w-11"
            />
            <div>
              <p className="text-[15px] font-semibold text-[#F2F7FB]">
                {settings.brand_name}
              </p>
              <p className="text-[13px] text-[#8BB9D9]">
                {settings.role_title} · {settings.location_label}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-[13px] text-[#BDD7EA]">
            <a href="#videos" className="hover:text-[#F2F7FB]">
              Videos
            </a>
            <a href="#work" className="hover:text-[#F2F7FB]">
              Archive
            </a>
            <a href="#services" className="hover:text-[#F2F7FB]">
              Services
            </a>
            <a href="#testimonials" className="hover:text-[#F2F7FB]">
              Reviews
            </a>
            <a href="#engagements" className="hover:text-[#F2F7FB]">
              Work With Me
            </a>
            <a href="#about" className="hover:text-[#F2F7FB]">
              About
            </a>
            <a href="#contact" className="hover:text-[#F2F7FB]">
              Contact
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[#8BB9D9]/15 pt-6 text-[12px] text-[#7FA5C2] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.brand_name}. All rights
            reserved.
          </p>
          <p>
            Commercial AI video &amp; product visual direction · Remote
            worldwide
          </p>
        </div>
      </div>
    </footer>
  );
}
