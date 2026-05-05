"use client";

import { GlobalSearchOverlay } from "./global-search-overlay";

interface CustomerSearchPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CustomerSearchPalette = ({ open, onOpenChange }: CustomerSearchPaletteProps) => (
  <GlobalSearchOverlay onOpenChange={onOpenChange} open={open} />
);
