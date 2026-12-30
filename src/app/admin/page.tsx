import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_SITE_SETTINGS,
  SEED_FAQS,
  SEED_PRICING,
  SEED_PROJECTS,
} from "@/data/seed";
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type {
  FaqItem,
  InquiryItem,
  NewsletterSubscriber,
  PricingTier,
  ProjectItem,
  SiteSettings,
} from "@/types/portfolio";

export const dynamic = "force-dynamic";

const DEMO_INQUIRIES: InquiryItem[] = [
  {
    id: "demo-inq-1",
    name: "Rachel Morales",
    email: "rachel@glowcraftdtc.com",
    sender_type: "brand-client",
    project_type: "AI Product Commercial (OVC)",
    budget_range: "$750/mo retainer",
    message:
      "We launch 2 skincare SKUs a month and loved the Skin'O OVC. Looking for a consistent AI video creator for 30s product spots.",
    status: "new",
    admin_notes: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-inq-2",
    name: "Daniel Brooks",
    email: "dbrooks@northstarcreative.io",
    sender_type: "hiring-manager",
    project_type: "Remote Full-Time / Contract Role",
    budget_range: "Full-time remote",
    message:
      "Saw your 43-scene character consistency work and Giraffe Marketing series. Would love to schedule a paid trial task.",
    status: "replied",
    admin_notes: "Sent Calendly link",
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

const DEMO_SUBSCRIBERS: NewsletterSubscriber[] = [
  {
    id: "demo-sub-1",
    email: "creative@atelierbrand.co",
    source: "portfolio-footer",
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-sub-2",
    email: "hiring@pixelstudio.us",
    source: "portfolio-footer",
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  const allowPreview =
    process.env.NODE_ENV !== "production" ||
    process.env.ENABLE_ADMIN_PREVIEW === "true";

  // If Supabase is not configured yet, allow preview mode only in non-production
  if (!configured) {
    if (!allowPreview || params.preview !== "1") {
      redirect("/admin/login");
    }
    return (
      <AdminShell
        mode="preview"
        adminEmail="nasrin.akther.2426@gmail.com (Preview)"
        initialSettings={DEFAULT_SITE_SETTINGS}
        initialProjects={SEED_PROJECTS}
        initialPricing={SEED_PRICING}
        initialFaqs={SEED_FAQS}
        initialInquiries={DEMO_INQUIRIES}
        initialSubscribers={DEMO_SUBSCRIBERS}
      />
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/admin/login");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  // Verify strict Admin Role in profiles table
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] px-6">
        <div className="w-full max-w-[480px] rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-card)] p-6">
          <div className="flex items-center gap-3">
            <ShieldAlert
              className="h-5 w-5 text-[#F87171]"
              strokeWidth={1.5}
            />
            <h1 className="text-[18px] font-medium text-[var(--text-primary)]">
              Admin role required
            </h1>
          </div>
          <p className="mt-3 text-[14px] leading-relaxed text-[var(--text-secondary)]">
            You are signed in as{" "}
            <span className="font-mono text-[var(--text-primary)]">
              {user.email}
            </span>
            , but your account does not have administrator access.
          </p>
          {process.env.NODE_ENV !== "production" ? (
            <pre className="mt-4 overflow-x-auto rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-deep)] p-3 font-mono text-[12px] text-[var(--accent-soft)]">
              {`update public.profiles\nset role = 'admin'\nwhere email = '${user.email}';`}
            </pre>
          ) : null}
          <div className="mt-5 flex gap-3">
            <Button asChild variant="secondary" size="sm">
              <Link href="/">Return to site</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const [
    settingsRes,
    projectsRes,
    pricingRes,
    faqsRes,
    inquiriesRes,
    subscribersRes,
  ] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", "default").maybeSingle(),
    supabase.from("projects").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("pricing_tiers")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase.from("faqs").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("newsletter_subscribers")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  return (
    <AdminShell
      mode="live"
      adminEmail={user.email ?? "admin"}
      initialSettings={
        (settingsRes.data as SiteSettings | null) ?? DEFAULT_SITE_SETTINGS
      }
      initialProjects={(projectsRes.data as ProjectItem[] | null) ?? []}
      initialPricing={(pricingRes.data as PricingTier[] | null) ?? []}
      initialFaqs={(faqsRes.data as FaqItem[] | null) ?? []}
      initialInquiries={(inquiriesRes.data as InquiryItem[] | null) ?? []}
      initialSubscribers={
        (subscribersRes.data as NewsletterSubscriber[] | null) ?? []
      }
    />
  );
}
