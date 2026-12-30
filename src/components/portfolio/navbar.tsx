"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { BrandLogo } from "@/components/portfolio/brand-logo";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import type { SiteSettings } from "@/types/portfolio";

const NAV_LINKS = [
  { href: "#videos", label: "Videos" },
  { href: "#work", label: "Archive" },
  { href: "#services", label: "Services" },
  { href: "#testimonials", label: "Reviews" },
  { href: "#engagements", label: "Work With Me" },
  { href: "#contact", label: "Contact" },
];

export function Navbar({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[var(--border-hairline)] bg-[var(--bg-page)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between px-6">
        <Link
          href="#top"
          className="group inline-flex items-center gap-3 text-[15px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
        >
          <BrandLogo
            variant={theme === "dark" ? "dark" : "light"}
            label={settings.brand_name}
            className="h-9 w-9 transition-transform duration-300 group-hover:scale-105"
          />
          <span className="flex flex-col leading-tight">
            <span>{settings.brand_name}</span>
            <span className="text-[11px] font-normal text-[var(--text-muted)]">
              AI Creative Producer
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link-underline text-[14px] text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition-[border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>

          <Button
            asChild
            size="sm"
            variant="primary"
            className="hover:-translate-y-0.5"
          >
            <a
              href={settings.calendly_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Book a call
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </a>
          </Button>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>

          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] cursor-pointer"
          >
            {open ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-card)] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="py-1 text-[15px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex items-center justify-end border-t border-[var(--border-hairline)] pt-3">
              <Button asChild size="sm" variant="primary" className="w-full">
                <a
                  href={settings.calendly_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Book a call
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </a>
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
