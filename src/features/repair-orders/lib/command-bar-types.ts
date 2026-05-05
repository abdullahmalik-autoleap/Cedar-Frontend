import type { ConcernCatalogSuggestion } from "./concern-catalog-suggestion-types";

export type CommandBarMode = "concerns" | "services" | "parts" | "labor" | "tire" | "other";

export interface CommandBarContext {
  selectedConcernId: string | null;
  focusedServiceId: string | null;
}

export interface CommandBarResult {
  id: string;
  kind: ConcernCatalogSuggestion["kind"] | "sublet";
  title: string;
  subtitle?: string;
  reason?: string;
  suggested?: boolean;
  suggestion?: ConcernCatalogSuggestion;
}
