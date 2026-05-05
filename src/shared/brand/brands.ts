// ── Constants ────────────────────────────────────────

export const BRAND_IDS = [
  "default",
  "big-o",
  "midas",
  "touchette",
  "ok-tire",
  "napa",
] as const;

export type BrandId = (typeof BRAND_IDS)[number];

export const DEFAULT_BRAND_ID: BrandId = "default";

// ── Types ────────────────────────────────────────────

interface BrandLogoSet {
  /** Path to wordmark asset under /public */
  wordmark: string;
  /** Path to icon (square) asset under /public */
  icon: string;
  /**
   * If true, apply `dark:brightness-0 dark:invert` so a single mono
   * asset can serve both light and dark surfaces. Brand assets that
   * already have a dark-mode-friendly version should set this to false.
   */
  invertOnDark: boolean;
  /**
   * Sizing strategy for the wordmark variant in nav contexts.
   *
   * - `"width"` (default): lock width to the consumer's `width` prop,
   *   let height flow from the natural aspect ratio. Best for wide
   *   horizontal lockups (e.g. AutoLeap ~5:1, Big O ~6:1).
   * - `"height"`: lock height to the consumer's `height` prop, let
   *   width flow from the natural aspect ratio. Best for tall or
   *   square-ish wordmarks (e.g. Midas oval badge ~1.58:1) so they
   *   fit the existing nav slot height instead of overflowing it.
   */
  wordmarkFit?: "width" | "height";
}

interface BrandSwatch {
  /** Primary brand hue rendered in the settings panel preview */
  primary: string;
  /** Secondary / chrome hue */
  secondary: string;
  /** Accent / detail hue */
  accent: string;
}

/**
 * Localization key under `brand.*` for the display label.
 * Shared with consumers (e.g. the preferences menu) so brand additions
 * only require one edit to this module.
 */
export type BrandLabelKey =
  | "default"
  | "bigO"
  | "midas"
  | "touchette"
  | "okTire"
  | "napa";

export interface BrandDefinition {
  id: BrandId;
  displayName: string;
  labelKey: BrandLabelKey;
  swatch: BrandSwatch;
  logos: BrandLogoSet;
}

// ── Brand registry ───────────────────────────────────

