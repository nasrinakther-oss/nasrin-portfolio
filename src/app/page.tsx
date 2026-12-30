import { AboutExperience } from "@/components/portfolio/about-experience";
import { ContactNewsletter } from "@/components/portfolio/contact-newsletter";
import { Footer } from "@/components/portfolio/footer";
import { HeroSection } from "@/components/portfolio/hero-section";
import { ScrollProgressBar } from "@/components/portfolio/motion-primitives";
import { Navbar } from "@/components/portfolio/navbar";
import { PricingFaq } from "@/components/portfolio/pricing-faq";
import { Ribbon3DStage } from "@/components/portfolio/ribbon-3d-stage";
import { ServicesWorkflow } from "@/components/portfolio/services-workflow";
import { TestimonialsSection } from "@/components/portfolio/testimonials-section";
import { VideoShowcase } from "@/components/portfolio/video-showcase";
import { WorkGallery } from "@/components/portfolio/work-gallery";
import { getPublicPortfolioData } from "@/lib/portfolio-data";

export const revalidate = 60;

export default async function HomePage() {
  const { settings, projects, faqs } = await getPublicPortfolioData();

  const videoProjects = projects.filter(
    (p) => p.media_type === "video" || p.media_type === "embed"
  );
  const imageProjects = projects.filter((p) => p.media_type === "image");

  return (
    <div className="relative min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--on-accent)]"
      >
        Skip to main content
      </a>
      <Navbar settings={settings} />
      <ScrollProgressBar />
      <main id="main-content" className="relative z-10">
        <HeroSection settings={settings} />
        <Ribbon3DStage videos={videoProjects} />
        <VideoShowcase
          videos={videoProjects}
          masterDriveUrl={settings.master_drive_url}
        />
        <WorkGallery
          images={imageProjects}
          masterDriveUrl={settings.master_drive_url}
        />
        <ServicesWorkflow />
        <TestimonialsSection />
        <PricingFaq faqs={faqs} settings={settings} />
        <AboutExperience settings={settings} />
        <ContactNewsletter settings={settings} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
