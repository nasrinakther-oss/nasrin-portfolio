export type MediaType = "video" | "embed" | "image";

export type VideoCategory =
  | "video-ovc"
  | "video-fashion"
  | "video-3d"
  | "video-agency";

export type ImageCategory =
  | "ad-creatives"
  | "cloudz"
  | "website-images"
  | "blog-images"
  | "model-character";

export type ProjectCategory = VideoCategory | ImageCategory;

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  client: string;
  category: ProjectCategory;
  media_type: MediaType;
  media_url: string;
  thumbnail_url: string | null;
  aspect_ratio: "16:9" | "9:16" | "4:5" | "1:1" | "4:3";
  duration: string | null;
  format_label: string;
  summary: string;
  deliverables: string;
  tools: string[];
  external_link: string | null;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at?: string;
}

export interface PricingTier {
  id: string;
  group_name: "AI Video Ads" | "AI Image Sets";
  tier_name: string;
  price_usd: number;
  delivery_days: string;
  deliverable_summary: string;
  revisions: string;
  is_popular: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  is_published: boolean;
  sort_order: number;
}

export interface SiteSettings {
  id: string;
  brand_name: string;
  role_title: string;
  portrait_url: string;
  availability_text: string;
  is_available: boolean;
  hero_headline: string;
  hero_subheadline: string;
  location_label: string;
  email: string;
  whatsapp: string;
  calendly_url: string;
  master_drive_url: string;
  resume_content_url: string;
  resume_animator_url: string;
  linkedin_url: string;
  instagram_url: string;
  youtube_url: string;
  fiverr_url: string;
  mailchimp_url: string;
}

export interface InquiryItem {
  id: string;
  name: string;
  email: string;
  sender_type: "brand-client" | "hiring-manager" | "agency";
  project_type: string;
  budget_range: string | null;
  message: string;
  status: "new" | "replied" | "archived";
  admin_notes: string | null;
  created_at: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  source: string;
  created_at: string;
}
