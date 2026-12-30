"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Film, Play } from "lucide-react";
import {
  Reveal,
  UNSLOP_EASE,
} from "@/components/portfolio/motion-primitives";
import { BlurSplitText } from "@/components/portfolio/reactbits-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { VIDEO_POSTER_MAP } from "@/data/video-posters";
import { cn, normalizeEmbedUrl } from "@/lib/utils";
import type { ProjectItem, VideoCategory } from "@/types/portfolio";

type VideoFilterId = "featured" | VideoCategory | "all";

const FEATURED_VIDEO_IDS = [
  "vid-innsaei-body-oil",
  "vid-jewellery-film-2",
  "vid-giraffe-builders",
  "vid-livina-full",
  "vid-denim-commercial",
  "vid-frozen-trailer",
];

const VIDEO_FILTERS: { id: VideoFilterId; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "video-ovc", label: "Product Commercials" },
  { id: "video-fashion", label: "Jewellery & Fashion" },
  { id: "video-3d", label: "3D & Brand Films" },
  { id: "video-agency", label: "US Agency Series" },
  { id: "all", label: "All Videos" },
];

function VideoCard({
  project,
  onSelect,
}: {
  project: ProjectItem;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const posterUrl =
    VIDEO_POSTER_MAP[project.media_url] || project.thumbnail_url || null;
  const focalPosition =
    project.id === "vid-giraffe-builders"
      ? "object-[50%_26%]"
      : "object-top";

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    hoverTimerRef.current = setTimeout(() => setHovered(true), 220);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setHovered(false);
  };

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.4, ease: UNSLOP_EASE }}
      role="button"
      tabIndex={0}
      aria-label={`Play ${project.title}`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group flex flex-col cursor-pointer rounded-[12px] outline-none transition-transform duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)] hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-media)] transition-[border-color] duration-200 group-hover:border-[var(--accent)]/60">
        {/* Crisp always-visible poster frame (zero blank cards & zero eager MP4 downloads) */}
        {posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={posterUrl}
            alt={project.title}
            loading="lazy"
            className={cn(
              "h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:scale-[1.04]",
              focalPosition
            )}
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between bg-[#081A2E] p-5">
            <span className="font-mono text-[11px] text-[#8BB9D9]">
              HD Stream
            </span>
            <p className="font-editorial text-[24px] leading-tight text-[#F2F7FB]">
              {project.title}
            </p>
          </div>
        )}

        {/* Mount playable muted preview ONLY after deliberate 220ms hover intent */}
        {hovered && project.media_type === "video" ? (
          <video
            src={project.media_url}
            muted
            loop
            autoPlay
            playsInline
            className={cn(
              "absolute inset-0 h-full w-full object-cover",
              focalPosition
            )}
          />
        ) : null}

        <div className="absolute inset-0 flex items-center justify-center bg-black/22 transition-colors duration-200 group-hover:bg-black/5">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-[#031A31]/82 text-white backdrop-blur-sm transition-transform duration-200 group-hover:scale-110">
            <Play className="ml-0.5 h-4 w-4" strokeWidth={1.6} />
          </span>
        </div>

        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-[6px] border border-white/15 bg-[#031A31]/86 px-2 py-1 font-mono text-[11px] tabular-nums text-white backdrop-blur-sm">
          <Film className="h-3 w-3 text-[#8BB9D9]" strokeWidth={1.5} />
          <span>
            {project.duration
              ? `${project.duration} · ${project.aspect_ratio}`
              : project.aspect_ratio}
          </span>
        </div>
      </div>

      <div className="mt-3.5">
        <h3 className="text-[16px] font-medium leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-soft)]">
          {project.title}
        </h3>
        <p className="mt-1 text-[13px] text-[var(--text-muted)]">
          {project.client} · {project.format_label}
        </p>
      </div>
    </motion.article>
  );
}

