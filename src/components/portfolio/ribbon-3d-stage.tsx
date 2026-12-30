"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type * as ThreeNS from "three";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Film, MoveHorizontal, Play } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { VIDEO_POSTER_MAP } from "@/data/video-posters";
import { normalizeEmbedUrl } from "@/lib/utils";
import type { ProjectItem } from "@/types/portfolio";

interface RibbonVideoCard {
  id: string;
  title: string;
  client: string;
  duration: string;
  format: string;
  posterUrl: string;
  project: ProjectItem;
}

function createCurvedCardGeometry(
  THREE: typeof ThreeNS,
  width: number,
  height: number,
  curveRadius: number
) {
  const geom = new THREE.PlaneGeometry(width, height, 20, 4);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const angle = x / curveRadius;
    const newX = Math.sin(angle) * curveRadius;
    const newZ = (Math.cos(angle) - 1) * curveRadius;
    pos.setXYZ(i, newX, pos.getY(i), newZ);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

function fitCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  const words = text.split(" ");
  let out = "";
  for (const w of words) {
    const next = out ? `${out} ${w}` : w;
    if (ctx.measureText(`${next}…`).width <= maxWidth) {
      out = next;
    } else {
      break;
    }
  }
  const cleaned = (out || text.slice(0, 24)).replace(/[\s—–-]+$/, "");
  return `${cleaned}…`;
}

