"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

type BrandLogoVariant = "dark" | "light" | "on-red";

const WAVE_PATH =
  "M -4 62.8 L 11.8 62.8 Q 17.2 62.8 21.4 58.6 L 39.8 39.8 C 45.2 34.4 50 36.2 50 43.2 L 50 56.8 C 50 63.8 54.8 65.6 60.2 60.2 L 78.6 41.4 Q 82.8 37.2 88.2 37.2 L 104 37.2";

const UPPER_CLIP =
  "M -10 -10 L 110 -10 L 110 37.2 L 88.2 37.2 Q 82.8 37.2 78.6 41.4 L 60.2 60.2 C 54.8 65.6 50 63.8 50 56.8 L 50 43.2 C 50 36.2 45.2 34.4 39.8 39.8 L 21.4 58.6 Q 17.2 62.8 11.8 62.8 L -10 62.8 Z";

const LOWER_CLIP =
  "M -10 110 L 110 110 L 110 37.2 L 88.2 37.2 Q 82.8 37.2 78.6 41.4 L 60.2 60.2 C 54.8 65.6 50 63.8 50 56.8 L 50 43.2 C 50 36.2 45.2 34.4 39.8 39.8 L 21.4 58.6 Q 17.2 62.8 11.8 62.8 L -10 62.8 Z";

export function BrandLogo({
  variant = "dark",
  className,
  label = "Nasrin Akther",
}: {
  variant?: BrandLogoVariant;
  className?: string;
  label?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const discId = `na-disc-${uid}`;
  const maskId = `na-mask-${uid}`;

  // Exact brand colors: Midnight Navy (#031A31), Glacier Blue (#8BB9D9), Racing Red (#D62935)
  const palette =
    variant === "on-red"
      ? { top: "#FFFFFF", bottom: "#031A31" }
      : variant === "light"
        ? { top: "#031A31", bottom: "#D62935" }
        : { top: "#8BB9D9", bottom: "#D62935" };

  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label={label}
      className={cn("shrink-0", className)}
    >
      <defs>
        <clipPath id={discId}>
          <circle cx="50" cy="50" r="46" />
        </clipPath>
        <mask id={maskId}>
          <rect x="0" y="0" width="100" height="100" fill="white" />
          <path
            d={WAVE_PATH}
            fill="none"
            stroke="black"
            strokeWidth="13.4"
            strokeLinecap="butt"
            strokeLinejoin="round"
          />
        </mask>
      </defs>

      <g clipPath={`url(#${discId})`} mask={`url(#${maskId})`}>
        <path d={UPPER_CLIP} fill={palette.top} />
        <path d={LOWER_CLIP} fill={palette.bottom} />
      </g>
    </svg>
  );
}
