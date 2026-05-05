"use client";

import { useEffect, useMemo, useRef, useState } from "react";

interface UseZplPreviewInput {
  zpl: string;
  widthInches: number;
  heightInches: number;
  enabled: boolean;
  dpmm?: number;
  debounceMs?: number;
}

interface UseZplPreviewResult {
  imageUrl: string | null;
  isLoading: boolean;
  error: string | null;
}

const DEFAULT_DEBOUNCE_MS = 500;

export function useZplPreview({
  zpl,
  widthInches,
  heightInches,
  enabled,
  dpmm = 8,
  debounceMs = DEFAULT_DEBOUNCE_MS,
}: UseZplPreviewInput): UseZplPreviewResult {
  const [debouncedRequest, setDebouncedRequest] = useState<{
    zpl: string;
    widthInches: number;
    heightInches: number;
    dpmm: number;
  } | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentObjectUrlRef = useRef<string | null>(null);

  const normalizedRequest = useMemo(() => {
    const normalizedZpl = zpl.trim();
    if (!enabled || !normalizedZpl) return null;
    if (!Number.isFinite(widthInches) || !Number.isFinite(heightInches) || widthInches <= 0 || heightInches <= 0) {
      return null;
    }

    return {
      zpl: normalizedZpl,
      widthInches,
      heightInches,
      dpmm,
    };
  }, [dpmm, enabled, heightInches, widthInches, zpl]);

  useEffect(() => {
    if (!normalizedRequest) {
      setDebouncedRequest(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    const timer = window.setTimeout(() => {
      setDebouncedRequest(normalizedRequest);
    }, debounceMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [debounceMs, normalizedRequest]);

  useEffect(() => {
    if (!debouncedRequest) return;

    const controller = new AbortController();
    let isCancelled = false;

    async function run() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/zpl-preview", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(debouncedRequest),
          signal: controller.signal,
        });

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { message?: string } | null;
          throw new Error(payload?.message || "Preview rendering failed.");
        }

        const blob = await response.blob();
        const nextUrl = URL.createObjectURL(blob);

        if (isCancelled) {
          URL.revokeObjectURL(nextUrl);
          return;
        }

        setImageUrl(nextUrl);
        if (currentObjectUrlRef.current) {
          URL.revokeObjectURL(currentObjectUrlRef.current);
        }
        currentObjectUrlRef.current = nextUrl;
      } catch (fetchError) {
        if (controller.signal.aborted || isCancelled) return;
        setError(fetchError instanceof Error ? fetchError.message : "Failed to render preview.");
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void run();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [debouncedRequest]);

  useEffect(() => {
    return () => {
      if (currentObjectUrlRef.current) {
        URL.revokeObjectURL(currentObjectUrlRef.current);
      }
    };
  }, []);

  return {
    imageUrl,
    isLoading,
    error,
  };
}
