"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import type { SiteSettings } from "@/types/portfolio";

export function ContactNewsletter({ settings }: { settings: SiteSettings }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [senderType, setSenderType] = useState<
    "brand-client" | "hiring-manager" | "agency"
  >("brand-client");
  const [projectType, setProjectType] = useState("Paid Pilot Sprint");
  const [budgetRange, setBudgetRange] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [emailCopied, setEmailCopied] = useState(false);

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    settings.email
  )}&su=${encodeURIComponent("Project Brief / Inquiry — Nasrin Akther")}`;

  async function handleCopyEmail(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(settings.email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${settings.email}`;
    }
  }

  useEffect(() => {
    const onTrackSelect = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          senderType?: "brand-client" | "hiring-manager" | "agency";
          projectType?: string;
        }>
      ).detail;
      if (detail?.senderType) setSenderType(detail.senderType);
      if (detail?.projectType) setProjectType(detail.projectType);
    };
    window.addEventListener("nasrin:select-track", onTrackSelect);
    return () =>
      window.removeEventListener("nasrin:select-track", onTrackSelect);
  }, []);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const [nlEmail, setNlEmail] = useState("");
  const [nlLoading, setNlLoading] = useState(false);
  const [nlStatus, setNlStatus] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const trimmedMailchimp = settings.mailchimp_url?.trim() ?? "";
  const isMailchimpFormPost = /list-manage\.com\/subscribe\/post/i.test(
    trimmedMailchimp
  );
  const hasMailchimpLanding =
    Boolean(trimmedMailchimp) && !isMailchimpFormPost;

  async function handleBriefSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          sender_type: senderType,
          project_type: projectType,
          budget_range: budgetRange || null,
          message,
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Could not send brief. Please try again.",
        });
      } else {
        setFeedback({
          type: "ok",
          text: data.message || "Brief received. Expect a reply within 24 hours.",
        });
        setName("");
        setEmail("");
        setBudgetRange("");
        setMessage("");
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error. You can also email nasrin.akther.2426@gmail.com directly.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleNewsletterSubmit(e: React.FormEvent) {
    // 1. Direct Mailchimp embedded form POST URL (list-manage.com/subscribe/post)
    if (isMailchimpFormPost) {
      fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: nlEmail, source: "mailchimp-post" }),
      }).catch(() => {});
      setNlStatus({
        type: "ok",
        text: "Opening confirmation page...",
      });
      return;
    }

    e.preventDefault();
    setNlLoading(true);
    setNlStatus(null);

    // 2. Hosted Mailchimp signup landing page (e.g. https://mailchi.mp/...)
    if (hasMailchimpLanding) {
      fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: nlEmail, source: "mailchimp-landing" }),
      }).catch(() => {});

      const sep = trimmedMailchimp.includes("?") ? "&" : "?";
      const targetUrl = nlEmail
        ? `${trimmedMailchimp}${sep}EMAIL=${encodeURIComponent(nlEmail)}`
        : trimmedMailchimp;
      window.open(targetUrl, "_blank", "noopener,noreferrer");
      setNlStatus({
        type: "ok",
        text: "Thanks for subscribing — complete confirmation on the opened page.",
      });
      setNlEmail("");
      setNlLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: nlEmail, source: "portfolio-footer" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNlStatus({
          type: "error",
          text: data.error || "Please enter a valid email address.",
        });
      } else {
        setNlStatus({
          type: "ok",
          text: data.message || "Subscribed.",
        });
        setNlEmail("");
      }
    } catch {
      setNlStatus({
        type: "error",
        text: "Could not complete signup right now.",
      });
    } finally {
      setNlLoading(false);
    }
  }

  return (
    <section id="contact" className="py-20 md:py-24">
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left column: Direct contact & booking */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div>
              <p className="font-mono text-[12px] text-[var(--accent-soft)]">
                07 · Start a conversation
              </p>
              <h2 className="font-editorial mt-2 text-[38px] leading-[1.04] tracking-[-0.015em] text-[var(--text-primary)] sm:text-[48px]">
                Book a call or send a project brief
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                Hiring for an international remote AI Creative role, or need
                product commercials and static ad sets for your brand? Share
                your brief here or book a 15-minute intro call.
              </p>

              <div className="mt-6 space-y-3">
                {/* 1. Calendly Booking Card */}
                <a
                  href={settings.calendly_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-raised)]"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[var(--accent)]/35 bg-[var(--accent-tint)] text-[var(--accent)]">
                      <Calendar className="h-4.5 w-4.5" strokeWidth={1.7} />
                    </span>
                    <div>
                      <p className="text-[14.5px] font-medium text-[var(--text-primary)]">
                        Schedule on Calendly
                      </p>
                      <p className="text-[12.5px] text-[var(--text-muted)]">
                        Book a 15-min intro call · US &amp; UK friendly hours
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                    strokeWidth={1.6}
                  />
                </a>

                {/* 2. Direct Email Card (Opens Gmail Compose Directly + 1-Click Copy, No Raw Email Exposed) */}
                <a
                  href={gmailComposeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-raised)]"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--accent-soft)]">
                      <Mail className="h-4.5 w-4.5" strokeWidth={1.7} />
                    </span>
                    <div>
                      <p className="text-[14.5px] font-medium text-[var(--text-primary)]">
                        Direct Email
                      </p>
                      <p className="text-[12.5px] text-[var(--text-muted)]">
                        {emailCopied
                          ? "Email address copied to clipboard"
                          : "For job invites, briefs & retainer inquiries"}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      title="Copy email address"
                      className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-raised)]/80 px-2.5 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {emailCopied ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-[var(--live-green)]"
                            strokeWidth={2}
                          />
                          <span className="text-[var(--live-green)]">
                            Copied
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                      strokeWidth={1.6}
                    />
                  </div>
                </a>

                {/* 3. WhatsApp Card (Authentic WhatsApp Brand Icon — No Raw Phone Number Shown) */}
                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--live-green)]/60 hover:bg-[var(--bg-raised)]"
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#25D366]/35 bg-[#25D366]/12 text-[#25D366]"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5 fill-current"
                        aria-hidden="true"
                      >
                        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.32-1.66a11.85 11.85 0 0 0 5.74 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.22-3.75.98 1-3.65-.24-.38a9.88 9.88 0 0 1-1.51-5.25c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.9-9.9 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[14.5px] font-medium text-[var(--text-primary)]">
                        Chat on WhatsApp
                      </p>
                      <p className="text-[12.5px] text-[var(--text-muted)]">
                        Quick messages · {settings.location_label}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#25D366]"
                    strokeWidth={1.6}
                  />
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border-hairline)] pt-5 text-[13px] text-[var(--text-secondary)]">
              <a
                href={settings.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)]"
              >
                LinkedIn
              </a>
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)]"
              >
                Instagram
              </a>
              <a
                href={settings.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)]"
              >
                YouTube
              </a>
            </div>
          </div>

          {/* Right column: Dynamic Inquiry Form stored in Supabase */}
          <div className="rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 lg:col-span-7">
            <h3 className="text-[18px] font-medium text-[var(--text-primary)]">
              Send a brief or role inquiry
            </h3>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
              Saved directly to my studio inbox. I respond with concept
              direction, scope, and timeline.
            </p>

            <form onSubmit={handleBriefSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-[13px] text-[var(--text-secondary)]">
                  I am reaching out as
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "brand-client", label: "Brand / Client" },
                    { id: "hiring-manager", label: "Hiring team" },
                    { id: "agency", label: "Agency" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setSenderType(
                          opt.id as
                            | "brand-client"
                            | "hiring-manager"
                            | "agency"
                        )
                      }
                      className={`min-h-9 whitespace-nowrap rounded-[8px] border px-2 py-1.5 text-[11.5px] sm:text-[13px] transition-colors cursor-pointer ${
                        senderType === opt.id
                          ? "border-[var(--accent)]/70 bg-[var(--accent-tint)] font-medium text-[var(--text-primary)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="brief-name"
                    className="mb-1.5 block text-[13px] text-[var(--text-secondary)]"
                  >
                    Name
                  </label>
                  <Input
                    id="brief-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label
                    htmlFor="brief-email"
                    className="mb-1.5 block text-[13px] text-[var(--text-secondary)]"
                  >
                    Work email
                  </label>
                  <Input
                    id="brief-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="brief-type"
                    className="mb-1.5 block text-[13px] text-[var(--text-secondary)]"
                  >
                    Project or role type
                  </label>
                  <select
                    id="brief-type"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="flex h-10 w-full rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-3 text-[14px] text-[var(--text-primary)] focus-visible:outline-none focus-visible:border-[var(--accent)]"
                  >
                    <option value="Paid Pilot Sprint">
                      Paid Pilot Sprint
                    </option>
                    <option value="Monthly Retainer">Monthly Retainer</option>
                    <option value="Remote Full-Time / Contract Role">
                      Remote Full-Time / Contract Role
                    </option>
                    <option value="AI Product Commercial (OVC)">
                      AI Product Commercial (Video Ad)
                    </option>
                    <option value="AI Product & Lifestyle Image Set">
                      AI Product &amp; Lifestyle Image Set
                    </option>
                    <option value="3D / Animated Marketing Series">
                      3D / Animated Marketing Series
                    </option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="brief-budget"
                    className="mb-1.5 block text-[13px] text-[var(--text-secondary)]"
                  >
                    Budget or timeline (optional)
                  </label>
                  <Input
                    id="brief-budget"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    placeholder="e.g. $500–$2,500 or monthly retainer"
                  />
                </div>
              </div>

              {/* Silent honeypot field to block automated spam */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              <div>
                <label
                  htmlFor="brief-message"
                  className="mb-1.5 block text-[13px] text-[var(--text-secondary)]"
                >
                  Brief or role details
                </label>
                <Textarea
                  id="brief-message"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your product link, reference style, target channel, or job role details"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <Button type="submit" disabled={submitting} variant="primary">
                  <Send className="h-4 w-4" strokeWidth={1.5} />
                  <span>{submitting ? "Sending..." : "Send brief"}</span>
                </Button>

                {feedback ? (
                  <p
                    role="status"
                    className={`inline-flex items-center gap-2 text-[13px] ${
                      feedback.type === "ok"
                        ? "text-[var(--live-green)]"
                        : "text-[var(--danger)]"
                    }`}
                  >
                    {feedback.type === "ok" ? (
                      <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
                    ) : null}
                    <span>{feedback.text}</span>
                  </p>
                ) : null}
              </div>
            </form>
          </div>
        </div>

        {/* Newsletter Band — Direct Mailchimp POST when URL is set, plus Supabase DB */}
        <div
          id="newsletter"
          className="mt-16 grid items-center gap-6 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 md:grid-cols-12"
        >
          <div className="md:col-span-6">
            <h3 className="font-editorial text-[28px] leading-tight text-[var(--text-primary)]">
              Studio notes &amp; availability newsletter
            </h3>
            <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
              Occasional dispatches on new commercial drops, AI production
              workflows, and monthly retainer openings. Unsubscribe anytime.
            </p>
          </div>

          <div className="md:col-span-6">
            <form
              action={isMailchimpFormPost ? trimmedMailchimp : undefined}
              method={isMailchimpFormPost ? "post" : undefined}
              target={isMailchimpFormPost ? "_blank" : undefined}
              onSubmit={handleNewsletterSubmit}
              className="flex flex-col gap-2.5 sm:flex-row"
            >
              <Input
                type="email"
                name="EMAIL"
                required
                aria-label="Email address"
                value={nlEmail}
                onChange={(e) => setNlEmail(e.target.value)}
                placeholder="Email address"
                className="flex-1"
              />
              <Button
                type="submit"
                variant="light"
                disabled={nlLoading}
                className="shrink-0"
              >
                {nlLoading ? "Saving..." : "Subscribe"}
              </Button>
            </form>
            {nlStatus ? (
              <p
                role="status"
                className={`mt-2 text-[13px] ${
                  nlStatus.type === "ok"
                    ? "text-[var(--live-green)]"
                    : "text-[var(--danger)]"
                }`}
              >
                {nlStatus.text}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
