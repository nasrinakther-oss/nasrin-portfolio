import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function normalizeEmbedUrl(rawUrl: string): string {
  const url = rawUrl.trim();
  if (!url) return "";

  const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
  if (driveFileMatch?.[1]) {
    return `https://drive.google.com/file/d/${driveFileMatch[1]}/preview`;
  }

  const ytMatch = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/i
  );
  if (ytMatch?.[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }

  return url;
}

export function formatCategoryLabel(category: string): string {
  switch (category) {
    case "video-ovc":
      return "Product Commercial";
    case "video-fashion":
      return "Jewellery & Fashion";
    case "video-3d":
      return "3D & Brand Films";
    case "video-agency":
      return "US Agency Series";
    case "ad-creatives":
      return "Ad Creatives";
    case "cloudz":
      return "Fashion Lookbooks";
    case "website-images":
      return "Website & PDP";
    case "blog-images":
      return "Blog Editorial";
    case "model-character":
      return "Character Lock";
    default:
      return category;
  }
}

export function formatDateShort(iso?: string): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