export function VideoShowcase({
  videos,
  masterDriveUrl,
}: {
  videos: ProjectItem[];
  masterDriveUrl: string;
}) {
  const [filter, setFilter] = useState<VideoFilterId>("featured");
  const [activeVideo, setActiveVideo] = useState<ProjectItem | null>(null);

  const featuredVideos = useMemo(() => {
    const byId = new Map(videos.map((v) => [v.id, v]));
    const picked = FEATURED_VIDEO_IDS.map((id) => byId.get(id)).filter(
      (v): v is ProjectItem => Boolean(v)
    );
    return picked.length > 0 ? picked : videos.slice(0, 6);
  }, [videos]);

  const visibleVideos = useMemo(() => {
    if (filter === "featured") return featuredVideos;
    if (filter === "all") return videos;
    return videos.filter((v) => v.category === filter);
  }, [featuredVideos, filter, videos]);

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      featured: featuredVideos.length,
      all: videos.length,
    };
    for (const v of videos) {
      map[v.category] = (map[v.category] || 0) + 1;
    }
    return map;
  }, [featuredVideos.length, videos]);

  return (
    <section
      id="videos"
      className="relative z-10 border-b border-[var(--border-hairline)] py-20 md:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-6">
        <Reveal>
          <div className="grid items-end gap-6 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="font-mono text-[12px] text-[var(--accent-soft)]">
                01 · Commercial video reel ({videos.length} productions)
              </p>
              <BlurSplitText
                as="h2"
                text="Product commercials, 3D films & US agency spots"
                className="font-editorial mt-2 text-[36px] leading-[1.04] tracking-[-0.015em] text-[var(--text-primary)] sm:text-[48px]"
              />
            </div>
            <div className="flex flex-col items-start gap-3 md:col-span-4 md:items-end">
              <p className="text-[14px] text-[var(--text-secondary)] md:text-right">
                Hover any card for instant motion preview, or click to watch in
                full HD with sound and full deliverables.
              </p>
              <a
                href={masterDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent-soft)] transition-colors hover:text-[var(--text-primary)]"
              >
                <span>Open video archive in Drive</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>
        </Reveal>

        {/* Clean Video Category Tabs */}
        <div
          role="tablist"
          aria-label="Filter commercial video showcase"
          className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-b border-[var(--border-hairline)]"
        >
          {VIDEO_FILTERS.map((item) => {
            const isActive = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilter(item.id)}
                className={cn(
                  "relative -mb-px inline-flex items-center gap-2 pb-3 text-[14px] transition-colors duration-150 cursor-pointer",
                  isActive
                    ? "font-medium text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                <span>{item.label}</span>
                <span className="font-mono text-[11px] tabular-nums">
                  {counts[item.id] ?? 0}
                </span>
                {isActive ? (
                  <motion.span
                    layoutId="video-filter-underline"
                    transition={{ duration: 0.3, ease: UNSLOP_EASE }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent)]"
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Dedicated Video Grid */}
        <motion.div
          layout
          className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visibleVideos.map((video) => (
              <VideoCard
                key={video.id}
                project={video}
                onSelect={() => setActiveVideo(video)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Cinema Screening Lightbox */}
      <Dialog
        open={Boolean(activeVideo)}
        onOpenChange={(open) => {
          if (!open) setActiveVideo(null);
        }}
      >
        <DialogContent>
          {activeVideo ? (
            <div>
              <div className="pr-10">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-[var(--text-muted)]">
                  <span className="text-[var(--accent-soft)]">
                    {activeVideo.format_label}
                  </span>
                  <span>·</span>
                  <span>{activeVideo.aspect_ratio}</span>
                  {activeVideo.duration ? (
                    <>
                      <span>·</span>
                      <span className="tabular-nums">
                        {activeVideo.duration}
                      </span>
                    </>
                  ) : null}
                </div>
                <DialogTitle className="font-editorial mt-1 text-[28px] font-normal">
                  {activeVideo.title}
                </DialogTitle>
                <DialogDescription className="mt-0.5">
                  {activeVideo.client}
                </DialogDescription>
              </div>

              <div className="mt-4 overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-black">
                {activeVideo.media_type === "video" ? (
                  <video
                    key={activeVideo.id}
                    src={activeVideo.media_url}
                    poster={
                      VIDEO_POSTER_MAP[activeVideo.media_url] ||
                      activeVideo.thumbnail_url ||
                      undefined
                    }
                    controls
                    autoPlay
                    playsInline
                    className="max-h-[60vh] w-full bg-black object-contain"
                  />
                ) : (
                  <iframe
                    key={activeVideo.id}
                    src={normalizeEmbedUrl(activeVideo.media_url)}
                    title={activeVideo.title}
                    allow="autoplay; fullscreen"
                    className="aspect-video w-full border-0"
                  />
                )}
              </div>

              <div className="mt-5 grid gap-4 border-t border-[var(--border-hairline)] pt-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">
                    {activeVideo.summary}
                  </p>
                  <p className="mt-2 text-[13px] text-[var(--text-muted)]">
                    <span className="text-[var(--text-primary)]">
                      Deliverables:{" "}
                    </span>
                    {activeVideo.deliverables}
                  </p>
                </div>
                <div className="flex flex-col justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {activeVideo.tools.map((t) => (
                      <span
                        key={t}
                        className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  {activeVideo.external_link ? (
                    <a
                      href={activeVideo.external_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent-soft)] hover:text-[var(--text-primary)]"
                    >
                      <span>Open original folder in Drive</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
