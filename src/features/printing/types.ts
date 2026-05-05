import type { TireStorageRecord } from "@/features/inventory/types";

export interface OilStickerServiceInterval {
  _id?: string;
  timeInMonths: string | number;
  distanceInMiles: string | number;
  distanceInKM: string | number;
}

export interface SavedOilSticker {
  _id: string;
  name?: string;
  stickerName?: string;
  default: boolean;
  prePrintedArea?: string;
  zplCodes?: string;
  stickerContent: {
    shopName?: string;
    shopAddress?: string;
    phoneNo?: string;
    serviceMessage?: string;
    isQRCodeEnabled?: boolean;
    actualUrlLink?: string;
    qrLink?: string;
  };
}

export interface OilStickerTemplateVariant {
  name: string;
  zplCode?: string;
  qrZplCode?: string;
}

export interface OilStickerSize {
  name: string;
  imageSize?: string;
  template: OilStickerTemplateVariant[];
}

export interface OilStickerSizesResponse {
  sizes: OilStickerSize[];
}

export interface AdvancedPrintOilStickerSettings {
  stickers?: SavedOilSticker[];
  serviceIntervals?: OilStickerServiceInterval[];
}

export interface OilStickerLocationAppSettingsResponse {
  appsettings: {
    printOilStickerSettings: {
      companyName?: string;
      companyPhone?: string;
      defaultStickerSize?: string;
      headerType?: string;
    };
    advancedPrintOilStickerSettings?: {
      printOilStickerSettings?: AdvancedPrintOilStickerSettings;
    };
    mileageMeasuringUnit?: string;
  };
}

export interface UpdateOilStickerSettingsBody {
  settings: {
    advancedPrintOilStickerSettings: {
      printOilStickerSettings: AdvancedPrintOilStickerSettings;
    };
  };
}

export type StickerTemplate = "oil_change" | "tire_storage";

export interface OilChangeStickerValues {
  shopName: string;
  shopPhone: string;
  nextDate: string;
  nextMileage: string;
  oilType: string;
}

export interface TireStorageStickerValues {
  shopName: string;
  customerName: string;
  vehicle: string;
  tireDescription: string;
  storageLocation: string;
  dateStored: string;
  pickupDate: string;
  barcodeData: string;
}

export interface PrintStickerDialogSeed {
  oilChange?: Partial<OilChangeStickerValues>;
  tireStorage?: Partial<TireStorageStickerValues>;
}

export interface OilStickerFormServiceInterval {
  id: string;
  timeInMonths: string;
  distanceInMiles: string;
  distanceInKM: string;
}

export interface OilStickerSettingsForm {
  companyName: string;
  companyPhone: string;
  shopAddress: string;
  serviceMessage: string;
  defaultStickerSize: string;
  mileageMeasuringUnit: "km" | "mi";
  headerType: string;
  isQRCodeEnabled: boolean;
  selectedStickerId: string;
  stickers: SavedOilSticker[];
  serviceIntervals: OilStickerFormServiceInterval[];
  advanced: AdvancedPrintOilStickerSettings;
}

export function buildTireStorageSeed(record: TireStorageRecord): TireStorageStickerValues {
  return {
    shopName: "",
    customerName: record.customer?.displayName ?? "",
    vehicle: record.vehicle?.name ?? "",
    tireDescription:
      [record.title, record.brand, record.model, record.size].filter(Boolean).join(" | ") || "",
    storageLocation:
      record.locations
        .map((location) => location.name)
        .filter((name): name is string => Boolean(name))
        .join(", ") || "",
    dateStored: record.dateOfStorage?.slice(0, 10) ?? "",
    pickupDate: "",
    barcodeData: record._id,
  };
}

function coerceDistance(value: string | number | undefined): string {
  if (value == null) return "";
  return String(value);
}

export function buildOilStickerSettingsForm(
  settings: OilStickerLocationAppSettingsResponse
): OilStickerSettingsForm | null {
  const advanced = settings.appsettings.advancedPrintOilStickerSettings?.printOilStickerSettings;
  if (!advanced) return null;

  const stickers = advanced.stickers ?? [];
  const defaultSticker = stickers.find((item) => item.default) ?? stickers[0];
  const stickerContent = defaultSticker?.stickerContent;

  const intervals = (advanced.serviceIntervals ?? []).map((interval) => ({
    id: interval._id ?? crypto.randomUUID(),
    timeInMonths: coerceDistance(interval.timeInMonths),
    distanceInMiles: coerceDistance(interval.distanceInMiles),
    distanceInKM: coerceDistance(interval.distanceInKM),
  }));

  return {
    companyName: settings.appsettings.printOilStickerSettings.companyName ?? stickerContent?.shopName ?? "",
    companyPhone: settings.appsettings.printOilStickerSettings.companyPhone ?? stickerContent?.phoneNo ?? "",
    shopAddress: stickerContent?.shopAddress ?? "",
    serviceMessage: stickerContent?.serviceMessage ?? "NEXT SERVICE DUE",
    defaultStickerSize:
      settings.appsettings.printOilStickerSettings.defaultStickerSize ?? defaultSticker?.name ?? "2 x 1",
    mileageMeasuringUnit: settings.appsettings.mileageMeasuringUnit === "mi" ? "mi" : "km",
    headerType: settings.appsettings.printOilStickerSettings.headerType ?? "default",
    isQRCodeEnabled: Boolean(stickerContent?.isQRCodeEnabled),
    selectedStickerId: defaultSticker?._id ?? "",
    stickers,
    serviceIntervals: intervals,
    advanced,
  };
}

export function buildOilStickerSettingsUpdateBody(form: OilStickerSettingsForm): UpdateOilStickerSettingsBody {
  const selectedStickerId =
    form.selectedStickerId || form.stickers.find((sticker) => sticker.default)?._id || form.stickers[0]?._id;

  const stickers = form.stickers.map((sticker) => {
    const isSelected = sticker._id === selectedStickerId;
    if (!isSelected) {
      return {
        ...sticker,
        default: false,
      };
    }

    return {
      ...sticker,
      default: true,
      stickerContent: {
        ...sticker.stickerContent,
        shopName: form.companyName,
        shopAddress: form.shopAddress,
        phoneNo: form.companyPhone,
        serviceMessage: form.serviceMessage,
        isQRCodeEnabled: form.isQRCodeEnabled,
      },
    };
  });

  const serviceIntervals: OilStickerServiceInterval[] = form.serviceIntervals.map((interval) => ({
    timeInMonths: interval.timeInMonths,
    distanceInMiles: interval.distanceInMiles,
    distanceInKM: interval.distanceInKM,
  }));

  return {
    settings: {
      advancedPrintOilStickerSettings: {
        printOilStickerSettings: {
          ...form.advanced,
          stickers,
          serviceIntervals,
        },
      },
    },
  };
}
