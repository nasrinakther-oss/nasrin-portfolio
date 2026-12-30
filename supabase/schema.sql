-- ============================================================================
-- Nasrin Akther Portfolio — 100% Free-Tier Supabase Schema + Admin Role + RLS
-- Run this entire file once inside: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. PROFILES TABLE (Admin Role Management)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'viewer' check (role in ('viewer', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Helper function so RLS policies cleanly verify Admin role without recursion
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- Automatically create a viewer profile whenever a new auth user signs up.
-- After you create your Admin account in Supabase Auth, promote yourself once with:
--   update public.profiles set role = 'admin' where email = 'nasrin.akther.2426@gmail.com';
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, coalesce(new.email, ''), 'viewer')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. SITE SETTINGS TABLE (Single-Row Dynamic Configuration)
create table if not exists public.site_settings (
  id text primary key default 'default',
  brand_name text not null,
  role_title text not null,
  portrait_url text not null default '/media/images/nasrin-portrait-nobg.png',
  availability_text text not null,
  is_available boolean not null default true,
  hero_headline text not null,
  hero_subheadline text not null,
  location_label text not null,
  email text not null,
  whatsapp text not null,
  calendly_url text not null,
  master_drive_url text not null,
  resume_content_url text not null,
  resume_animator_url text not null,
  linkedin_url text not null,
  instagram_url text not null,
  youtube_url text not null,
  fiverr_url text not null,
  mailchimp_url text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Only admins can modify site settings" on public.site_settings;
create policy "Only admins can modify site settings"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. PROJECTS TABLE (Portfolio Videos, Embeds & Images)
create table if not exists public.projects (
  id text primary key,
  slug text unique not null,
  title text not null,
  client text not null,
  category text not null check (category in ('video-ovc', 'video-fashion', 'video-3d', 'video-agency', 'ad-creatives', 'cloudz', 'website-images', 'blog-images', 'model-character')),
  media_type text not null check (media_type in ('video', 'embed', 'image')),
  media_url text not null,
  thumbnail_url text,
  aspect_ratio text not null default '16:9',
  duration text,
  format_label text not null,
  summary text not null,
  deliverables text not null,
  tools text[] not null default '{}',
  external_link text,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.projects enable row level security;

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  using (is_published = true or public.is_admin());

drop policy if exists "Only admins can manage projects" on public.projects;
create policy "Only admins can manage projects"
  on public.projects for all
  using (public.is_admin())
  with check (public.is_admin());

-- 4. PRICING TIERS TABLE
create table if not exists public.pricing_tiers (
  id text primary key,
  group_name text not null check (group_name in ('AI Video Ads', 'AI Image Sets')),
  tier_name text not null,
  price_usd int not null check (price_usd >= 0),
  delivery_days text not null,
  deliverable_summary text not null,
  revisions text not null,
  is_popular boolean not null default false,
  is_published boolean not null default true,
  sort_order int not null default 0
);

alter table public.pricing_tiers enable row level security;

drop policy if exists "Public can read published pricing" on public.pricing_tiers;
create policy "Public can read published pricing"
  on public.pricing_tiers for select
  using (is_published = true or public.is_admin());

drop policy if exists "Only admins can manage pricing" on public.pricing_tiers;
create policy "Only admins can manage pricing"
  on public.pricing_tiers for all
  using (public.is_admin())
  with check (public.is_admin());

-- 5. FAQS TABLE
create table if not exists public.faqs (
  id text primary key,
  question text not null,
  answer text not null,
  is_published boolean not null default true,
  sort_order int not null default 0
);

alter table public.faqs enable row level security;

drop policy if exists "Public can read published faqs" on public.faqs;
create policy "Public can read published faqs"
  on public.faqs for select
  using (is_published = true or public.is_admin());

drop policy if exists "Only admins can manage faqs" on public.faqs;
create policy "Only admins can manage faqs"
  on public.faqs for all
  using (public.is_admin())
  with check (public.is_admin());

-- 6. INQUIRIES TABLE (Public Insert Only -> Admin Read/Update/Delete)
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 180),
  sender_type text not null default 'brand-client' check (sender_type in ('brand-client', 'hiring-manager', 'agency')),
  project_type text not null,
  budget_range text,
  message text not null check (char_length(message) between 10 and 4000),
  status text not null default 'new' check (status in ('new', 'replied', 'archived')),
  admin_notes text,
  created_at timestamptz not null default now()
);

alter table public.inquiries enable row level security;

drop policy if exists "Anyone can submit an inquiry" on public.inquiries;
create policy "Anyone can submit an inquiry"
  on public.inquiries for insert
  with check (status = 'new' and admin_notes is null);

drop policy if exists "Only admins can read or manage inquiries" on public.inquiries;
create policy "Only admins can read or manage inquiries"
  on public.inquiries for select
  using (public.is_admin());

drop policy if exists "Only admins can update inquiries" on public.inquiries;
create policy "Only admins can update inquiries"
  on public.inquiries for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Only admins can delete inquiries" on public.inquiries;
create policy "Only admins can delete inquiries"
  on public.inquiries for delete
  using (public.is_admin());

-- 7. NEWSLETTER SUBSCRIBERS TABLE
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null check (char_length(email) between 5 and 180),
  source text not null default 'portfolio-footer',
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

drop policy if exists "Anyone can subscribe to newsletter" on public.newsletter_subscribers;
create policy "Anyone can subscribe to newsletter"
  on public.newsletter_subscribers for insert
  with check (true);

drop policy if exists "Only admins can view subscribers" on public.newsletter_subscribers;
create policy "Only admins can view subscribers"
  on public.newsletter_subscribers for select
  using (public.is_admin());

drop policy if exists "Only admins can delete subscribers" on public.newsletter_subscribers;
create policy "Only admins can delete subscribers"
  on public.newsletter_subscribers for delete
  using (public.is_admin());

-- 8. STORAGE BUCKET FOR ADMIN MEDIA UPLOADS (Free 1 GB Tier)
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can read portfolio media" on storage.objects;
create policy "Public can read portfolio media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

drop policy if exists "Only admins can upload portfolio media" on storage.objects;
create policy "Only admins can upload portfolio media"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Only admins can update portfolio media" on storage.objects;
create policy "Only admins can update portfolio media"
  on storage.objects for update
  using (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Only admins can delete portfolio media" on storage.objects;
create policy "Only admins can delete portfolio media"
  on storage.objects for delete
  using (bucket_id = 'portfolio-media' and public.is_admin());

-- 9. INITIAL SEED DATA (Safe Idempotent Upserts)
insert into public.site_settings (
  id, brand_name, role_title, portrait_url, availability_text, is_available,
  hero_headline, hero_subheadline, location_label, email, whatsapp,
  calendly_url, master_drive_url, resume_content_url, resume_animator_url,
  linkedin_url, instagram_url, youtube_url, fiverr_url, mailchimp_url
) values (
  'default',
  'Nasrin Akther',
  'AI Video & Ad Creative Producer',
  '/media/images/nasrin-portrait-nobg.png',
  'Available for remote DTC & agency roles',
  true,
  'AI product commercials & ad visuals—1:1 locked to your real product.',
  'Studio-grade product video ads, 3D brand films, high-converting static ads, PDP visuals, and fashion lookbooks for US, UK, and global DTC teams—delivered from brief to final cut in 2–6 days.',
  'Chattogram, Bangladesh · GMT+6 (US & UK overlap)',
  'nasrin.akther.2426@gmail.com',
  '+880 1306-764969',
  'https://calendly.com/nasrin-akther-2624/one-on-one-call',
  'https://drive.google.com/drive/folders/1loBB6VyXxh-hOHEhrJPKj6Gxir-kSN9L',
  'https://drive.google.com/file/d/11ckuV4_L_6qw0i523ZFHSn1nuTx5dmbN/view?usp=drivesdk',
  'https://drive.google.com/file/d/14W7XpEAOaBw6d_qwJ0Z2IGLrzmPIlhfc/view?usp=drivesdk',
  'https://www.linkedin.com/in/nasrinaktherofficial/',
  'https://www.instagram.com/nasrinaktherofficial',
  'https://www.youtube.com/@ScriptedByyAI',
  'https://www.fiverr.com/nasrin_akther87',
  'https://mailchi.mp/3c50c28b3214/website'
) on conflict (id) do nothing;

insert into public.projects (
  id, slug, title, client, category, media_type, media_url, thumbnail_url,
  aspect_ratio, duration, format_label, summary, deliverables, tools,
  external_link, is_featured, is_published, sort_order
) values
  ('vid-innsaei-body-oil', 'innsaei-pure-radiance-body-oil-ovc', 'Innsaei — Pure Radiance Body Oil OVC', 'Innsaei Skincare', 'video-ovc', 'video', '/media/videos/innsaei-body-oil-ovc.mp4', null, '16:9', '0:29', 'Product OVC', 'Complete 29-second problem-to-glow commercial story without a single stock frame: post-shower dryness, macro oil pour, application ritual, and saree reveal closing on the exact shelf bottle.', 'Concept, script, AI scenes, voiceover, music, final cut', array['Seedance 2.5','OmniFlash','Nano Banana','ElevenLabs','CapCut'], 'https://drive.google.com/drive/folders/1bMBJo41bQgGhZVRNapBAYJnt6GzEGarc', true, true, 1),
  ('vid-innsaei-sunscreen', 'innsaei-hyaluronic-sunscreen-ovc', 'Innsaei — Hyaluronic Sunscreen OVC', 'Innsaei Skincare', 'video-ovc', 'video', '/media/videos/innsaei-sunscreen-ovc.mp4', null, '16:9', '0:30', 'Product OVC', 'End-to-end 30-second commercial for Innsaei''s SPF 50+ PA+++ launch line—script, product-locked AI scenes, voiceover, and music produced as a single campaign.', 'Concept, script, AI scenes, ElevenLabs VO, music', array['Seedance 2.5','Kling AI','Nano Banana','ElevenLabs','CapCut'], 'https://drive.google.com/drive/folders/1bMBJo41bQgGhZVRNapBAYJnt6GzEGarc', false, true, 2),
  ('vid-food-tvc', 'nutrivitaa-peanut-butter-commercial', 'Nutrivitaa Peanut Butter — Commercial Scene', 'Food & Nutrition Commercial Showcase', 'video-ovc', 'video', '/media/videos/food-nutrition-tvc.mp4', null, '16:9', '0:06', 'Brand OVC Scene', 'Sunlit beach commercial scene preserving exact Nutrivitaa Chocolate Peanut Butter jar labeling alongside natural child talent interaction and spread physics.', 'Packaging lock, storyboard, AI video generation', array['Seedance 2.5','Kling AI','Nano Banana','CapCut'], 'https://drive.google.com/drive/folders/14zWBU742NJysBadgDeWn_mZ-8Anul3eV', false, true, 3),
  ('vid-jewellery-film', 'luxury-jewellery-commercial-film', 'Luxury Jewellery 01 — Macro Couture Film', 'Jewellery Brand Commercial', 'video-fashion', 'video', '/media/videos/luxury-jewellery-ad.mp4', '/media/posters/luxury-jewellery-ad.jpg', '4:5', '0:20', 'Luxury Jewellery Film', '20-second AI jewellery commercial featuring ornate gold macro detail, warm editorial key lighting, rhythmic pacing, and synchronized sound design.', 'Concept, jewellery geometry lock, AI cinematography, music & edit', array['Seedance 2.5','OmniFlash','Nano Banana','CapCut'], 'https://drive.google.com/drive/folders/1bMBJo41bQgGhZVRNapBAYJnt6GzEGarc', false, true, 4),
  ('vid-jewellery-film-2', 'luxury-jewellery-editorial-ad-02', 'Luxury Jewellery 02 — Diamond & Gold Editorial', 'Jewellery Brand Commercial', 'video-fashion', 'video', '/media/videos/luxury-jewellery-ad-2.mp4', '/media/posters/luxury-jewellery-ad-2.jpg', '4:5', '0:30', 'Luxury Jewellery Film', '30-second luxury jewellery campaign film pairing fine gemstone light play, graceful modest styling, and polished musical pacing.', 'Macro craftsmanship lock, AI video scenes, music & final edit', array['Seedance 2.5','OmniFlash','Nano Banana','CapCut'], 'https://drive.google.com/drive/folders/1bMBJo41bQgGhZVRNapBAYJnt6GzEGarc', false, true, 5),
  ('vid-denim-commercial', 'denim-wear-commercial-ad', 'Denim & Jeans Wear — Full-Model Campaign', 'Denim Apparel Commercial', 'video-fashion', 'video', '/media/videos/clothing-denim-ad.mp4', '/media/posters/clothing-denim-ad.jpg', '4:5', '0:16', 'Denim Commercial', 'Full-model denim commercial preserving exact jeans silhouette, wash texture, and consistent character identity with upbeat rhythm cuts.', 'Garment fidelity lock, AI video scenes, music & final cut', array['Seedance 2.5','OmniFlash','CapCut'], 'https://drive.google.com/drive/folders/1bMBJo41bQgGhZVRNapBAYJnt6GzEGarc', false, true, 6),
  ('vid-clothing-promo', 'clothing-fashion-promo-reel', 'Apparel Lookbook — Paid Social Motion Reel', 'Fashion Commercial Showcase', 'video-fashion', 'video', '/media/videos/clothing-ads-promo.mp4', '/media/posters/clothing-ads-promo.jpg', '9:16', '0:15', 'Paid Social Reel', '15-second vertical clothing ad reel showcasing fabric drape, model continuity, music sync, and commercial transitions for paid social.', 'Concept, model lock, AI motion scenes, rhythm & audio edit', array['Seedance 2.5','Kling AI','Nano Banana','CapCut'], 'https://drive.google.com/drive/folders/1bMBJo41bQgGhZVRNapBAYJnt6GzEGarc', false, true, 7),
  ('vid-clothing-fashion-cut', 'clothing-editorial-commercial-cut', 'Seasonal Collection — Multi-Look Fashion Spot', 'Apparel Campaign Video', 'video-fashion', 'video', '/media/videos/clothing-fashion-ad.mp4', '/media/posters/clothing-fashion-ad.jpg', '9:16', '0:15', 'Fashion Campaign', '15-second multi-outfit fashion campaign video highlighting garment styling, confident walk cycles, studio lighting, and synced soundtrack.', 'Multi-look garment lock, motion generation, final music cut', array['Seedance 2.5','OmniFlash','Nano Banana','CapCut'], 'https://drive.google.com/drive/folders/1bMBJo41bQgGhZVRNapBAYJnt6GzEGarc', false, true, 8),
  ('vid-showreel-cut', 'ai-video-ads-full-showreel', '2026 Director''s Showreel — AI Commercials & Films', 'Master Commercial Showreel', 'video-fashion', 'video', '/media/videos/ai-video-showreel.mp4', '/media/posters/ai-video-showreel.jpg', '16:9', '0:48', 'Master Showreel', '48-second director''s reel combining product commercials, luxury jewellery cinematography, denim & apparel spots, and 3D animated brand films.', 'End-to-end AI video direction & montage edit', array['Seedance 2.5','Kling AI','OmniFlash','ElevenLabs','CapCut'], 'https://drive.google.com/drive/folders/1d0jDMgXnauj0SY5sDvB3jJnoRgL9rX5V', true, true, 9),
  ('vid-frozen-trailer', 'frozen-cinematic-ai-film-trailer', 'Frozen — 60s Cinematic AI Film Trailer', 'AI Film & Trailer Direction', 'video-3d', 'video', '/media/videos/frozen-film-trailer.mp4', null, '16:9', '1:00', '60s Film Trailer', 'Full 60-second cinematic AI film trailer combining sweeping winter atmosphere, dramatic pacing, sound design, and cohesive visual storytelling from opening tease to title hit.', 'Trailer storyboard, AI cinematography, SFX, dramatic score & edit', array['Seedance 2.5','Kling AI','Nano Banana','ElevenLabs','CapCut'], 'https://drive.google.com/drive/folders/1d0jDMgXnauj0SY5sDvB3jJnoRgL9rX5V', false, true, 10),
  ('vid-tiny-robot', 'the-tiny-robot-who-learned-to-feel', 'The Tiny Robot Who Learned to Feel — 3D Animated Short', 'Self-Directed 3D Storytelling', 'video-3d', 'video', '/media/videos/tiny-robot-3d-short.mp4', null, '4:5', '1:23', '3D Animated Short', 'Heartfelt 83-second 3D animated short following a tiny character-locked robot discovering emotion—complete with expressive animation, narration, and custom musical score.', 'Story, 3D robot character lock, animation, VO, score & edit', array['Nano Banana','Seedance 2.5','ElevenLabs','Suno AI','CapCut'], 'https://drive.google.com/drive/folders/1paMatser5JgDDk8GPoyOZzPOsa3xHit3', false, true, 11),
  ('vid-sunny-spark', 'sunny-spark-kids-musical-rhyme', 'Sunny Spark''s Toy Shop Adventure — Kids Musical Rhyme', 'Kids 3D Animation & Rhymes', 'video-3d', 'video', '/media/videos/sunny-spark-kids-rhyme.mp4', null, '16:9', '1:01', 'Kids 3D Rhyme', 'Colorful 61-second 3D animated children''s musical rhyme featuring cheerful character continuity, playful toy-shop worlds, and original rhythmic songwriting.', 'Kids concept, character lock, 3D animation, custom rhyme & edit', array['Nano Banana','Seedance 2.5','Suno AI','CapCut'], 'https://drive.google.com/drive/folders/1paMatser5JgDDk8GPoyOZzPOsa3xHit3', false, true, 12),
  ('vid-fooh-bakery', 'fooh-bakery-3d-commercial', 'FOOH Bakery 3D Brand Commercial', 'E-Commerce & Brand OVC Showcase', 'video-3d', 'video', '/media/videos/fooh-bakery-3d.mp4', null, '9:16', '0:10', 'FOOH 3D Activation', 'Scroll-stopping Fake Out Of Home (FOOH) 3D bakery launch featuring oversized pastries orbiting a glass tower at golden hour for vertical social feeds.', 'Visual concept, 3D AI motion generation, sound design', array['Seedance 2.5','OmniFlash','Suno AI','CapCut'], 'https://drive.google.com/drive/folders/1WpcWpIoknlV9orEQehC84Z5XuUBPGBhc', false, true, 13),
  ('vid-animated-ovc', 'animated-product-ovc-commercial', 'Stylized Product Commercial — 3D Animated Spot', 'Stylized Animated Brand Ad', 'video-3d', 'video', '/media/videos/animated-product-ovc.mp4', null, '16:9', '0:32', 'Animated Commercial', 'Fully animated 32-second product commercial covering storyboard, character styling, voiceover, and cohesive edit as one turnkey deliverable.', 'Storyboard, character scenes, VO, music, assembly', array['Seedance 2.5','Nano Banana','ElevenLabs','CapCut'], 'https://drive.google.com/drive/folders/1paMatser5JgDDk8GPoyOZzPOsa3xHit3', false, true, 14),
  ('vid-livina-full', 'livina-18-wp-full-3d-commercial', 'Livina 18 WP — Full 3D Animated Commercial', 'Auto Crop Care Limited (via Branta Tech)', 'video-3d', 'video', '/media/videos/livina-full-3d-commercial.mp4', null, '9:16', '0:42', 'Full 3D Commercial', 'Complete 42-second Bangla 3D animated commercial for Auto Crop Care Limited''s Livina 18 WP—following terrified rice seedlings, a hover-drone agri-hero reveal with locked product packshot, laser-shield weed clearance, and the Hello Auto brand end card.', 'Character lock, 3D scenes, Bangla VO, SFX, brand end card', array['Seedance 2.5','Kling AI','Nano Banana','ElevenLabs','CapCut'], 'https://drive.google.com/drive/folders/1paMatser5JgDDk8GPoyOZzPOsa3xHit3', false, true, 15),
  ('vid-milos-rainbow', 'milos-rainbow-colors-3d-film', 'Milo''s Rainbow Colors — 3D Animated Short', 'Self-Directed 3D Animation Portfolio', 'video-3d', 'video', '/media/videos/milos-rainbow-colors.mp4', null, '16:9', '1:40', '3D Animated Musical', 'Complete 3D animated children''s musical short maintaining a locked protagonist, expressive facial animation, and custom music track from opening frame to finale.', 'Story, 3D character lock, animation, song, timeline assembly', array['Nano Banana','Seedance 2.5','Suno AI','CapCut'], 'https://drive.google.com/drive/folders/1paMatser5JgDDk8GPoyOZzPOsa3xHit3', false, true, 16),
  ('vid-giraffe-builders', 'conquest-homes-builders-giraffe-marketing', 'Conquest Homes Builders — Ginger Doodle Dog Spot', 'Giraffe Marketing LLC (US Agency)', 'video-agency', 'video', '/media/videos/giraffe-builders-conquest-homes.mp4', null, '9:16', '0:56', 'Home Builder Commercial', '56-second home-builder commercial produced for Giraffe Marketing LLC client Conquest Homes—pairing a consistent photorealistic talking Ginger Doodle Dog across real home interiors with kinetic captions, drone exterior cuts, and brand end card.', 'AI character continuity, lip-sync VO, kinetic captions, edit', array['Grok','Nano Banana','ElevenLabs','CapCut'], 'https://drive.google.com/drive/folders/1tS_3OkE10agI2agT98c937yMkjgMnrDw', false, true, 17),
  ('vid-giraffe-direct', 'giraffe-marketing-animated-spotlight', 'Giraffe Marketing LLC — Animated Series Spotlight', 'Giraffe Marketing LLC (US Agency)', 'video-agency', 'video', '/media/videos/giraffe-agency-spot.mp4', null, '4:5', '1:08', 'Animated Agency Series', 'Character-led marketing animation from the 6-video US agency series—scripted, generated, voiced in ElevenLabs, and edited as a complete deliverable.', 'Script to edit, character continuity, VO & music', array['Grok','Nano Banana','ElevenLabs','CapCut'], 'https://drive.google.com/drive/folders/1tS_3OkE10agI2agT98c937yMkjgMnrDw', false, true, 18),
  ('vid-agency-easy-button', 'agency-hit-the-easy-button', 'Hit the Easy Button — 92s Flagship Spot', 'Giraffe Marketing LLC (US Agency)', 'video-agency', 'embed', 'https://drive.google.com/file/d/1iv7aaYVGB7XHxyyv0y2zQm2mW7B6qZbL/preview', '/media/posters/giraffe-easy-button.jpg', '16:9', '1:32', 'Agency Series · 6 Spots', 'Flagship 92-second animated marketing spot from a 6-episode US agency campaign. Character-locked cast, dialogue voiceover, and tight hook pacing that drew strong organic engagement.', 'Script to finished cut, character locking, VO, music', array['Grok','Nano Banana','ElevenLabs','Suno AI','CapCut'], 'https://drive.google.com/drive/folders/1tS_3OkE10agI2agT98c937yMkjgMnrDw', false, true, 19),
  ('vid-agency-email-superpower', 'agency-email-superpower', 'Email Superpower — US Agency Ad Spot', 'Giraffe Marketing LLC (US Agency)', 'video-agency', 'embed', 'https://drive.google.com/file/d/1d7htgf-y78BPoVhbZEVAWFCwNTuaTl2u/preview', '/media/posters/giraffe-email-superpower.jpg', '16:9', '1:05', 'Agency Marketing Ad', 'Second spotlight episode from the 6-video Giraffe Marketing LLC animated campaign with locked character styling and natural ElevenLabs narration.', 'Script breakdown, AI visuals, VO, full assembly', array['Grok','Nano Banana','ElevenLabs','CapCut'], 'https://drive.google.com/drive/folders/1tS_3OkE10agI2agT98c937yMkjgMnrDw', false, true, 20),
  ('img-tf-ad-plant-stand', 'trufairs-plant-stand-ad-creative', 'Plant Stand with Grow Lights — Variant Lineup Ad', 'TRUFAIRS Ad Creatives', 'ad-creatives', 'image', '/media/images/tf-ad-plant-stand.jpg', '/media/images/tf-ad-plant-stand.jpg', '16:9', null, 'TRUFAIRS Ad Creative', '4-Tier, 5-Tier, 7-Tier, and 9-Tier product lineup comparison creative built with exact metal frame geometry, warm grow-light glow, and clean variant callouts.', 'Multi-variant product lock, lighting harmony, ad typography', array['Nano Banana','GPT Image','Adobe Firefly'], 'https://drive.google.com/drive/folders/15ipcQpVfAVIIqT0kknZC9w1anx2OUGrc', false, true, 21),
  ('img-tf-ad-creeper', 'trufairs-mechanic-creeper-ad', '2-in-1 Mechanic Creeper Seat — Garage Lifestyle Ad', 'TRUFAIRS Ad Creatives', 'ad-creatives', 'image', '/media/images/tf-ad-creeper-garage.jpg', '/media/images/tf-ad-creeper-garage.jpg', '1:1', null, 'TRUFAIRS Lifestyle Ad', 'Photorealistic lived-in garage scene featuring exact creeper seat chassis, caster proportions, and natural daylight realism for holiday and evergreen paid ads.', '1:1 hardware accuracy, realistic character & workshop staging', array['Nano Banana','GPT Image','Ideogram'], 'https://drive.google.com/drive/folders/15ipcQpVfAVIIqT0kknZC9w1anx2OUGrc', false, true, 22),
  ('img-tf-ad-garland', 'trufairs-christmas-garland-campaign', '9 ft Pre-Lit Christmas Garland — Holiday Campaign Ad', 'TRUFAIRS Ad Creatives', 'ad-creatives', 'image', '/media/images/tf-ad-christmas-garland.jpg', '/media/images/tf-ad-christmas-garland.jpg', '4:5', null, 'Seasonal Ad Creative', 'Warm architectural holiday campaign ad maintaining exact foliage density, warm-white LED distribution, and lived-in American home styling.', 'Seasonal campaign creative, character styling, ad copy layout', array['Nano Banana','GPT Image','Adobe Firefly'], 'https://drive.google.com/drive/folders/15ipcQpVfAVIIqT0kknZC9w1anx2OUGrc', false, true, 23),
  ('img-tf-ad-bed', 'trufairs-storage-bed-frame-ad', 'Lift-Up Storage Bed Frame — Bedroom Ad Creative', 'TRUFAIRS Ad Creatives', 'ad-creatives', 'image', '/media/images/tf-ad-storage-bed.jpg', '/media/images/tf-ad-storage-bed.jpg', '4:5', null, 'Furniture Ad Creative', 'Clean bedroom conversion ad highlighting hydraulic under-bed storage capacity and exact upholstered headboard texture.', 'Product fidelity lock, editorial bedroom staging', array['Nano Banana','GPT Image'], 'https://drive.google.com/drive/folders/15ipcQpVfAVIIqT0kknZC9w1anx2OUGrc', false, true, 24),
  ('img-tf-ad-patio', 'trufairs-wicker-patio-set-ad', '4-Piece Wicker Patio Furniture Set — Outdoor Ad', 'TRUFAIRS Ad Creatives', 'ad-creatives', 'image', '/media/images/tf-ad-patio-set.jpg', '/media/images/tf-ad-patio-set.jpg', '1:1', null, 'Outdoor Ad Creative', 'Golden-hour backyard patio staging preserving exact rattan weave, cushion piping, and tempered-glass coffee table geometry.', 'Outdoor lighting realism, full 4-piece spatial lock', array['Nano Banana','GPT Image','Leonardo AI'], 'https://drive.google.com/drive/folders/15ipcQpVfAVIIqT0kknZC9w1anx2OUGrc', false, true, 25),
  ('img-skino-ad', 'skino-hydrating-lotion-splash-ad', 'Skin''O Hydrating Body Lotion — Splash Static Ad', 'Skin''O (DTC Skincare)', 'ad-creatives', 'image', '/media/images/skino-lotion-splash.jpg', '/media/images/skino-lotion-splash.jpg', '4:5', null, 'DTC Skincare Static Ad', 'Label-locked skincare static ad built with studio water-splash physics and high-readability retail ad typography.', 'Packaging lock, studio splash scene, social ad crop', array['Nano Banana','GPT Image','Adobe Firefly'], 'https://drive.google.com/drive/folders/1h6rH1P9PgfONnSWbMWGs9i1QQUZw9QvG', false, true, 26),
  ('img-skin1004-ad', 'skin1004-centella-sun-serum-ad', 'SKIN1004 Madagascar Centella Sun Serum Ad', 'Skincare Static Ad Showcase', 'ad-creatives', 'image', '/media/images/skin1004-sun-serum.jpg', '/media/images/skin1004-sun-serum.jpg', '4:5', null, 'Beauty Static Ad', 'Exact packaging fidelity paired with sunlit botanical styling for paid social and e-commerce product campaigns.', 'Packaging lock, studio scene generation, color grade', array['Nano Banana','GPT Image','Canva'], 'https://drive.google.com/drive/folders/1h6rH1P9PgfONnSWbMWGs9i1QQUZw9QvG', false, true, 27),
  ('img-cloudz-oasis', 'cloudz-oasis-drift-desert-retreat', 'Cloudz × Thirty Three — Oasis Drift Desert Campaign', 'Cloudz Apparel Brand', 'cloudz', 'image', '/media/images/cloudz-oasis-drift.jpg', '/media/images/cloudz-oasis-drift.jpg', '4:5', null, 'Cloudz Hero Campaign', 'Desert oasis editorial campaign locking exact color-block jacquard knit tee geometry, natural desert daylight, and luxury campaign typography.', 'Garment weave lock, model consistency, hero campaign poster', array['Nano Banana','GPT Image','Adobe Firefly'], null, false, true, 28),
  ('img-cloudz-rooftop', 'cloudz-winter-avenue-rooftop-420ft', 'Cloudz Winter — Avenue Sweatshirt Rooftop Helipad', 'Cloudz Apparel Brand', 'cloudz', 'image', '/media/images/cloudz-winter-rooftop.jpg', '/media/images/cloudz-winter-rooftop.jpg', '4:5', null, 'Cloudz Winter Editorial', 'Moody skyline rooftop helipad lookbook showcasing exact Avenue chest embroidery, woven hem patch, and wet-concrete reflections.', 'Embroidery & fit lock, consistent brand model, urban editorial', array['Nano Banana','GPT Image'], null, false, true, 29),
  ('img-cloudz-courtyard', 'cloudz-winter-courtyard-no14', 'Cloudz Winter — Limestone Courtyard No. 14', 'Cloudz Apparel Brand', 'cloudz', 'image', '/media/images/cloudz-winter-courtyard.jpg', '/media/images/cloudz-winter-courtyard.jpg', '4:5', null, 'Cloudz Architectural Shoot', 'Sun-dappled Mediterranean limestone courtyard lookbook maintaining identical model identity and sweatshirt lettering across collection shots.', 'Multi-scene model continuity, architectural lighting', array['Nano Banana','GPT Image'], null, false, true, 30),
  ('img-cloudz-joggers', 'cloudz-joggers-architectural-concrete', 'Cloudz — Striped Rib Joggers Minimalist Editorial', 'Cloudz Apparel Brand', 'cloudz', 'image', '/media/images/cloudz-joggers-editorial.jpg', '/media/images/cloudz-joggers-editorial.jpg', '4:5', null, 'Cloudz Athleisure Lookbook', 'Clean concrete gallery editorial locking exact contrast side-stripe seam placement and relaxed jogger drape.', 'Seam & stripe accuracy, minimalist architectural framing', array['Nano Banana','GPT Image'], null, false, true, 31),
  ('img-cloudz-zara', 'cloudz-zara-resort-editorial', 'Cloudz × Zara — Sunset Resort Linen Lookbook', 'Cloudz Apparel Brand', 'cloudz', 'image', '/media/images/cloudz-zara-resort.jpg', '/media/images/cloudz-zara-resort.jpg', '4:5', null, 'Cloudz Editorial Lookbook', 'Resort boardwalk fashion editorial locking exact vertical-stripe mandarin collar shirt weave, natural ocean sunset light, and brand logo placement.', 'Garment pattern lock, model styling, Pinterest editorial finish', array['Nano Banana','GPT Image','Adobe Firefly'], null, false, true, 32),
  ('img-cloudz-faith', 'cloudz-faith-genz-streetwear', 'Cloudz × Faith — Gen-Z Drop-Shoulder Streetwear Ad', 'Cloudz Apparel Brand', 'cloudz', 'image', '/media/images/cloudz-faith-streetwear.jpg', '/media/images/cloudz-faith-streetwear.jpg', '4:5', null, 'Cloudz Product Flatlay', 'High-contrast streetwear drop-shoulder tee presentation locking exact back-print artwork, 210+ GSM cotton drape, and retail spec callout pills.', 'Front/back print lock, studio flatlay, campaign layout', array['Nano Banana','GPT Image','Canva'], null, false, true, 33),
  ('img-cloudz-tabaz', 'cloudz-tabaz-combined-campaign', 'Cloudz × Tabaz — Multi-Look Apparel Campaign', 'Cloudz Apparel Brand', 'cloudz', 'image', '/media/images/cloudz-tabaz-editorial.jpg', '/media/images/cloudz-tabaz-editorial.jpg', '4:5', null, 'Cloudz Brand Visual', 'Cohesive apparel campaign creative pairing exact garment texture preservation with clean editorial layout standards.', 'Garment accuracy, studio styling, ad-ready export', array['Nano Banana','GPT Image'], null, false, true, 34),
  ('img-cloudz-khondokars', 'cloudz-khondokars-model-shoot', 'Cloudz × Khondokar''s — AI Model Lifestyle Shoot', 'Cloudz Apparel Brand', 'cloudz', 'image', '/media/images/cloudz-khondokars-model.jpg', '/media/images/cloudz-khondokars-model.jpg', '4:5', null, 'Cloudz Model Editorial', 'On-model apparel photography generated without a physical fashion shoot while maintaining authentic fabric fit and natural skin rendering.', 'AI fashion model direction, garment fit lock, color grade', array['Nano Banana','GPT Image','Adobe Firefly'], null, false, true, 35),
  ('img-cloudz-cover', 'cloudz-cover-brand-campaign', 'Cloudz — Storefront Cover & Campaign Visual', 'Cloudz Apparel Brand', 'cloudz', 'image', '/media/images/cloudz-cover-campaign.jpg', '/media/images/cloudz-cover-campaign.jpg', '16:9', null, 'Cloudz Cover Creative', 'Hero storefront and social cover artwork built under Cloudz''s visual brand rules for seasonal collection drops.', 'Brand cover direction, composition, social banners', array['Nano Banana','GPT Image','Canva'], null, false, true, 36),
  ('img-cloudz-trendify', 'cloudz-trendify-apparel-drop', 'Cloudz × Trendify — Apparel Collection Showcase', 'Cloudz Apparel Brand', 'cloudz', 'image', '/media/images/cloudz-trendify-apparel.jpg', '/media/images/cloudz-trendify-apparel.jpg', '4:5', null, 'Cloudz Collection Ad', 'Clean e-commerce apparel visual balancing garment clarity with contemporary lookbook styling.', 'Catalog styling, fabric lock, social crop', array['Nano Banana','GPT Image'], null, false, true, 37),
  ('img-tf-web-mirror', 'trufairs-makeup-mirror-web-section', 'Lighted Magnifying Mirror — Viewing Distance Guide', 'TRUFAIRS Website Remodeling', 'website-images', 'image', '/media/images/tf-web-makeup-mirror.jpg', '/media/images/tf-web-makeup-mirror.jpg', '16:9', null, 'Website PDP Section', 'Conversion-focused PDP infographic clearly illustrating 10X, 20X/30X, and 40X optimal viewing distances to reduce customer returns.', 'Section layout, exact mirror hardware, crisp technical diagram', array['Nano Banana','GPT Image','Ideogram'], 'https://drive.google.com/drive/folders/15ipcQpVfAVIIqT0kknZC9w1anx2OUGrc', false, true, 38),
  ('img-tf-web-workbench', 'trufairs-portable-workbench-web', 'Portable Workbench — Website Feature Section', 'TRUFAIRS Website Remodeling', 'website-images', 'image', '/media/images/tf-web-workbench.jpg', '/media/images/tf-web-workbench.jpg', '16:9', null, 'Website PDP Visual', 'Ergonomic waist-height workshop staging preserving exact clamping jaw hardware and workbench frame geometry for TRUFAIRS website remodeling.', '1:1 product geometry lock, workshop lighting, web export', array['Nano Banana','GPT Image'], 'https://drive.google.com/drive/folders/15ipcQpVfAVIIqT0kknZC9w1anx2OUGrc', false, true, 39),
  ('img-tf-web-wreath', 'trufairs-christmas-berry-wreath-web', 'Christmas Berry Wreaths — Website Styling Visual', 'TRUFAIRS Website Remodeling', 'website-images', 'image', '/media/images/tf-web-berry-wreath.jpg', '/media/images/tf-web-berry-wreath.jpg', '16:9', null, 'Website Lifestyle Banner', 'Photorealistic residential entryway and interior styling showcasing exact berry wreath proportions and natural seasonal light.', 'Scale accuracy, editorial home styling, web banner', array['Nano Banana','GPT Image','Adobe Firefly'], 'https://drive.google.com/drive/folders/15ipcQpVfAVIIqT0kknZC9w1anx2OUGrc', false, true, 40),
  ('img-tf-web-frame', 'trufairs-wifi-digital-frame-web', 'WiFi Digital Picture Frame — Living Room Web Section', 'TRUFAIRS Website Remodeling', 'website-images', 'image', '/media/images/tf-web-digital-frame.jpg', '/media/images/tf-web-digital-frame.jpg', '16:9', null, 'Website PDP Visual', 'Clean tabletop lifestyle staging demonstrating digital photo sharing in a natural American family living room.', 'Frame bezel accuracy, screen compositing, lifestyle lighting', array['Nano Banana','GPT Image'], 'https://drive.google.com/drive/folders/15ipcQpVfAVIIqT0kknZC9w1anx2OUGrc', false, true, 41),
  ('img-tf-web-desk', 'trufairs-standing-desk-infographic', 'Standing Desk Converter — A+ Feature Infographic', 'TRUFAIRS Website Remodeling', 'website-images', 'image', '/media/images/trufairs-standing-desk.png', '/media/images/trufairs-standing-desk.png', '1:1', null, 'PDP & A+ Infographic', 'Product staging and structured feature callout graphic preserving 1:1 scissor-lift desk hardware and finish accuracy.', 'Catalog staging, A+ feature callouts, 2–3 day turnaround', array['Nano Banana','GPT Image','Adobe Firefly','Ideogram'], 'https://drive.google.com/drive/folders/15ipcQpVfAVIIqT0kknZC9w1anx2OUGrc', false, true, 42),
  ('img-tf-web-picture-light', 'trufairs-wireless-picture-light', 'Wireless Picture Light — Gallery Room Staging', 'TRUFAIRS Website Remodeling', 'website-images', 'image', '/media/images/trufairs-picture-light.png', '/media/images/trufairs-picture-light.png', '1:1', null, 'Website Room Staging', 'True-to-scale residential lighting staging showing fixture proportion, warm gallery beam throw, and remote control usability.', 'Room staging, lighting consistency, web-ready export', array['Nano Banana','GPT Image','Leonardo AI'], 'https://drive.google.com/drive/folders/15ipcQpVfAVIIqT0kknZC9w1anx2OUGrc', false, true, 43),
  ('img-tf-blog-homebar', 'trufairs-blog-dry-bar-credenza', 'Home Bar Ideas — Dry Bar Credenza Editorial Guide', 'TRUFAIRS Blog Editorial', 'blog-images', 'image', '/media/images/tf-blog-home-bar.jpg', '/media/images/tf-blog-home-bar.jpg', '16:9', null, 'Blog Editorial Visual', 'Full-width editorial interior photograph with magazine-style bottom caption bar explaining no-plumbing dry bar credenza upgrades.', 'Architectural realism, human scale, editorial caption design', array['Nano Banana','GPT Image'], null, false, true, 44),
  ('img-tf-blog-smallroom', 'trufairs-blog-small-room-sightline', 'How to Make a Small Room Look Bigger — Clear Sightline', 'TRUFAIRS Blog Editorial', 'blog-images', 'image', '/media/images/tf-blog-small-room.jpg', '/media/images/tf-blog-small-room.jpg', '16:9', null, 'Interior Design Blog', 'Clean studio apartment composition demonstrating unobstructed furniture sightlines and daylight flow for long-form SEO interior guides.', 'Spatial composition, editorial lighting, blog header spec', array['Nano Banana','GPT Image'], null, false, true, 45),
  ('img-tf-blog-campchair', 'trufairs-blog-rocking-camp-chair', 'Best Rocking Camp Chair — Outdoor Buyer''s Guide', 'TRUFAIRS Blog Editorial', 'blog-images', 'image', '/media/images/tf-blog-camp-chair.jpg', '/media/images/tf-blog-camp-chair.jpg', '16:9', null, 'Buyer''s Guide Visual', 'Editorial outdoor product breakdown illustrating frame stability, rocker mechanism, and portable camp comfort.', 'Outdoor lifestyle staging, clear educational callouts', array['Nano Banana','GPT Image'], null, false, true, 46),
  ('img-tf-blog-mirrors', 'trufairs-blog-mirror-window-reflection', 'Decorating With Mirrors — Window Reflection Guide', 'TRUFAIRS Blog Editorial', 'blog-images', 'image', '/media/images/tf-blog-mirror-decor.jpg', '/media/images/tf-blog-mirror-decor.jpg', '16:9', null, 'Editorial Infographic', 'Physically accurate mirror reflection study illustrating how opposite-window placement doubles perceived room brightness.', 'Optical reflection accuracy, editorial blog layout', array['Nano Banana','GPT Image'], null, false, true, 47),
  ('img-character-43', '43-scene-character-consistency-01', '43-Scene Character Continuity — Baseline Lock (Frame 01)', 'Self-Directed Storytelling System', 'model-character', 'image', '/media/images/char-scene-01.png', '/media/images/char-scene-01.png', '1:1', '43 scenes', 'Character Lock Study', 'Baseline frame establishing identical facial structure, proportions, hair, and wardrobe held across 43 sequential scenes and 40+ camera angles.', 'Master character lock, 43-frame visual storyboard', array['Nano Banana','GPT Image','Leonardo AI'], 'https://drive.google.com/drive/folders/1hzqKeGR8mVLrv6A5S0Pa39GToIGMOQvW', false, true, 48),
  ('img-character-43-05', '43-scene-character-consistency-05', '43-Scene Character Continuity — Mid-Shot Angle Shift (Frame 05)', 'Self-Directed Storytelling System', 'model-character', 'image', '/media/images/char-scene-05.png', '/media/images/char-scene-05.png', '1:1', '43 scenes', 'Angle Continuity', 'Mid-shot camera rotation preserving identical character proportions, facial geometry, and wardrobe texture with zero identity drift.', 'Multi-angle character continuity, storyboard frame', array['Nano Banana','GPT Image','Leonardo AI'], 'https://drive.google.com/drive/folders/1hzqKeGR8mVLrv6A5S0Pa39GToIGMOQvW', false, true, 49),
  ('img-character-43-10', '43-scene-character-consistency-10', '43-Scene Character Continuity — Lighting & Expression (Frame 10)', 'Self-Directed Storytelling System', 'model-character', 'image', '/media/images/char-scene-10.png', '/media/images/char-scene-10.png', '1:1', '43 scenes', 'Lighting Continuity', 'Dynamic lighting and expression change maintaining full identity lock across the 43-scene serialized narrative system.', 'Lighting & expression continuity, storyboard export', array['Nano Banana','GPT Image','Leonardo AI'], 'https://drive.google.com/drive/folders/1hzqKeGR8mVLrv6A5S0Pa39GToIGMOQvW', false, true, 50)
on conflict (id) do nothing;

insert into public.pricing_tiers (
  id, group_name, tier_name, price_usd, delivery_days, deliverable_summary, revisions, is_popular, is_published, sort_order
) values
  ('price-video-basic', 'AI Video Ads', 'Basic', 40, '4 days', '1 short AI video ad (15 to 30 sec) with script, voiceover, and music', '1 revision', false, true, 1),
  ('price-video-standard', 'AI Video Ads', 'Standard', 75, '5 days', '1 full commercial or animated OVC (30 to 60 sec) with locked character & product', '2 revisions', true, true, 2),
  ('price-video-premium', 'AI Video Ads', 'Premium', 130, '6 days', '2 short ads or 1 hero production (60 to 90 sec) ready for paid social & web', '3 revisions', false, true, 3),
  ('price-image-basic', 'AI Image Sets', 'Basic', 25, '2 days', '3 photorealistic product or lifestyle images matched to your catalog', '1 revision', false, true, 4),
  ('price-image-standard', 'AI Image Sets', 'Standard', 45, '3 days', '6 product, lifestyle, or static ad images with consistent brand lighting', '2 revisions', true, true, 5),
  ('price-image-premium', 'AI Image Sets', 'Premium', 80, '3 days', '10 catalog, A+ infographic, and campaign visuals for web & social ads', '3 revisions', false, true, 6)
on conflict (id) do nothing;

insert into public.faqs (id, question, answer, is_published, sort_order) values
  ('faq-1', 'How fast is typical delivery?', 'Product, ad creative, blog, and website image sets deliver in 2 to 3 days. AI commercials and animated videos deliver in 4 to 6 days depending on length. Working from GMT+6 gives US and UK teams natural overnight turnaround on briefs.', true, 1),
  ('faq-2', 'How do you keep my real product accurate in AI visuals?', 'Before generating motion or lifestyle scenes, I lock exact product geometry, packaging labels, material textures, and lighting references first. Every frame is checked against your real product photos.', true, 2),
  ('faq-3', 'Are script, voiceover, and music included?', 'Yes. Every video production covers script or concept alignment, AI scene generation, ElevenLabs voiceover, custom music via Suno AI, and timeline assembly in CapCut—delivered ready for paid social and commercial brand campaigns. For heavy post-production cuts, I collaborate with a dedicated editor so you still work with one point of contact.', true, 3),
  ('faq-4', 'What counts as a revision?', 'Revisions cover adjustments to the existing deliverable such as pacing, captions, music swap, or replacing a scene. A completely new concept or full script rewrite is scoped as a separate deliverable.', true, 4),
  ('faq-5', 'Are you available for full-time remote roles or monthly retainers?', 'Yes. I am available for worldwide remote creative roles, paid trial tasks, and monthly brand retainers. My longest ongoing client retainer (TRUFAIRS) has run continuously for over 12 months.', true, 5)
on conflict (id) do nothing;
