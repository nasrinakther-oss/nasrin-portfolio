import {
  DEFAULT_SITE_SETTINGS,
  SEED_FAQS,
  SEED_PRICING,
  SEED_PROJECTS,
} from "@/data/seed";
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type {
  FaqItem,
  PricingTier,
  ProjectItem,
  SiteSettings,
} from "@/types/portfolio";

export interface PublicPortfolioBundle {
  settings: SiteSettings;
  projects: ProjectItem[];
  pricing: PricingTier[];
  faqs: FaqItem[];
  source: "supabase" | "seed";
}

export async function getPublicPortfolioData(): Promise<PublicPortfolioBundle> {
  if (!isSupabaseConfigured()) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      projects: SEED_PROJECTS,
      pricing: SEED_PRICING,
      faqs: SEED_FAQS,
      source: "seed",
    };
  }

  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) {
      return {
        settings: DEFAULT_SITE_SETTINGS,
        projects: SEED_PROJECTS,
        pricing: SEED_PRICING,
        faqs: SEED_FAQS,
        source: "seed",
      };
    }

    const [settingsRes, projectsRes, faqsRes] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", "default").maybeSingle(),
      supabase
        .from("projects")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("faqs")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
    ]);

    const hasLiveProjects =
      !projectsRes.error &&
      Array.isArray(projectsRes.data) &&
      projectsRes.data.length > 0;

    return {
      settings:
        !settingsRes.error && settingsRes.data
          ? (settingsRes.data as SiteSettings)
          : DEFAULT_SITE_SETTINGS,
      projects: hasLiveProjects
        ? (projectsRes.data as ProjectItem[])
        : SEED_PROJECTS,
      pricing: SEED_PRICING,
      faqs:
        !faqsRes.error && faqsRes.data && faqsRes.data.length > 0
          ? (faqsRes.data as FaqItem[])
          : SEED_FAQS,
      source: hasLiveProjects ? "supabase" : "seed",
    };
  } catch {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      projects: SEED_PROJECTS,
      pricing: SEED_PRICING,
      faqs: SEED_FAQS,
      source: "seed",
    };
  }
}