export const BRANDS: Record<BrandId, BrandDefinition> = {
  default: {
    id: "default",
    displayName: "AutoLeap",
    labelKey: "default",
    swatch: {
      primary: "#0e7169",
      secondary: "#0c1222",
      accent: "#14b8a6",
    },
    logos: {
      wordmark: "/autoleap-logo.png",
      icon: "/autoleap-logo-icon.svg",
      invertOnDark: true,
    },
  },
  "big-o": {
    id: "big-o",
    displayName: "Big O Tires",
    labelKey: "bigO",
    swatch: {
      primary: "#c8102e",
      secondary: "#0a0a0a",
      accent: "#ffffff",
    },
    logos: {
      // White-on-transparent horizontal lockup (228×27 SVG, ~8.44:1) so the
      // wordmark reads cleanly on the red expanded-sidebar background.
      wordmark: "/brands/big-o/wordmark.svg",
      icon: "/brands/big-o/icon.png",
      invertOnDark: false,
    },
  },
  midas: {
    id: "midas",
    displayName: "Midas",
    labelKey: "midas",
    swatch: {
      primary: "#cd9e2f",
      secondary: "#0c1222",
      accent: "#f1c661",
    },
    logos: {
      wordmark: "/brands/midas/wordmark.svg",
      icon: "/brands/midas/icon.svg",
      invertOnDark: false,
      // Midas wordmark is a near-square yellow oval badge (~1.58:1) — fitting
      // it to width like AutoLeap's ~5:1 lockup makes it overflow the nav
      // slot height. Height-fit pins the badge to the slot height instead
      // and lets width auto-scale.
      wordmarkFit: "height",
    },
  },
  touchette: {
    id: "touchette",
    displayName: "Groupe Touchette",
    labelKey: "touchette",
    swatch: {
      primary: "#064a93",
      secondary: "#0c1222",
      accent: "#278eca",
    },
    logos: {
      // White-on-transparent horizontal wordmark (242×81 SVG, ~3:1) sized to
      // read cleanly on the Touchette navy-blue sidebar gradient.
      wordmark: "/brands/touchette/wordmark.svg",
      // White geometric "T" monogram (374×445 SVG) for the collapsed rail.
      icon: "/brands/touchette/icon.svg",
      invertOnDark: false,
      // Wordmark aspect (~3:1) is noticeably taller than AutoLeap's ~5:1
      // lockup — height-fit keeps it inside the nav slot height with width
      // auto-scaling, matching how Midas is rendered.
      wordmarkFit: "height",
    },
  },
  "ok-tire": {
    id: "ok-tire",
    displayName: "OK Tire",
    labelKey: "okTire",
    swatch: {
      // Scale base — surfaces as the small color dot in the settings menu.
      // The filled-CTA tone (#D5990F) is dimmer and reads muddy as a
      // standalone swatch, so we show the signature bright yellow here.
      primary: "#ffdc08",
      secondary: "#0c1222",
      accent: "#d5990f",
    },
    logos: {
      // Horizontal "OK TIRE" lockup (1017×206 SVG, ~4.94:1). Asset is
      // self-contained: black pill + yellow "OK" block + white "TIRE" panel
      // with black letters + black ®. Reads cleanly on the yellow sidebar
      // gradient without any sidebar-side color filter.
      wordmark: "/brands/ok-tire/wordmark.svg",
      // Collapsed mark (504×205 SVG, ~2.46:1): same "OK" pill-and-arrow
      // shape as the wordmark, minus the TIRE panel. Rendered as-is on the
      // yellow sidebar.
      icon: "/brands/ok-tire/icon.svg",
      invertOnDark: false,
      // Wordmark aspect (~4.94:1) is close to AutoLeap's ~5:1 lockup, but
      // height-fit keeps it centered in the nav slot at the same optical
      // weight as Big O / Midas / Touchette rather than stretching across.
      wordmarkFit: "height",
    },
  },
  napa: {
    id: "napa",
    displayName: "NAPA",
    labelKey: "napa",
    swatch: {
      // Brand navy — shown as the small color dot in the brand picker so
      // the swatch reads as "NAPA" at a glance (navy is the dominant
      // surface colour across their chrome). Accent is the complementary
      // yellow used for selections / tabs.
      primary: "#001589",
      secondary: "#0c1222",
      accent: "#ffc72d",
    },
    logos: {
      // Horizontal "NAPA / Auto Parts" lockup with hex badge (1662×657
      // SVG, ~2.53:1). Asset is self-contained — white hexagon body,
      // navy "NAPA" letters inside the hex, yellow hex outline, and
      // yellow "Auto Parts" wordmark — so it reads cleanly on the navy
      // sidebar gradient without any sidebar-side filter.
      wordmark: "/brands/napa/wordmark.svg",
      // Collapsed mark (386×341 SVG, ~1.13:1): just the hex badge (white
      // body, navy "NAPA" letters, yellow outline). Square enough to sit
      // centered in the collapsed rail at the same optical weight as the
      // other brand icons.
      icon: "/brands/napa/icon.svg",
      invertOnDark: false,
      // Wordmark aspect (~2.53:1) is noticeably taller than AutoLeap's
      // ~5:1 lockup; height-fit keeps the lockup inside the nav slot
      // height with width auto-scaling, matching Midas / Touchette.
      wordmarkFit: "height",
    },
  },
};

// ── Helpers ──────────────────────────────────────────

export function isBrandId(value: unknown): value is BrandId {
  return (
    typeof value === "string" &&
    (BRAND_IDS as readonly string[]).includes(value)
  );
}

export function getBrand(id: BrandId | string | null | undefined): BrandDefinition {
  if (id && isBrandId(id)) return BRANDS[id];
  return BRANDS[DEFAULT_BRAND_ID];
}
