/**
 * Technician design tokens aligned with Design Guidelines V1.2.
 *
 * Legacy keys are kept as aliases so existing components remain compatible
 * while the codebase is migrated incrementally.
 */
const baseTextStyle = {
  display: "text-3xl font-bold leading-[1.2] tracking-[-0.02em]",
  h1: "text-2xl font-bold leading-[1.3] tracking-[-0.015em]",
  h2: "text-xl font-semibold leading-[1.35] tracking-[-0.01em]",
  h3: "text-lg font-semibold leading-[1.4]",
  h4: "text-base font-semibold leading-[1.5]",
  body: "text-sm font-normal leading-[1.5]",
  bodyMedium: "text-sm font-medium leading-[1.5]",
  caption: "text-xs font-normal leading-[1.5] tracking-[0.01em]",
  label: "text-sm font-semibold leading-[1.5]",
  captionMedium: "text-xs font-medium leading-[1.5] tracking-[0.02em]",
} as const;

export const textStyle = baseTextStyle;

export const radius = {
  none: "rounded-none",
  xs: "rounded-[2px]",
  s: "rounded-[4px]",
  m: "rounded-lg",
  l: "rounded-xl",
  xl: "rounded-2xl",
  xxl: "rounded-[20px]",
  xxxl: "rounded-3xl",
  huge: "rounded-[32px]",
  full: "rounded-full",
} as const;

export const spacing = {
  none: 0,
  xxs: 4,
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  massive: 48,
  colossal: 64,
} as const;

export const stroke = {
  none: "border-0",
  xs: "border",
  s: "border",
  m: "border",
  l: "border",
  xl: "border",
  xxl: "border-2",
} as const;

/**
 * Color tokens.
 *
 * Every leaf value is a CSS `var(--color-*)` reference into the token
 * definitions in `src/app/globals.css`. That indirection is deliberate —
 * it means consuming these tokens (e.g. in Storybook swatches or inline
 * styles) lets the active `[data-brand]` and `.dark` cascade live-rebind
 * the resolved hex without any JS recomputation.
 *
 * Scope note: only scales this app actually customizes are enumerated
 * here. Tailwind defaults (`red-*`, `blue-*`, `pink-*`, …) compile to
 * `var(--color-red-500)` etc. too, but we do not re-export them from
 * this module because they are untouched by the brand cascade.
 */
