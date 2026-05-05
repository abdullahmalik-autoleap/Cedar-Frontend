"use client"; // Client: resolves `getComputedStyle` + reacts to brand/dark toolbar toggles

import { useEffect, useRef, useState } from "react";

// ── Types ────────────────────────────────────────────

interface ColorSwatchProps {
  /** Label shown both inside the preview tile and in the info section (e.g. `teal-700`). */
  colorName: string;
  /**
   * CSS value the preview paints with. Accepts either a hex literal
   * (`#0e7169`) or a CSS variable reference (`var(--color-teal-700)`).
   * When a `var(...)` is passed, the component resolves it to its live
   * hex via `getComputedStyle` and re-resolves on brand/dark toolbar
   * changes so the info label stays accurate.
   */
  colorValue: string;
  /** Tailwind class that maps to the same token — copied on click (e.g. `bg-teal-700`). */
  tailwindClass: string;
  /**
   * Force the overlay label's foreground color. When omitted, the text
   * color is chosen per-tile based on the brightness of the resolved
   * hex (dark text on light fills, white text on dark fills).
   */
  textColor?: string;
}

// ── Helpers ──────────────────────────────────────────

/**
 * `getComputedStyle` returns `rgb(r, g, b)` / `rgba(r, g, b, a)` for color
 * properties regardless of how the author wrote the value. Normalize to
 * uppercase `#RRGGBB` so the info label reads like the source CSS.
 */
function rgbToHex(rgbString: string): string {
  const match = rgbString.match(
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*[\d.]+\s*)?\)/,
  );
  if (!match) return rgbString;
  const [, r, g, b] = match;
  if (r === undefined || g === undefined || b === undefined) return rgbString;
  const toHex = (n: string) => Number(n).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * Pick a readable foreground for an overlay label sitting on a filled
 * tile. Uses the standard W3C luma weighting (`0.299R + 0.587G + 0.114B`)
 * and flips at midpoint. Returns null when the input isn't a `#RRGGBB`
 * literal so callers can fall back to an explicit prop.
 */
function readableTextColor(hex: string): string | null {
  const match = hex.match(/^#([0-9a-f]{6})$/i);
  if (!match) return null;
  const [, hex6] = match;
  if (hex6 === undefined) return null;
  const r = parseInt(hex6.slice(0, 2), 16);
  const g = parseInt(hex6.slice(2, 4), 16);
  const b = parseInt(hex6.slice(4, 6), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 128 ? "#000000" : "#FFFFFF";
}

// ── Component ────────────────────────────────────────

/**
 * Renders a design-token color as a preview card:
 *
 *   ┌────────────────────┐
 *   │   colorName        │  ← 120px filled preview with overlay label
 *   ├────────────────────┤
 *   │  colorName         │
 *   │  #RRGGBB           │  ← resolved hex (live-updates with cascade)
 *   │  bg-token-shade    │  ← Tailwind class (click-to-copy)
 *   └────────────────────┘
 *
 * The preview paints via `style.backgroundColor = colorValue`, so when
 * the surrounding page flips `[data-brand]` or `.dark`, both the fill
 * and the hex label re-render automatically without remounting.
 */
export function ColorSwatch({
  colorName,
  colorValue,
  tailwindClass,
  textColor,
}: ColorSwatchProps) {
  const previewRef = useRef<HTMLDivElement>(null);
  const [resolvedHex, setResolvedHex] = useState<string>(colorValue);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;

    const update = () => {
      const computed = getComputedStyle(el).backgroundColor;
      setResolvedHex(rgbToHex(computed));
    };

    update();

    // Watch `<html>` for `class` / `data-brand` flips (Storybook theme +
    // brand toolbars both target the root element) so the displayed hex
    // tracks whatever cascade is currently active.
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-brand"],
    });

    return () => observer.disconnect();
  }, [colorValue]);

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(tailwindClass);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const overlayColor = textColor ?? readableTextColor(resolvedHex) ?? "#FFFFFF";

  return (
    <div
      onClick={handleClick}
      style={{
        cursor: "pointer",
        borderRadius: "8px",
        overflow: "hidden",
        border: "1px solid #E5E7EB",
        transition: "all 0.2s ease",
        background: "white",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div
        ref={previewRef}
        style={{
          backgroundColor: colorValue,
          color: overlayColor,
          width: "100%",
          height: "120px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <span style={{ fontSize: "12px", fontWeight: 600 }}>{colorName}</span>
        {copied ? (
          <div
            style={{
              position: "absolute",
              top: "8px",
              right: "8px",
              background: "rgba(0, 0, 0, 0.8)",
              color: "white",
              padding: "6px 12px",
              borderRadius: "4px",
              fontSize: "12px",
              fontWeight: 500,
              pointerEvents: "none",
            }}
          >
            Copied!
          </div>
        ) : null}
      </div>
      <div style={{ padding: "12px", background: "white" }}>
        <div
          style={{
            fontSize: "14px",
            fontWeight: 600,
            color: "#1F2937",
            marginBottom: "4px",
          }}
        >
          {colorName}
        </div>
        <div
          style={{
            fontSize: "12px",
            color: "#6B7280",
            fontFamily: "Monaco, Menlo, 'Courier New', monospace",
            marginBottom: "4px",
          }}
        >
          {resolvedHex}
        </div>
        <div
          style={{
            fontSize: "11px",
            color: "#01C3A1",
            fontFamily: "Monaco, Menlo, 'Courier New', monospace",
            fontWeight: 500,
          }}
        >
          {tailwindClass}
        </div>
      </div>
    </div>
  );
}
