/**
 * Message for a full-width table row when the list is empty, while keeping thead visible.
 * Returns null while loading or when an error is shown elsewhere.
 */
export function getCatalogListEmptyHint(options: {
  error: unknown;
  locationLoading: boolean;
  selectedShopId: string | null;
  ready: boolean;
  loading: boolean;
  recordCount: number;
  selectLocationMessage: string;
  loadErrorMessage: string;
  noResultsMessage: string;
}): string | null {
  if (options.error) return null;
  const tableLoading = options.locationLoading || (options.ready && options.loading);
  if (tableLoading) return null;
  if (!options.ready) {
    return options.locationLoading
      ? null
      : !options.selectedShopId
        ? options.selectLocationMessage
        : options.loadErrorMessage;
  }
  if (options.recordCount === 0) return options.noResultsMessage;
  return null;
}
