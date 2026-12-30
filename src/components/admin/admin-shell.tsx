"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Download,
  Eye,
  EyeOff,
  Film,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Plus,
  Save,
  Settings,
  Star,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { cn, formatCategoryLabel, formatDateShort } from "@/lib/utils";
import type {
  FaqItem,
  InquiryItem,
  MediaType,
  NewsletterSubscriber,
  PricingTier,
  ProjectCategory,
  ProjectItem,
  SiteSettings,
} from "@/types/portfolio";

type AdminTab =
  | "overview"
  | "projects"
  | "inquiries"
  | "pricing"
  | "newsletter"
  | "settings";

interface AdminShellProps {
  mode: "live" | "preview";
  adminEmail: string;
  initialSettings: SiteSettings;
  initialProjects: ProjectItem[];
  initialPricing: PricingTier[];
  initialFaqs: FaqItem[];
  initialInquiries: InquiryItem[];
  initialSubscribers: NewsletterSubscriber[];
}

const EMPTY_PROJECT: Omit<ProjectItem, "id"> = {
  slug: "",
  title: "",
  client: "",
  category: "video-ovc",
  media_type: "video",
  media_url: "",
  thumbnail_url: "",
  aspect_ratio: "16:9",
  duration: "0:30",
  format_label: "Product OVC",
  summary: "",
  deliverables: "Concept, script, AI scenes, VO, music",
  tools: ["Seedance 2.5", "Nano Banana", "ElevenLabs"],
  external_link: "",
  is_featured: false,
  is_published: true,
  sort_order: 20,
};

