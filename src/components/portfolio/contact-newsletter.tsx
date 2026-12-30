"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Mail,
  MessageSquare,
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
                <a
                  href={settings.calendly_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg-card)] p-4 transition-colors hover:bg-[var(--bg-raised)]"
                >
                  <div className="flex items-center gap-3">
                    <Calendar
                      className="h-4 w-4 text-[var(--accent-soft)]"
                      strokeWidth={1.5}
                    />
                    <div>
                      <p className="text-[14px] font-medium text-[var(--text-primary)]">
                        Schedule on Calendly
                      </p>
                      <p className="text-[12px] text-[var(--text-muted)]">
                        One-on-one intro call · US &amp; UK friendly hours
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 text-[var(--text-muted)]"
                    strokeWidth={1.5}
                  />
                </a>

                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center justify-between rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--border-strong)]"
                >
                  <div className="flex items-center gap-3">
                    <Mail
                      className="h-4 w-4 text-[var(--text-muted)]"
                      strokeWidth={1.5}
                    />
                    <div>
                      <p className="text-[14px] font-medium text-[var(--text-primary)]">
                        {settings.email}
                      </p>
                      <p className="text-[12px] text-[var(--text-muted)]">
                        Direct email for job invites &amp; briefs
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 text-[var(--text-muted)]"
                    strokeWidth={1.5}
                  />
                </a>

                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--border-strong)]"
                >
                  <div className="flex items-center gap-3">
                    <MessageSquare
                      className="h-4 w-4 text-[var(--text-muted)]"
                      strokeWidth={1.5}
                    />
                    <div>
                      <p className="font-mono text-[14px] tabular-nums text-[var(--text-primary)]">
                        {settings.whatsapp}
                      </p>
                      <p className="text-[12px] text-[var(--text-muted)]">
                        WhatsApp · {settings.location_label}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 text-[var(--text-muted)]"
                    strokeWidth={1.5}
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
