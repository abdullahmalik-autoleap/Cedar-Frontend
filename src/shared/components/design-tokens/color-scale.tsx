import { ColorSwatch } from "./color-swatch";

// ── Types ────────────────────────────────────────────

interface ColorScaleProps {
  /**
   * Tailwind-style scale name — drives both the `bg-${colorName}-${shade}`
   * copy string and the label rendered on each swatch.
   * Use the kebab-case form here (e.g. `bigo-red`, `midas-gold`) so the
   * derived Tailwind class matches the utility that actually exists.
   */
  colorName: string;
  /** Token scale object — keys are shades, values are hex or CSS var refs. */
  colorScale: Readonly<Record<number | string, string>>;
  /** Which shades to render, in display order. */
  shades: ReadonlyArray<number>;
}

// ── Component ────────────────────────────────────────

/**
 * Auto-fill grid of `ColorSwatch` tiles — one per shade. Absent shades
 * (i.e. `colorScale[shade]` is falsy) are skipped silently so a caller
 * can pass a "standard" 50→950 shade list even to scales that only
 * define a subset (e.g. `navy` starts at 500).
 */
export function ColorScale({ colorName, colorScale, shades }: ColorScaleProps) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: "16px",
        marginBottom: "32px",
      }}
    >
      {shades.map((shade) => {
        const colorValue = colorScale[shade];
        if (!colorValue) return null;

        const tailwindClass = `bg-${colorName}-${shade}`;
        const displayName = `${colorName}-${shade}`;

        return (
          <ColorSwatch
            key={shade}
            colorName={displayName}
            colorValue={colorValue}
            tailwindClass={tailwindClass}
          />
        );
      })}
    </div>
  );
}
