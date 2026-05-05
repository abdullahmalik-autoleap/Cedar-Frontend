"use client"; // Client: reads active brand from React context via useBrand

// ── Imports ──────────────────────────────────────────

import Image from "next/image";

import { useBrand } from "@/shared/hooks/use-brand";
import { cn } from "@/shared/lib/cn";

// ── Types ────────────────────────────────────────────

type BrandLogoVariant = "wordmark" | "icon";

interface BrandLogoProps {
  variant?: BrandLogoVariant;
  alt: string;
  /**
   * Hard rendered width in pixels. By default the height is computed from
   * the asset's natural aspect ratio (`height: auto`) so different brands
   * can drop in without distorting. Pass an explicit `style` prop to opt
   * out of the auto-height behavior.
   */
  width: number;
  /**
   * Required by `next/image` for layout reservation, but visually overridden
   * by the default `height: auto` style — pass the AutoLeap-equivalent
   * height so the layout box still matches the legacy footprint.
   */
  height: number;
  className?: string;
  priority?: boolean;
  /**
   * Override sizing if the host needs full control (e.g. fixed-square
   * containers). Defaults to `{ width: <width>px, height: 'auto' }` so
   * the natural aspect ratio is preserved at the requested width.
   */
  style?: React.CSSProperties;
}

// ── Component ────────────────────────────────────────

export function BrandLogo({
  variant = "wordmark",
  alt,
  width,
  height,
  className,
  priority,
  style,
}: BrandLogoProps) {
  const { definition } = useBrand();
  const src =
    variant === "icon" ? definition.logos.icon : definition.logos.wordmark;

  // Default sizing strategy: lock the rendered width and let the height
  // flow from the asset's natural aspect ratio. This is the cross-brand
  // contract — Big O's 6:1 wordmark and AutoLeap's 5.16:1 wordmark both
  // honour the same `width` prop without any stretching.
  //
  // For brands whose wordmark is tall or near-square (e.g. Midas's oval
  // badge), the registry can opt into `wordmarkFit: "height"` so the
  // wordmark is pinned to the slot's height instead — width auto-scales
  // and the asset fits inside the existing nav row height.
  const fitToHeight =
    variant === "wordmark" && definition.logos.wordmarkFit === "height";
  const computedStyle: React.CSSProperties =
    style ??
    (fitToHeight
      ? { height: `${height}px`, width: "auto" }
      : { width: `${width}px`, height: "auto" });

  return (
    <Image
      key={src}
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      style={computedStyle}
      data-brand-variant={variant}
      className={cn(
        definition.logos.invertOnDark && "dark:brightness-0 dark:invert",
        className,
      )}
    />
  );
}