export const colors = {
  /**
   * AutoLeap teal — re-skinned by `[data-brand="big-o"]` → red and
   * `[data-brand="midas"]` → gold via `--color-teal-*` overrides.
   * See BRAND_OVERRIDES below for the per-brand resolution map.
   */
  teal: {
    50: "var(--color-teal-50)",
    100: "var(--color-teal-100)",
    200: "var(--color-teal-200)",
    300: "var(--color-teal-300)",
    400: "var(--color-teal-400)",
    500: "var(--color-teal-500)",
    600: "var(--color-teal-600)",
    700: "var(--color-teal-700)",
    800: "var(--color-teal-800)",
    900: "var(--color-teal-900)",
    950: "var(--color-teal-950)",
  },
  /**
   * AutoLeap navy — only rebound under `[data-brand="big-o"].dark`
   * (navy → zinc). Brand-light passes navy through untouched.
   */
  navy: {
    500: "var(--color-navy-500)",
    600: "var(--color-navy-600)",
    700: "var(--color-navy-700)",
    800: "var(--color-navy-800)",
    900: "var(--color-navy-900)",
    950: "var(--color-navy-950)",
  },
  /**
   * Big O red — direct, opt-in scale (`bg-bigo-red-500`). Never
   * remapped by the brand cascade. Also drives the teal-* overrides
   * under `[data-brand="big-o"]`.
   */
  bigoRed: {
    50: "var(--color-bigo-red-50)",
    100: "var(--color-bigo-red-100)",
    200: "var(--color-bigo-red-200)",
    300: "var(--color-bigo-red-300)",
    400: "var(--color-bigo-red-400)",
    500: "var(--color-bigo-red-500)",
    600: "var(--color-bigo-red-600)",
    700: "var(--color-bigo-red-700)",
    800: "var(--color-bigo-red-800)",
    900: "var(--color-bigo-red-900)",
    950: "var(--color-bigo-red-950)",
  },
  /**
   * Midas gold — direct, opt-in scale (`bg-midas-gold-500`).
   * `pinnedDark` is the user-pinned brand-CTA tone sitting between
   * 600 and 700 on the scale; it drives `.btn-3d-primary` and the
   * `teal-700` override under `[data-brand="midas"]`.
   */
  midasGold: {
    50: "var(--color-midas-gold-50)",
    100: "var(--color-midas-gold-100)",
    200: "var(--color-midas-gold-200)",
    300: "var(--color-midas-gold-300)",
    400: "var(--color-midas-gold-400)",
    500: "var(--color-midas-gold-500)",
    600: "var(--color-midas-gold-600)",
    700: "var(--color-midas-gold-700)",
    800: "var(--color-midas-gold-800)",
    900: "var(--color-midas-gold-900)",
    950: "var(--color-midas-gold-950)",
    pinnedDark: "var(--color-midas-gold-pinned-dark)",
  },
  /**
   * Midas blue — direct, opt-in supporting scale (`bg-midas-blue-*`)
   * used by `.btn-3d-secondary` on Midas surfaces.
   */
  midasBlue: {
    50: "var(--color-midas-blue-50)",
    100: "var(--color-midas-blue-100)",
    200: "var(--color-midas-blue-200)",
    300: "var(--color-midas-blue-300)",
    400: "var(--color-midas-blue-400)",
    500: "var(--color-midas-blue-500)",
    600: "var(--color-midas-blue-600)",
    700: "var(--color-midas-blue-700)",
    800: "var(--color-midas-blue-800)",
    900: "var(--color-midas-blue-900)",
    950: "var(--color-midas-blue-950)",
  },
  /**
   * Page-level surface tokens. These are what `.dark` actually flips
   * (`:root` → `.dark` swap), and what each brand overrides to tint
   * the global page body.
   */
  surface: {
    background: "var(--background)",
    foreground: "var(--foreground)",
  },
  /**
   * Tremor semantic chart tokens. Flipped by `.dark` to the dark
   * Tremor palette. Brand overrides currently leave these alone.
   */
  tremor: {
    content: "var(--tremor-content)",
    contentSubtle: "var(--tremor-content-subtle)",
    contentEmphasis: "var(--tremor-content-emphasis)",
    contentStrong: "var(--tremor-content-strong)",
    contentInverted: "var(--tremor-content-inverted)",
    background: "var(--tremor-bg)",
    backgroundMuted: "var(--tremor-bg-muted)",
    backgroundSubtle: "var(--tremor-bg-subtle)",
    backgroundEmphasis: "var(--tremor-bg-emphasis)",
    border: "var(--tremor-border)",
    ring: "var(--tremor-ring)",
    brand: "var(--tremor-brand)",
    brandFaint: "var(--tremor-brand-faint)",
    brandMuted: "var(--tremor-brand-muted)",
    brandSubtle: "var(--tremor-brand-subtle)",
    brandEmphasis: "var(--tremor-brand-emphasis)",
    brandInverted: "var(--tremor-brand-inverted)",
  },
} as const;

export type ColorShade = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;
export type ColorScaleName = "teal" | "navy" | "bigoRed" | "midasGold" | "midasBlue";

/**
 * Static hex mirror of the per-brand `--color-teal-*` rebindings
 * declared in `src/app/globals.css` under `[data-brand="..."]`.
 *
 * Used by docs to render a "default / Big O / Midas" comparison table
 * without needing to resolve `getComputedStyle` for every brand.
 * Must be kept in sync with the CSS source — if you change the brand
 * cascade, update these literals too.
 */
export const BRAND_OVERRIDES = {
  teal: {
    default: {
      50: "#f0fdfa",
      100: "#ccfbf1",
      200: "#99f6e4",
      300: "#5eead4",
      400: "#14b8a6",
      500: "#14b8a6",
      600: "#0d9488",
      700: "#0e7169",
      800: "#0d5f59",
      900: "#134e4a",
      950: "#042f2e",
    },
    "big-o": {
      50: "#f8e7e8",
      100: "#efc4c5",
      200: "#e6a0a1",
      300: "#dd7d7e",
      400: "#d35a5b",
      500: "#c11315",
      600: "#c11315",
      700: "#96191a",
      800: "#6a0a0c",
      900: "#4d0808",
      950: "#300505",
    },
    midas: {
      50: "#fbf8f0",
      100: "#f7efda",
      200: "#f2e6c3",
      300: "#edddad",
      400: "#e9d497",
      500: "#e0c26b",
      600: "#e0c26b",
      700: "#cd9e2f",
      800: "#9c874a",
      900: "#594d2a",
      950: "#38301a",
    },
  },
  surface: {
    default: { background: "#f8fafc", foreground: "#0f172a" },
    "big-o": { background: "#fafafa", foreground: "#0a0a0a" },
    midas: { background: "#fefdf6", foreground: "#0a1f44" },
  },
} as const;
