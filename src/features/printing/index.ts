/**
 * Printing feature: sticker-focused workflows for local label printers.
 * Public API exposes dialog components and print helpers.
 */
export { PrintStickerDialog } from "./components/print-sticker-dialog";
export { OilStickerSettingsScreen } from "./components/oil-sticker-settings-screen";
export { PrinterStatusIndicator } from "./components/printer-status-indicator";
export { ZplStickerPreview } from "./components/zpl-sticker-preview";
export { usePrintAgent } from "./hooks/use-print-agent";
export { useOilStickerSettings, useOilStickerPrinters, useUpdateOilStickerSettings } from "./hooks/use-oil-sticker-settings";
export { useOilStickerSizes } from "./hooks/use-oil-sticker-sizes";
export { buildTireStorageSeed } from "./types";
export type {
  OilStickerFormServiceInterval,
  OilStickerSettingsForm,
  OilChangeStickerValues,
  PrintStickerDialogSeed,
  StickerTemplate,
  TireStorageStickerValues,
} from "./types";
