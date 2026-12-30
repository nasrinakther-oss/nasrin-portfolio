# Free-Tier Setup Guide: Supabase + Admin Panel + Vercel

Everything in this portfolio runs on **\$0/month free tiers** (no credit card required).

## 1. Connect Supabase Free Tier (3 Minutes)
1. Go to [supabase.com](https://supabase.com) and create a **New Project** (Free plan).
2. Open **SQL Editor → New Query**, paste the entire contents of `supabase/schema.sql`, and click **Run**.
   - This creates all tables (`profiles`, `site_settings`, `projects`, `pricing_tiers`, `faqs`, `inquiries`, `newsletter_subscribers`), strict **Row Level Security (RLS)** policies, the public `portfolio-media` storage bucket, and initial portfolio seed data.
3. Go to **Authentication → Users → Add User → Create new user** and create your Admin login with your email (`nasrin.akther.2426@gmail.com`) and a strong password.
4. Go back to **SQL Editor** and promote your account to Admin:
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'nasrin.akther.2426@gmail.com';
   ```
5. Go to **Project Settings → API**, copy your **Project URL** and **anon public key**, and save them into `.env.local` (for local testing) and Vercel Environment Variables (for production):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
   ```

## 2. Deploy to Vercel Free Tier (2 Minutes)
- Push this folder (`nasrin-portfolio`) to a GitHub repository, OR deploy directly from Antigravity via the Vercel plugin (`vercel --prod`).
- Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in **Vercel → Project Settings → Environment Variables**.
- Once deployed, visit:
  - Public Portfolio: `https://your-project.vercel.app`
  - Secure Admin Panel: `https://your-project.vercel.app/admin`
