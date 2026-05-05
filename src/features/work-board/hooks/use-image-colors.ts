"use client";

import { useState, useEffect, useRef } from "react";

import type { WorkboardOrderCard } from "../types";

const SEARCH_RADIUS = 8;

const FALLBACK_COLORS = [
  "#3a3a3a", "#4a4a4a", "#2e2e2e", "#555555",
  "#333333", "#444444", "#3d3d3d", "#484848",
] as const;

function stableHash(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

async function fetchPalette(imgUrl: string): Promise<string[]> {
  const res = await fetch(
    `/api/image-palette?url=${encodeURIComponent(imgUrl)}`
  );
  if (!res.ok) return [];
  const data: { palette: string[] } = await res.json();
  return data.palette;
}

function findNearestPalette(
  index: number,
  palettes: Map<number, string[]>
): string[] | null {
  for (let r = 1; r <= SEARCH_RADIUS; r++) {
    const before = palettes.get(index - r);
    if (before) return before;
    const after = palettes.get(index + r);
    if (after) return after;
  }
  return null;
}

/**
 * Extracts dominant colors from vehicle images via a server-side BFF endpoint
 * (no CORS issues), then assigns proximity-based colors to placeholder tiles.
 */
export function useImageColors(
  orders: WorkboardOrderCard[]
): Map<string, string> {
  const [colorMap, setColorMap] = useState<Map<string, string>>(new Map());
  const cacheRef = useRef<Map<string, string[]>>(new Map());

  useEffect(() => {
    let cancelled = false;

    async function run() {
      const indexPalettes = new Map<number, string[]>();

      const uniqueUrls = new Set<string>();
      for (const order of orders) {
        if (order.vehicle?.imgUrl) uniqueUrls.add(order.vehicle.imgUrl);
      }

      const urlPalettes = new Map<string, string[]>();
      const tasks = [...uniqueUrls].map(async (url) => {
        const cached = cacheRef.current.get(url);
        if (cached) {
          urlPalettes.set(url, cached);
          return;
        }
        try {
          const palette = await fetchPalette(url);
          if (palette.length > 0) {
            cacheRef.current.set(url, palette);
            urlPalettes.set(url, palette);
          }
        } catch {
          // Server-side extraction failed for this URL
        }
      });

      await Promise.allSettled(tasks);
      if (cancelled) return;

      for (let i = 0; i < orders.length; i++) {
        const url = orders[i]!.vehicle?.imgUrl;
        if (url) {
          const palette = urlPalettes.get(url);
          if (palette) indexPalettes.set(i, palette);
        }
      }

      const next = new Map<string, string>();
      for (let i = 0; i < orders.length; i++) {
        const order = orders[i]!;
        if (order.vehicle?.imgUrl) continue;

        const nearby = findNearestPalette(i, indexPalettes);
        if (nearby && nearby.length > 0) {
          next.set(
            order.orderId,
            nearby[stableHash(order.orderId) % nearby.length]!
          );
        } else {
          next.set(
            order.orderId,
            FALLBACK_COLORS[stableHash(order.orderId) % FALLBACK_COLORS.length]!
          );
        }
      }

      setColorMap(next);
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [orders]);

  return colorMap;
}