function createVideoCardTexture(
  THREE: typeof ThreeNS,
  img: HTMLImageElement,
  title: string,
  format: string,
  duration: string,
  compact: boolean
): ThreeNS.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = compact ? 512 : 768;
  canvas.height = compact ? 334 : 500;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const scale = canvas.width / 768;
    ctx.fillStyle = "#020e1c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const imgRatio = img.width / Math.max(img.height, 1);
    const boxRatio = canvas.width / canvas.height;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;

    if (imgRatio > boxRatio) {
      sw = img.height * boxRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

    const grad = ctx.createLinearGradient(
      0,
      canvas.height * 0.52,
      0,
      canvas.height
    );
    grad.addColorStop(0, "rgba(2, 14, 28, 0)");
    grad.addColorStop(1, "rgba(2, 14, 28, 0.90)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, canvas.height * 0.52, canvas.width, canvas.height * 0.48);

    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height * 0.46, 36 * scale, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(3, 26, 49, 0.68)";
    ctx.fill();
    ctx.lineWidth = 2.5 * scale;
    ctx.strokeStyle = "rgba(242, 247, 251, 0.85)";
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(
      canvas.width / 2 - 10 * scale,
      canvas.height * 0.46 - 13 * scale
    );
    ctx.lineTo(canvas.width / 2 + 16 * scale, canvas.height * 0.46);
    ctx.lineTo(
      canvas.width / 2 - 10 * scale,
      canvas.height * 0.46 + 13 * scale
    );
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    if (duration) {
      ctx.fillStyle = "rgba(3, 26, 49, 0.84)";
      ctx.fillRect(
        canvas.width - 114 * scale,
        20 * scale,
        92 * scale,
        34 * scale
      );
      ctx.strokeStyle = "rgba(139, 185, 217, 0.35)";
      ctx.lineWidth = 1.5 * scale;
      ctx.strokeRect(
        canvas.width - 114 * scale,
        20 * scale,
        92 * scale,
        34 * scale
      );
      ctx.fillStyle = "#f2f7fb";
      ctx.font = `600 ${Math.round(18 * scale)}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText(duration, canvas.width - 68 * scale, 43 * scale);
      ctx.textAlign = "left";
    }

    const maxTextW = canvas.width - 56 * scale;
    ctx.fillStyle = "#8bb9d9";
    ctx.font = `600 ${Math.round(17 * scale)}px monospace`;
    ctx.fillText(
      fitCanvasText(ctx, format.toUpperCase(), maxTextW),
      28 * scale,
      canvas.height - 62 * scale
    );

    ctx.fillStyle = "#f2f7fb";
    ctx.font = `600 ${Math.round(25 * scale)}px system-ui, -apple-system, sans-serif`;
    ctx.fillText(
      fitCanvasText(ctx, title, maxTextW),
      28 * scale,
      canvas.height - 26 * scale
    );

    ctx.strokeStyle = "rgba(139, 185, 217, 0.24)";
    ctx.lineWidth = 3 * scale;
    ctx.strokeRect(
      1.5 * scale,
      1.5 * scale,
      canvas.width - 3 * scale,
      canvas.height - 3 * scale
    );
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSoftShadowTexture(THREE: typeof ThreeNS): ThreeNS.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 240);
    grad.addColorStop(0, "rgba(2, 14, 28, 0.30)");
    grad.addColorStop(0.55, "rgba(2, 14, 28, 0.11)");
    grad.addColorStop(1, "rgba(2, 14, 28, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  return new THREE.CanvasTexture(canvas);
}

export function Ribbon3DStage({ videos }: { videos: ProjectItem[] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef(0.35);

  const [hoveredCard, setHoveredCard] = useState<RibbonVideoCard | null>(null);
  const [activeVideo, setActiveVideo] = useState<ProjectItem | null>(null);
  const [nearViewport, setNearViewport] = useState(false);

  // Supports both built-in poster map and custom thumbnail_url uploaded via /admin
  const ribbonCards = useMemo<RibbonVideoCard[]>(() => {
    const playable = videos.filter(
      (v) =>
        v.media_type === "video" &&
        Boolean(VIDEO_POSTER_MAP[v.media_url] || v.thumbnail_url)
    );

    const priorityOrder = [
      "vid-showreel-cut",
      "vid-innsaei-body-oil",
      "vid-giraffe-builders",
      "vid-livina-full",
      "vid-jewellery-film-2",
      "vid-frozen-trailer",
      "vid-denim-commercial",
      "vid-innsaei-sunscreen",
      "vid-fooh-bakery",
      "vid-tiny-robot",
    ];

    const sorted = [...playable].sort((a, b) => {
      const ia = priorityOrder.indexOf(a.id);
      const ib = priorityOrder.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    return sorted.slice(0, 10).map((v) => ({
      id: v.id,
      title: v.title,
      client: v.client,
      duration: v.duration || "HD",
      format: v.format_label || "AI Commercial",
      posterUrl: VIDEO_POSTER_MAP[v.media_url] || v.thumbnail_url || "",
      project: v,
    }));
  }, [videos]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const leftWordX = useTransform(
    scrollYProgress,
    [0.12, 0.55, 0.88],
    ["4%", "-14%", "-24%"]
  );
  const rightWordX = useTransform(
    scrollYProgress,
    [0.12, 0.55, 0.88],
    ["-4%", "14%", "24%"]
  );
  const centerCopyOpacity = useTransform(
    scrollYProgress,
    [0.2, 0.45, 0.75, 0.92],
    [0, 1, 1, 0.35]
  );

  useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (v) => {
      scrollProgressRef.current = v;
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  // Defer downloading Three.js (~547 KB) until user approaches #motion-stage
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || nearViewport) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNearViewport(true);
          io.disconnect();
        }
      },
      { rootMargin: "350px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [nearViewport]);

  useEffect(() => {
    const container = canvasWrapRef.current;
    const section = sectionRef.current;
    if (!nearViewport || !container || !section || ribbonCards.length === 0) {
      return;
    }

    let cancelled = false;
    let cleanupFn: (() => void) | null = null;

    import("three").then((THREE) => {
      if (cancelled || !canvasWrapRef.current) return;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
      const compactMobile = window.innerWidth < 768;

      let width = container.clientWidth || window.innerWidth;
      let height = container.clientHeight || 560;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
      camera.position.set(0, 0.15, 11.4);

      let renderer: ThreeNS.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !compactMobile,
          alpha: true,
          powerPreference: "high-performance",
        });
      } catch {
        return;
      }
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, compactMobile ? 1.5 : 2)
      );
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
      scene.add(ambientLight);

      const ribbonGroup = new THREE.Group();
      scene.add(ribbonGroup);

      const shadowTex = createSoftShadowTexture(THREE);
      const shadowGeom = new THREE.PlaneGeometry(13.5, 4.2);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      });
      const shadowPlane = new THREE.Mesh(shadowGeom, shadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.set(0, -1.95, -0.6);
      scene.add(shadowPlane);

      const cardW = 2.65;
      const cardH = 1.72;
      const cardGeom = createCurvedCardGeometry(THREE, cardW, cardH, 6.4);

      const meshes: ThreeNS.Mesh[] = [];
      const disposables: { dispose: () => void }[] = [
        cardGeom,
        shadowGeom,
        shadowTex,
        shadowMat,
      ];

      ribbonCards.forEach((card, idx) => {
        const mat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          side: THREE.FrontSide,
          transparent: true,
          opacity: 0,
        });
        disposables.push(mat);

        const img = new Image();
        img.crossOrigin = "anonymous";
        img.decoding = "async";
        img.onload = () => {
          if (cancelled) return;
          const tex = createVideoCardTexture(
            THREE,
            img,
            card.title,
            card.format,
            card.duration,
            compactMobile
          );
          if (cancelled) {
            tex.dispose();
            return;
          }
          mat.map = tex;
          mat.needsUpdate = true;
          mesh.userData.loaded = true;
          disposables.push(tex);
        };
        img.src = card.posterUrl;

        const mesh = new THREE.Mesh(cardGeom, mat);
        mesh.userData = { cardIndex: idx, loaded: false };
        ribbonGroup.add(mesh);
        meshes.push(mesh);
      });

      const raycaster = new THREE.Raycaster();
      const pointerNdc = new THREE.Vector2(-99, -99);
      let pointerInside = false;
      let isDragging = false;
      let dragStartX = 0;
      let dragDeltaTotal = 0;
      let targetOffset = 0;
      let currentOffset = 0;
      let velocity = 0;
      let pointerX = 0;
      let pointerY = 0;
      let hoveredIndex = -1;

      const updatePointer = (clientX: number, clientY: number) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        pointerX = pointerNdc.x;
        pointerY = pointerNdc.y;
      };

      const onPointerEnter = () => {
        pointerInside = true;
      };

      const onPointerDown = (e: PointerEvent) => {
        pointerInside = true;
        updatePointer(e.clientX, e.clientY);
        isDragging = true;
        dragStartX = e.clientX;
        dragDeltaTotal = 0;
        renderer.domElement.style.cursor = "grabbing";
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!pointerInside && !isDragging) return;
        updatePointer(e.clientX, e.clientY);
        if (isDragging) {
          const dx = e.clientX - dragStartX;
          dragStartX = e.clientX;
          dragDeltaTotal += Math.abs(dx);
          targetOffset += dx * 0.0028;
          velocity = dx * 0.0012;
        }
      };

      const onPointerUp = () => {
        if (isDragging && dragDeltaTotal < 8) {
          if (isCoarsePointer) {
            raycaster.setFromCamera(pointerNdc, camera);
            const hits = raycaster.intersectObjects(
              meshes.filter((m) => m.visible),
              false
            );
            if (hits.length > 0) {
              const hitIdx = hits[0].object.userData.cardIndex as number;
              const tapped = ribbonCards[hitIdx];
              if (tapped?.project) setActiveVideo(tapped.project);
            }
          } else if (hoveredIndex >= 0) {
            const card = ribbonCards[hoveredIndex];
            if (card?.project) setActiveVideo(card.project);
          }
        }
        isDragging = false;
        renderer.domElement.style.cursor = hoveredIndex >= 0 ? "pointer" : "grab";
      };

      const onPointerLeave = () => {
        pointerInside = false;
        isDragging = false;
        pointerNdc.set(-99, -99);
        hoveredIndex = -1;
        setHoveredCard(null);
        renderer.domElement.style.cursor = "grab";
      };

      renderer.domElement.style.cursor = "grab";
      renderer.domElement.addEventListener("pointerenter", onPointerEnter);
      renderer.domElement.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      renderer.domElement.addEventListener("pointerleave", onPointerLeave);

      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          width = Math.max(entry.contentRect.width, 300);
          height = Math.max(entry.contentRect.height, 360);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          renderer.setSize(width, height);
          renderer.render(scene, camera);
        }
      });
      resizeObserver.observe(container);

      let rafId = 0;
      let isInView = true;
      let isTabVisible = !document.hidden;
      const clock = new THREE.Clock();
      const count = meshes.length;

      const animate = () => {
        if (cancelled || !isInView || !isTabVisible) {
          rafId = 0;
          return;
        }
        rafId = requestAnimationFrame(animate);
        const dt = Math.min(clock.getDelta(), 0.05);
        const sp = scrollProgressRef.current;

        if (!isDragging && !reducedMotion) {
          targetOffset += dt * 0.085;
          velocity *= 0.93;
          targetOffset += velocity;
        }

        const scrollSlide = sp * 0.85;
        currentOffset += (targetOffset + scrollSlide - currentOffset) * 0.08;

        const targetTiltZ = THREE.MathUtils.lerp(-0.12, 0.16, sp);
        const targetTiltX =
          THREE.MathUtils.lerp(0.08, -0.05, sp) + pointerY * 0.05;
        ribbonGroup.rotation.z += (targetTiltZ - ribbonGroup.rotation.z) * 0.07;
        ribbonGroup.rotation.x += (targetTiltX - ribbonGroup.rotation.x) * 0.07;

        for (let i = 0; i < count; i++) {
          const mesh = meshes[i];
          const raw = (((i / count + currentOffset) % 1) + 1) % 1;
          const u = raw * 2 - 1;

          const x = u * 11.2;
          const y = Math.sin(u * Math.PI * 0.9) * 0.42;
          const z = -Math.pow(u, 2) * 3.8 + 0.65;

          mesh.position.set(x, y, z);
          mesh.rotation.y = -u * 0.58;
          mesh.rotation.z = Math.sin(u * Math.PI) * 0.03;

          const edgeFade = THREE.MathUtils.clamp(
            1 - Math.max(0, (Math.abs(u) - 0.64) / 0.24),
            0,
            1
          );
          const mat = mesh.material as ThreeNS.MeshBasicMaterial;
          const targetOpacity = mesh.userData.loaded ? edgeFade : 0;
          mat.opacity += (targetOpacity - mat.opacity) * 0.18;
          mesh.visible = mat.opacity > 0.02;

          const centerBoost = 1 + (1 - Math.min(Math.abs(u), 1)) * 0.09;
          const hoverBoost = i === hoveredIndex ? 1.08 : 1.0;
          const targetScale = centerBoost * hoverBoost;
          mesh.scale.x += (targetScale - mesh.scale.x) * 0.14;
          mesh.scale.y += (targetScale - mesh.scale.y) * 0.14;
        }

        camera.position.x += (pointerX * 0.35 - camera.position.x) * 0.05;
        camera.position.y +=
          (0.15 + pointerY * 0.2 - camera.position.y) * 0.05;
        camera.lookAt(0, 0, -0.8);

        // Only raycast when desktop pointer is actively over the canvas
        if (pointerInside && !isCoarsePointer) {
          raycaster.setFromCamera(pointerNdc, camera);
          const visibleMeshes = meshes.filter((m) => m.visible);
          const hits = raycaster.intersectObjects(visibleMeshes, false);
          const newHovered =
            hits.length > 0
              ? (hits[0].object.userData.cardIndex as number)
              : -1;

          if (newHovered !== hoveredIndex) {
            hoveredIndex = newHovered;
            if (!isDragging) {
              renderer.domElement.style.cursor =
                hoveredIndex >= 0 ? "pointer" : "grab";
            }
            setHoveredCard(
              hoveredIndex >= 0 ? ribbonCards[hoveredIndex] : null
            );
          }
        }

        renderer.render(scene, camera);
      };

      const startLoop = () => {
        if (!rafId && !cancelled && isInView && isTabVisible) {
          clock.getDelta();
          animate();
        }
      };

      const visibilityObserver = new IntersectionObserver(
        (entries) => {
          isInView = entries.some((e) => e.isIntersecting);
          if (isInView) startLoop();
        },
        { rootMargin: "120px 0px" }
      );
      visibilityObserver.observe(section);

      const onVisibilityChange = () => {
        isTabVisible = !document.hidden;
        if (isTabVisible) startLoop();
      };
      document.addEventListener("visibilitychange", onVisibilityChange);

      startLoop();

      cleanupFn = () => {
        if (rafId) cancelAnimationFrame(rafId);
        visibilityObserver.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        resizeObserver.disconnect();
        renderer.domElement.removeEventListener("pointerenter", onPointerEnter);
        renderer.domElement.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
        for (const item of disposables) {
          item.dispose();
        }
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    });

    return () => {
      cancelled = true;
      cleanupFn?.();
    };
  }, [nearViewport, ribbonCards]);

  return (
    <section
      ref={sectionRef}
      id="motion-stage"
      aria-label="Interactive 3D AI Video Reel"
      className="relative z-10 h-[76vh] border-b border-[var(--border-hairline)] bg-[var(--bg-stage)] md:h-[104vh]"
    >
      <div className="sticky top-[64px] flex h-[calc(76vh-16px)] min-h-[460px] w-full flex-col justify-between overflow-hidden md:h-[calc(100vh-64px)] md:min-h-[520px]">
        {/* Top Minimal Studio HUD */}
        <div className="relative z-30 mx-auto flex w-full max-w-[1240px] items-center justify-between px-6 pt-5">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            <Film
              className="h-3.5 w-3.5 text-[var(--accent)]"
              strokeWidth={1.6}
            />
            <span>3D Commercial Reel · {ribbonCards.length} Productions</span>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)]/75 px-3 py-1 font-mono text-[11px] text-[var(--text-secondary)] backdrop-blur-md sm:inline-flex">
            <MoveHorizontal
              className="h-3.5 w-3.5 text-[var(--accent-soft)]"
              strokeWidth={1.6}
            />
            <span>Drag to glide · Click any reel to play</span>
          </div>
        </div>

        {/* Upper-Band Split Kinetic Typography (stays readable ABOVE the 3D filmstrip) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-14 z-10 flex flex-col items-center px-4 select-none md:top-12"
        >
          <div className="flex w-full max-w-[1240px] items-center justify-center gap-5 md:justify-between md:px-6">
            <motion.span
              style={{ x: leftWordX }}
              className="font-condensed text-[clamp(3.2rem,8.5vw,7.4rem)] uppercase leading-[0.86] text-[var(--text-primary)]/85"
            >
              AI FILMS
            </motion.span>
            <motion.span
              style={{ x: rightWordX }}
              className="font-condensed text-[clamp(3.2rem,8.5vw,7.4rem)] uppercase leading-[0.86] text-[var(--accent)]"
            >
              IN MOTION
            </motion.span>
          </div>

          <motion.p
            style={{ opacity: centerCopyOpacity }}
            className="mt-2 max-w-[28rem] text-center font-mono text-[11px] uppercase leading-relaxed tracking-[0.12em] text-[var(--text-primary)]/80"
          >
            Product commercials, 3D brand films &amp; US agency series
          </motion.p>
        </div>

        {/* Foreground Interactive Three.js 3D Curved Video Ribbon */}
        <div
          ref={canvasWrapRef}
          className="absolute inset-0 z-20 h-full w-full touch-pan-y"
        />

        {/* Bottom Corner Micro-HUD */}
        <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-[1240px] items-end justify-between gap-4 px-6 pb-5">
          <div className="max-w-[330px]">
            {hoveredCard ? (
              <div className="rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-card)]/92 px-3.5 py-2.5 backdrop-blur-md">
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--accent-soft)]">
                  <Play className="h-3 w-3" strokeWidth={1.8} />
                  <span>
                    {hoveredCard.format} · {hoveredCard.duration}
                  </span>
                </p>
                <p className="mt-0.5 text-[14px] font-medium text-[var(--text-primary)]">
                  {hoveredCard.title}
                </p>
                <p className="text-[12px] text-[var(--text-muted)]">
                  {hoveredCard.client} · Click to play with sound
                </p>
              </div>
            ) : (
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)] sm:hidden">
                Swipe or tap any reel to watch
              </p>
            )}
          </div>

          <a
            href="#videos"
            className="pointer-events-auto inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-soft)]"
          >
            <span>All {videos.length} videos</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </a>
        </div>
      </div>

      {/* Cinema Video Lightbox */}
      <Dialog
        open={Boolean(activeVideo)}
        onOpenChange={(open) => !open && setActiveVideo(null)}
      >
        <DialogContent className="max-w-4xl">
          {activeVideo ? (
            <div className="grid gap-6 md:grid-cols-12">
              <div className="overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-media)] md:col-span-7">
                {activeVideo.media_type === "video" ? (
                  <video
                    key={activeVideo.media_url}
                    src={activeVideo.media_url}
                    poster={
                      VIDEO_POSTER_MAP[activeVideo.media_url] ||
                      activeVideo.thumbnail_url ||
                      undefined
                    }
                    controls
                    autoPlay
                    playsInline
                    className="max-h-[72vh] w-full bg-black object-contain"
                  />
                ) : (
                  <iframe
                    src={normalizeEmbedUrl(activeVideo.media_url)}
                    title={activeVideo.title}
                    allow="autoplay; fullscreen"
                    className="aspect-video w-full border-0"
                  />
                )}
              </div>

              <div className="flex flex-col justify-between md:col-span-5">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-soft)]">
                    {activeVideo.client} · {activeVideo.format_label}
                  </p>
                  <DialogTitle className="mt-2 font-editorial text-[30px] leading-tight text-[var(--text-primary)]">
                    {activeVideo.title}
                  </DialogTitle>
                  <DialogDescription className="mt-3 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                    {activeVideo.summary}
                  </DialogDescription>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {activeVideo.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                {activeVideo.external_link ? (
                  <a
                    href={activeVideo.external_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent-soft)] hover:text-[var(--text-primary)]"
                  >
                    <span>Open Drive folder</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