export function AdminShell({
  mode,
  adminEmail,
  initialSettings,
  initialProjects,
  initialPricing,
  initialFaqs,
  initialInquiries,
  initialSubscribers,
}: AdminShellProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [notice, setNotice] = useState<string | null>(null);

  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [pricing, setPricing] = useState<PricingTier[]>(initialPricing);
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs);
  const [inquiries, setInquiries] = useState<InquiryItem[]>(initialInquiries);
  const [subscribers, setSubscribers] =
    useState<NewsletterSubscriber[]>(initialSubscribers);

  // Project form state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState<Omit<ProjectItem, "id">>(
    EMPTY_PROJECT
  );
  const [toolsText, setToolsText] = useState(EMPTY_PROJECT.tools.join(", "));
  const [uploading, setUploading] = useState(false);

  // FAQ form state
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");

  function flash(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  }

  async function handleSignOut() {
    if (mode === "live") {
      const supabase = createClient();
      await supabase?.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  }

  // ---- PROJECTS CRUD ----
  function startEditProject(item: ProjectItem) {
    setEditingProjectId(item.id);
    setProjectForm({
      slug: item.slug,
      title: item.title,
      client: item.client,
      category: item.category,
      media_type: item.media_type,
      media_url: item.media_url,
      thumbnail_url: item.thumbnail_url ?? "",
      aspect_ratio: item.aspect_ratio,
      duration: item.duration ?? "",
      format_label: item.format_label,
      summary: item.summary,
      deliverables: item.deliverables,
      tools: item.tools,
      external_link: item.external_link ?? "",
      is_featured: item.is_featured,
      is_published: item.is_published,
      sort_order: item.sort_order,
    });
    setToolsText(item.tools.join(", "));
  }

  function resetProjectForm() {
    setEditingProjectId(null);
    setProjectForm({
      ...EMPTY_PROJECT,
      sort_order: projects.length + 1,
    });
    setToolsText(EMPTY_PROJECT.tools.join(", "));
  }

  async function handleFileUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    field: "media_url" | "thumbnail_url"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (mode === "preview") {
      flash("Preview mode: Connect Supabase Storage to upload files directly.");
      return;
    }

    const supabase = createClient();
    if (!supabase) return;

    setUploading(true);
    const ext = file.name.split(".").pop() || "bin";
    const filePath = `${field === "media_url" ? "media" : "thumbs"}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    const { error } = await supabase.storage
      .from("portfolio-media")
      .upload(filePath, file, { upsert: false });

    if (error) {
      flash(`Upload failed: ${error.message}`);
      setUploading(false);
      return;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("portfolio-media").getPublicUrl(filePath);

    setProjectForm((prev) => ({ ...prev, [field]: publicUrl }));
    setUploading(false);
    flash("File uploaded to Supabase Storage.");
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    const id =
      editingProjectId ||
      `proj-${Date.now().toString(36)}`;
    const slug =
      projectForm.slug.trim() ||
      projectForm.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const payload: ProjectItem = {
      id,
      ...projectForm,
      slug,
      thumbnail_url: projectForm.thumbnail_url || null,
      duration: projectForm.duration || null,
      external_link: projectForm.external_link || null,
      tools: toolsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    if (mode === "live") {
      const supabase = createClient();
      if (!supabase) return;
      const { error } = await supabase.from("projects").upsert(payload);
      if (error) {
        flash(`Error: ${error.message}`);
        return;
      }
    }

    setProjects((prev) => {
      const exists = prev.some((p) => p.id === id);
      const next = exists
        ? prev.map((p) => (p.id === id ? payload : p))
        : [...prev, payload];
      return next.sort((a, b) => a.sort_order - b.sort_order);
    });
    resetProjectForm();
    flash(
      mode === "live"
        ? "Project saved to Supabase."
        : "Project updated in preview state."
    );
  }

  async function toggleProjectField(
    item: ProjectItem,
    field: "is_published" | "is_featured"
  ) {
    const updated = { ...item, [field]: !item[field] };
    if (mode === "live") {
      const supabase = createClient();
      if (!supabase) return;
      if (field === "is_featured" && updated.is_featured) {
        await supabase
          .from("projects")
          .update({ is_featured: false })
          .neq("id", item.id);
      }
      const { error } = await supabase
        .from("projects")
        .update({ [field]: updated[field] })
        .eq("id", item.id);
      if (error) {
        flash(`Update failed: ${error.message}`);
        return;
      }
    }
    setProjects((prev) =>
      prev.map((p) => {
        if (field === "is_featured" && updated.is_featured && p.id !== item.id) {
          return { ...p, is_featured: false };
        }
        return p.id === item.id ? updated : p;
      })
    );
    flash("Project status updated.");
  }

  async function deleteProject(id: string) {
    if (mode === "live") {
      const supabase = createClient();
      if (!supabase) return;
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) {
        flash(`Delete failed: ${error.message}`);
        return;
      }
    }
    setProjects((prev) => prev.filter((p) => p.id !== id));
    flash("Project removed.");
  }

  // ---- INQUIRIES CRUD ----
  async function updateInquiryStatus(
    id: string,
    status: InquiryItem["status"]
  ) {
    if (mode === "live") {
      const supabase = createClient();
      const { error } = await supabase!
        .from("inquiries")
        .update({ status })
        .eq("id", id);
      if (error) {
        flash(`Error: ${error.message}`);
        return;
      }
    }
    setInquiries((prev) =>
      prev.map((inq) => (inq.id === id ? { ...inq, status } : inq))
    );
    flash(`Inquiry marked as ${status}.`);
  }

  async function deleteInquiry(id: string) {
    if (mode === "live") {
      const supabase = createClient();
      const { error } = await supabase!.from("inquiries").delete().eq("id", id);
      if (error) {
        flash(`Error: ${error.message}`);
        return;
      }
    }
    setInquiries((prev) => prev.filter((inq) => inq.id !== id));
    flash("Inquiry deleted.");
  }

  // ---- PRICING & FAQS ----
  async function updatePricingPrice(tier: PricingTier, price_usd: number) {
    const updated = { ...tier, price_usd };
    if (mode === "live") {
      const supabase = createClient();
      await supabase!
        .from("pricing_tiers")
        .update({ price_usd })
        .eq("id", tier.id);
    }
    setPricing((prev) => prev.map((t) => (t.id === tier.id ? updated : t)));
    flash(`Updated ${tier.group_name} — ${tier.tier_name} to $${price_usd}.`);
  }

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    if (!newFaqQ.trim() || !newFaqA.trim()) return;
    const item: FaqItem = {
      id: `faq-${Date.now().toString(36)}`,
      question: newFaqQ.trim(),
      answer: newFaqA.trim(),
      is_published: true,
      sort_order: faqs.length + 1,
    };
    if (mode === "live") {
      const supabase = createClient();
      const { error } = await supabase!.from("faqs").insert(item);
      if (error) {
        flash(`Error: ${error.message}`);
        return;
      }
    }
    setFaqs((prev) => [...prev, item]);
    setNewFaqQ("");
    setNewFaqA("");
    flash("FAQ added.");
  }

  async function deleteFaq(id: string) {
    if (mode === "live") {
      const supabase = createClient();
      await supabase!.from("faqs").delete().eq("id", id);
    }
    setFaqs((prev) => prev.filter((f) => f.id !== id));
    flash("FAQ deleted.");
  }

  // ---- NEWSLETTER EXPORT ----
  function exportSubscribersCsv() {
    const header = "email,source,subscribed_at\n";
    const rows = subscribers
      .map((s) => `"${s.email}","${s.source}","${s.created_at}"`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nasrin-newsletter-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---- SITE SETTINGS SAVE ----
  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "live") {
      const supabase = createClient();
      const { error } = await supabase!.from("site_settings").upsert(settings);
      if (error) {
        flash(`Error saving settings: ${error.message}`);
        return;
      }
    }
    flash(
      mode === "live"
        ? "Site settings saved live."
        : "Site settings updated in preview."
    );
  }

  const unreadCount = inquiries.filter((i) => i.status === "new").length;
  const publishedCount = projects.filter((p) => p.is_published).length;

  const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "projects", label: "Projects", icon: Film, count: projects.length },
    { id: "inquiries", label: "Inquiries", icon: Inbox, count: unreadCount },
    { id: "pricing", label: "Rates & FAQs", icon: Tag },
    { id: "newsletter", label: "Newsletter", icon: Mail, count: subscribers.length },
    { id: "settings", label: "Site settings", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* 240px Sidebar following unslop app proportions */}
      <aside className="hidden w-[248px] shrink-0 flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-deep)] p-4 md:flex">
        <div className="flex items-center justify-between px-2 py-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-card)] font-mono text-[12px] text-[var(--accent-soft)]">
              NA
            </span>
            <span className="text-[14px] font-medium">Studio Admin</span>
          </div>
        </div>

        <nav className="mt-6 flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex h-9 w-full items-center justify-between rounded-[8px] px-2.5 text-[14px] transition-colors cursor-pointer",
                  active
                    ? "bg-[var(--bg-raised)] font-medium text-[var(--text-primary)] border border-[var(--border-hairline)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-[var(--accent-soft)]" : "text-[var(--text-muted)]"
                    )}
                    strokeWidth={1.5}
                  />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === "number" ? (
                  <span className="font-mono text-[12px] tabular-nums text-[var(--text-muted)]">
                    {item.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
          <Link
            href="/"
            target="_blank"
            className="flex h-9 items-center justify-between rounded-[8px] px-2.5 text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
          >
            <span>View live site</span>
            <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.5} />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex h-9 w-full items-center gap-2.5 rounded-[8px] px-2.5 text-[13px] text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Fluid Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar (60px) */}
        <header className="flex h-[60px] items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-page)] px-6">
          <div className="flex items-center gap-3">
            <h1 className="text-[16px] font-medium capitalize text-[var(--text-primary)]">
              {NAV_ITEMS.find((i) => i.id === tab)?.label}
            </h1>
            {mode === "preview" ? (
              <span className="rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-raised)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent-soft)]">
                Preview mode
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--live-green)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--live-green)]" />
                Supabase live
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-[13px] text-[var(--text-muted)]">
            <span className="hidden sm:inline">{adminEmail}</span>
            <Link
              href="/"
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] md:hidden"
            >
              View site
            </Link>
          </div>
        </header>

        {/* Mobile tab strip */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-[var(--border-hairline)] bg-[var(--bg-deep)] px-4 py-2 md:hidden">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "shrink-0 rounded-[6px] px-3 py-1.5 text-[13px]",
                tab === item.id
                  ? "bg-[var(--bg-raised)] font-medium text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)]"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {notice ? (
          <div className="border-b border-[var(--border-hairline)] bg-[var(--accent-tint)] px-6 py-2.5 text-[13px] text-[var(--text-primary)]">
            {notice}
          </div>
        ) : null}

        <main className="mx-auto w-full max-w-[1360px] flex-1 p-6">
          {/* ---------------- OVERVIEW TAB ---------------- */}
          {tab === "overview" ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
                  <p className="text-[13px] text-[var(--text-muted)]">
                    Published works
                  </p>
                  <p className="mt-2 font-mono text-[28px] font-medium leading-none tabular-nums">
                    {publishedCount}
                  </p>
                  <p className="mt-2 text-[12px] text-[var(--text-secondary)]">
                    of {projects.length} total items
                  </p>
                </div>
                <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
                  <p className="text-[13px] text-[var(--text-muted)]">
                    Unread inquiries
                  </p>
                  <p className="mt-2 font-mono text-[28px] font-medium leading-none tabular-nums text-[var(--accent-soft)]">
                    {unreadCount}
                  </p>
                  <p className="mt-2 text-[12px] text-[var(--text-secondary)]">
                    {inquiries.length} total briefs received
                  </p>
                </div>
                <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
                  <p className="text-[13px] text-[var(--text-muted)]">
                    Newsletter subscribers
                  </p>
                  <p className="mt-2 font-mono text-[28px] font-medium leading-none tabular-nums">
                    {subscribers.length}
                  </p>
                  <p className="mt-2 text-[12px] text-[var(--text-secondary)]">
                    Ready for CSV export
                  </p>
                </div>
                <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
                  <p className="text-[13px] text-[var(--text-muted)]">
                    Availability status
                  </p>
                  <p className="mt-2 text-[18px] font-medium leading-snug text-[var(--live-green)]">
                    {settings.is_available ? "Open for work" : "Booked"}
                  </p>
                  <p className="mt-2 truncate text-[12px] text-[var(--text-secondary)]">
                    {settings.availability_text}
                  </p>
                </div>
              </div>

              {/* Recent Inquiries Table */}
              <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)]">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
                  <h2 className="text-[15px] font-medium">Recent inquiries</h2>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setTab("inquiries")}
                  >
                    Open inbox
                  </Button>
                </div>
                <div className="divide-y divide-[var(--border-hairline)]">
                  {inquiries.length === 0 ? (
                    <p className="p-5 text-[14px] text-[var(--text-muted)]">
                      No inquiries yet. Briefs submitted from your site appear here.
                    </p>
                  ) : (
                    inquiries.slice(0, 5).map((inq) => (
                      <div
                        key={inq.id}
                        className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-[14px] font-medium text-[var(--text-primary)]">
                            {inq.name}{" "}
                            <span className="font-normal text-[var(--text-muted)]">
                              · {inq.email}
                            </span>
                          </p>
                          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                            {inq.project_type}
                            {inq.budget_range ? ` · ${inq.budget_range}` : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-[12px]">
                          <span
                            className={
                              inq.status === "new"
                                ? "text-[var(--accent-soft)]"
                                : "text-[var(--text-muted)]"
                            }
                          >
                            {inq.status}
                          </span>
                          <span className="text-[var(--text-muted)]">
                            {formatDateShort(inq.created_at)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {/* ---------------- PROJECTS TAB ---------------- */}
          {tab === "projects" ? (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Project Form */}
              <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 lg:col-span-5">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <h2 className="text-[15px] font-medium">
                    {editingProjectId ? "Edit project" : "Add new project"}
                  </h2>
                  {editingProjectId ? (
                    <button
                      type="button"
                      onClick={resetProjectForm}
                      className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Cancel edit
                    </button>
                  ) : null}
                </div>

                <form onSubmit={saveProject} className="mt-4 space-y-3.5">
                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                      Project title
                    </label>
                    <Input
                      required
                      value={projectForm.title}
                      onChange={(e) =>
                        setProjectForm((p) => ({ ...p, title: e.target.value }))
                      }
                      placeholder="e.g. Skin'O Hydrating Serum OVC"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                        Client / Brand
                      </label>
                      <Input
                        required
                        value={projectForm.client}
                        onChange={(e) =>
                          setProjectForm((p) => ({
                            ...p,
                            client: e.target.value,
                          }))
                        }
                        placeholder="TRUFAIRS"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                        Category
                      </label>
                      <select
                        value={projectForm.category}
                        onChange={(e) =>
                          setProjectForm((p) => ({
                            ...p,
                            category: e.target.value as ProjectCategory,
                          }))
                        }
                        className="flex h-10 w-full rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-3 text-[13px] text-[var(--text-primary)]"
                      >
                        <option value="video-ovc">Video: Product OVC</option>
                        <option value="video-fashion">
                          Video: Jewellery, Jeans &amp; Clothing
                        </option>
                        <option value="video-3d">
                          Video: 3D &amp; Animated
                        </option>
                        <option value="video-agency">
                          Video: US Agency Series
                        </option>
                        <option value="ad-creatives">
                          Image: Ad Creatives (TRUFAIRS / DTC)
                        </option>
                        <option value="cloudz">
                          Image: Cloudz Fashion &amp; Apparel
                        </option>
                        <option value="website-images">
                          Image: Website &amp; PDP Staging
                        </option>
                        <option value="blog-images">
                          Image: Blog &amp; Editorial
                        </option>
                        <option value="model-character">
                          Image: Model &amp; Character Lock
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                        Media type
                      </label>
                      <select
                        value={projectForm.media_type}
                        onChange={(e) =>
                          setProjectForm((p) => ({
                            ...p,
                            media_type: e.target.value as MediaType,
                          }))
                        }
                        className="flex h-10 w-full rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-2.5 text-[13px] text-[var(--text-primary)]"
                      >
                        <option value="video">MP4 Video</option>
                        <option value="embed">Drive / YT Embed</option>
                        <option value="image">Image</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                        Aspect
                      </label>
                      <select
                        value={projectForm.aspect_ratio}
                        onChange={(e) =>
                          setProjectForm((p) => ({
                            ...p,
                            aspect_ratio: e.target
                              .value as ProjectItem["aspect_ratio"],
                          }))
                        }
                        className="flex h-10 w-full rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-2.5 text-[13px] text-[var(--text-primary)]"
                      >
                        <option value="16:9">16:9</option>
                        <option value="9:16">9:16</option>
                        <option value="4:5">4:5</option>
                        <option value="1:1">1:1</option>
                        <option value="4:3">4:3</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                        Duration
                      </label>
                      <Input
                        value={projectForm.duration ?? ""}
                        onChange={(e) =>
                          setProjectForm((p) => ({
                            ...p,
                            duration: e.target.value,
                          }))
                        }
                        placeholder="0:30"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-[12px] text-[var(--text-secondary)]">
                        Media URL (MP4, Image, or Drive/YouTube link)
                      </label>
                      <label className="inline-flex items-center gap-1 text-[12px] text-[var(--accent-soft)] cursor-pointer hover:text-white">
                        <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>{uploading ? "Uploading..." : "Upload file"}</span>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*,video/mp4,video/webm"
                          onChange={(e) => handleFileUpload(e, "media_url")}
                        />
                      </label>
                    </div>
                    <Input
                      required
                      value={projectForm.media_url}
                      onChange={(e) =>
                        setProjectForm((p) => ({
                          ...p,
                          media_url: e.target.value,
                        }))
                      }
                      placeholder="/media/videos/... or https://drive.google.com/file/d/..."
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-[12px] text-[var(--text-secondary)]">
                        Thumbnail URL (optional)
                      </label>
                      <label className="inline-flex items-center gap-1 text-[12px] text-[var(--accent-soft)] cursor-pointer hover:text-white">
                        <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Upload thumb</span>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, "thumbnail_url")}
                        />
                      </label>
                    </div>
                    <Input
                      value={projectForm.thumbnail_url ?? ""}
                      onChange={(e) =>
                        setProjectForm((p) => ({
                          ...p,
                          thumbnail_url: e.target.value,
                        }))
                      }
                      placeholder="/media/images/..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                        Format label
                      </label>
                      <Input
                        required
                        value={projectForm.format_label}
                        onChange={(e) =>
                          setProjectForm((p) => ({
                            ...p,
                            format_label: e.target.value,
                          }))
                        }
                        placeholder="Product OVC"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                        Sort order
                      </label>
                      <Input
                        type="number"
                        value={projectForm.sort_order}
                        onChange={(e) =>
                          setProjectForm((p) => ({
                            ...p,
                            sort_order: Number(e.target.value) || 0,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                      Summary
                    </label>
                    <Textarea
                      required
                      value={projectForm.summary}
                      onChange={(e) =>
                        setProjectForm((p) => ({ ...p, summary: e.target.value }))
                      }
                      placeholder="Short production summary"
                      className="min-h-[80px]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                      Tools (comma separated)
                    </label>
                    <Input
                      value={toolsText}
                      onChange={(e) => setToolsText(e.target.value)}
                      placeholder="Seedance 2.5, Kling AI, Nano Banana, ElevenLabs"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                      External Drive link (optional)
                    </label>
                    <Input
                      value={projectForm.external_link ?? ""}
                      onChange={(e) =>
                        setProjectForm((p) => ({
                          ...p,
                          external_link: e.target.value,
                        }))
                      }
                      placeholder="https://drive.google.com/drive/folders/..."
                    />
                  </div>

                  <Button type="submit" variant="primary" className="w-full">
                    <Plus className="h-4 w-4" strokeWidth={1.5} />
                    <span>
                      {editingProjectId ? "Update project" : "Publish project"}
                    </span>
                  </Button>
                </form>
              </div>

              {/* Project List */}
              <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)] lg:col-span-7">
                <div className="border-b border-[var(--border-hairline)] px-5 py-4">
                  <h2 className="text-[15px] font-medium">
                    Portfolio library ({projects.length})
                  </h2>
                </div>
                <div className="divide-y divide-[var(--border-hairline)]">
                  {projects.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[12px] tabular-nums text-[var(--text-muted)]">
                            #{item.sort_order}
                          </span>
                          <p className="truncate text-[14px] font-medium text-[var(--text-primary)]">
                            {item.title}
                          </p>
                          {item.is_featured ? (
                            <span className="font-mono text-[11px] text-[var(--accent-soft)]">
                              Featured
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                          {item.client} · {formatCategoryLabel(item.category)} ·{" "}
                          {item.media_type}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Set as featured film"
                          onClick={() => toggleProjectField(item, "is_featured")}
                        >
                          <Star
                            className={cn(
                              "h-4 w-4",
                              item.is_featured
                                ? "fill-[var(--accent-soft)] text-[var(--accent-soft)]"
                                : "text-[var(--text-muted)]"
                            )}
                            strokeWidth={1.5}
                          />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title={item.is_published ? "Hide project" : "Publish project"}
                          onClick={() => toggleProjectField(item, "is_published")}
                        >
                          {item.is_published ? (
                            <Eye className="h-4 w-4 text-[var(--live-green)]" strokeWidth={1.5} />
                          ) : (
                            <EyeOff className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => startEditProject(item)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="icon"
                          variant="destructive"
                          title="Delete project"
                          onClick={() => deleteProject(item.id)}
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* ---------------- INQUIRIES TAB ---------------- */}
          {tab === "inquiries" ? (
            <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)]">
              <div className="border-b border-[var(--border-hairline)] px-5 py-4">
                <h2 className="text-[15px] font-medium">
                  Client &amp; recruiter briefs ({inquiries.length})
                </h2>
              </div>
              <div className="divide-y divide-[var(--border-hairline)]">
                {inquiries.length === 0 ? (
                  <p className="p-6 text-[14px] text-[var(--text-muted)]">
                    No inquiries yet.
                  </p>
                ) : (
                  inquiries.map((inq) => (
                    <div key={inq.id} className="space-y-3 p-5">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-[15px] font-medium text-[var(--text-primary)]">
                            {inq.name}{" "}
                            <span className="font-normal text-[var(--text-secondary)]">
                              ({inq.email})
                            </span>
                          </p>
                          <p className="mt-0.5 font-mono text-[12px] text-[var(--text-muted)]">
                            {inq.sender_type} · {inq.project_type}
                            {inq.budget_range ? ` · ${inq.budget_range}` : ""} ·{" "}
                            {formatDateShort(inq.created_at)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={inq.status}
                            onChange={(e) =>
                              updateInquiryStatus(
                                inq.id,
                                e.target.value as InquiryItem["status"]
                              )
                            }
                            className="h-8 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-2.5 text-[12px] text-[var(--text-primary)]"
                          >
                            <option value="new">New</option>
                            <option value="replied">Replied</option>
                            <option value="archived">Archived</option>
                          </select>
                          <Button asChild size="sm" variant="secondary">
                            <a href={`mailto:${inq.email}?subject=Re: ${encodeURIComponent(inq.project_type)}`}>
                              Reply
                            </a>
                          </Button>
                          <Button
                            size="icon"
                            variant="destructive"
                            onClick={() => deleteInquiry(inq.id)}
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                          </Button>
                        </div>
                      </div>
                      <p className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-deep)] p-3.5 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                        {inq.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}

          {/* ---------------- PRICING & FAQS TAB ---------------- */}
          {tab === "pricing" ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
                <h2 className="border-b border-[var(--border-hairline)] pb-3 text-[15px] font-medium">
                  Package rates (USD)
                </h2>
                <div className="mt-4 divide-y divide-[var(--border-hairline)]">
                  {pricing.map((tier) => (
                    <div
                      key={tier.id}
                      className="flex items-center justify-between gap-4 py-3.5"
                    >
                      <div>
                        <p className="text-[14px] font-medium text-[var(--text-primary)]">
                          {tier.group_name} · {tier.tier_name}
                        </p>
                        <p className="text-[12px] text-[var(--text-muted)]">
                          {tier.delivery_days} · {tier.revisions}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[13px] text-[var(--text-muted)]">
                          $
                        </span>
                        <Input
                          type="number"
                          className="h-8 w-20 font-mono text-right tabular-nums"
                          defaultValue={tier.price_usd}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (!Number.isNaN(val) && val !== tier.price_usd) {
                              updatePricingPrice(tier, val);
                            }
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
                <h2 className="border-b border-[var(--border-hairline)] pb-3 text-[15px] font-medium">
                  FAQs ({faqs.length})
                </h2>

                <form onSubmit={addFaq} className="mt-4 space-y-3">
                  <Input
                    required
                    value={newFaqQ}
                    onChange={(e) => setNewFaqQ(e.target.value)}
                    placeholder="New FAQ question"
                  />
                  <Textarea
                    required
                    value={newFaqA}
                    onChange={(e) => setNewFaqA(e.target.value)}
                    placeholder="Clear answer"
                    className="min-h-[76px]"
                  />
                  <Button type="submit" size="sm" variant="primary">
                    <Plus className="h-4 w-4" strokeWidth={1.5} />
                    <span>Add FAQ</span>
                  </Button>
                </form>

                <div className="mt-5 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                  {faqs.map((faq) => (
                    <div
                      key={faq.id}
                      className="flex items-start justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="text-[14px] font-medium text-[var(--text-primary)]">
                          {faq.question}
                        </p>
                        <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                          {faq.answer}
                        </p>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteFaq(faq.id)}
                      >
                        <Trash2 className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* ---------------- NEWSLETTER TAB ---------------- */}
          {tab === "newsletter" ? (
            <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)]">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
                <h2 className="text-[15px] font-medium">
                  Newsletter subscribers ({subscribers.length})
                </h2>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={exportSubscribersCsv}
                  disabled={subscribers.length === 0}
                >
                  <Download className="h-4 w-4" strokeWidth={1.5} />
                  <span>Export CSV</span>
                </Button>
              </div>
              <div className="divide-y divide-[var(--border-hairline)]">
                {subscribers.length === 0 ? (
                  <p className="p-6 text-[14px] text-[var(--text-muted)]">
                    No subscribers yet.
                  </p>
                ) : (
                  subscribers.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between px-5 py-3.5 text-[14px]"
                    >
                      <span className="font-mono text-[13px] text-[var(--text-primary)]">
                        {sub.email}
                      </span>
                      <span className="font-mono text-[12px] text-[var(--text-muted)]">
                        {formatDateShort(sub.created_at)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}

          {/* ---------------- SITE SETTINGS TAB ---------------- */}
          {tab === "settings" ? (
            <form
              onSubmit={saveSettings}
              className="max-w-[780px] space-y-5 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6"
            >
              <div className="border-b border-[var(--border-hairline)] pb-3">
                <h2 className="text-[16px] font-medium">
                  Live site settings &amp; links
                </h2>
                <p className="mt-0.5 text-[13px] text-[var(--text-muted)]">
                  Edit your headline, availability badge, Calendly URL, Resume
                  links, or Mailchimp signup URL without touching code.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                    Creator Portrait Image URL
                  </label>
                  <Input
                    value={settings.portrait_url}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        portrait_url: e.target.value,
                      }))
                    }
                    placeholder="/media/images/nasrin-portrait.jpg"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                    Availability banner text
                  </label>
                  <Input
                    value={settings.availability_text}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        availability_text: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                    Location &amp; timezone
                  </label>
                  <Input
                    value={settings.location_label}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        location_label: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                  Hero headline
                </label>
                <Input
                  value={settings.hero_headline}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, hero_headline: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                  Hero subheadline
                </label>
                <Textarea
                  value={settings.hero_subheadline}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      hero_subheadline: e.target.value,
                    }))
                  }
                  className="min-h-[80px]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                    Calendly URL
                  </label>
                  <Input
                    value={settings.calendly_url}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        calendly_url: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                    Optional Mailchimp URL (blank = Supabase DB)
                  </label>
                  <Input
                    value={settings.mailchimp_url}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        mailchimp_url: e.target.value,
                      }))
                    }
                    placeholder="Leave blank to use built-in Supabase newsletter"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                    Email
                  </label>
                  <Input
                    value={settings.email}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, email: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                    WhatsApp
                  </label>
                  <Input
                    value={settings.whatsapp}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, whatsapp: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                    Master Drive Portfolio URL
                  </label>
                  <Input
                    value={settings.master_drive_url}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        master_drive_url: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                    AI Content Creator Resume PDF URL
                  </label>
                  <Input
                    value={settings.resume_content_url}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        resume_content_url: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] text-[var(--text-secondary)]">
                    GenAI Animator Resume PDF URL
                  </label>
                  <Input
                    value={settings.resume_animator_url}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        resume_animator_url: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <Button type="submit" variant="primary">
                <Save className="h-4 w-4" strokeWidth={1.5} />
                <span>Save settings</span>
              </Button>
            </form>
          ) : null}
        </main>
      </div>
    </div>
  );
}
