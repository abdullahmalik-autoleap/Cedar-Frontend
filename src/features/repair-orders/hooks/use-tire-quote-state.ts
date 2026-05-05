"use client";

import { useMemo, useReducer } from "react";

import type {
  CatalogServiceLineItem,
  CatalogServiceRow,
  NormalizedTireRecord,
  TireLookupSizeOption,
} from "../lib/mock-types";

export type TireQuoteStep = "size" | "results" | "addons";

export interface TireQuoteCustomSize {
  tireWidth: string;
  tireProfile: string;
  tireSize: string;
}

export interface TireQuoteSelectedTire {
  record: NormalizedTireRecord;
  quantity: number;
}

export interface TireQuoteSelectedAddOn {
  service: CatalogServiceRow;
  enabled: boolean;
  items: CatalogServiceLineItem[];
  selectedItemKeys: string[];
}

interface TireQuoteState {
  step: TireQuoteStep;
  selectedSize: TireLookupSizeOption | null;
  customSize: TireQuoteCustomSize;
  selectedTires: TireQuoteSelectedTire[];
  selectedAddOns: TireQuoteSelectedAddOn[];
}

type TireQuoteAction =
  | { type: "setStep"; step: TireQuoteStep }
  | { type: "setSelectedSize"; size: TireLookupSizeOption | null }
  | { type: "setCustomSize"; size: TireQuoteCustomSize }
  | { type: "setSelectedAddOns"; services: CatalogServiceRow[] }
  | { type: "toggleTire"; record: NormalizedTireRecord; defaultQuantity?: number }
  | { type: "setTireQuantity"; key: string; quantity: number }
  | { type: "toggleAddOnService"; serviceId: string }
  | { type: "toggleAddOnItem"; serviceId: string; itemId: string }
  | { type: "reset" };

const INITIAL_STATE: TireQuoteState = {
  step: "size",
  selectedSize: null,
  customSize: {
    tireWidth: "",
    tireProfile: "",
    tireSize: "",
  },
  selectedTires: [],
  selectedAddOns: [],
};

function getRecordKey(record: NormalizedTireRecord): string {
  return `${record.source}:${record.sourceId}`;
}

function getCatalogItemKey(item: CatalogServiceLineItem): string {
  if (typeof item.itemId === "string" && item.itemId.length > 0) return item.itemId;
  return `${item.type}:${item.title}`;
}

function isCatalogServiceLineItem(item: unknown): item is CatalogServiceLineItem {
  return (
    item != null &&
    typeof item === "object" &&
    "itemId" in item &&
    "title" in item &&
    "type" in item &&
    typeof (item as { itemId: unknown }).itemId === "string" &&
    typeof (item as { title: unknown }).title === "string" &&
    typeof (item as { type: unknown }).type === "string"
  );
}

function toServiceLineItems(service: CatalogServiceRow): CatalogServiceLineItem[] {
  if (!Array.isArray(service.items)) return [];
  const items = service.items as unknown[];
  return items.filter(isCatalogServiceLineItem);
}

function tireQuoteReducer(state: TireQuoteState, action: TireQuoteAction): TireQuoteState {
  switch (action.type) {
    case "setStep":
      return { ...state, step: action.step };
    case "setSelectedSize":
      return { ...state, selectedSize: action.size };
    case "setCustomSize":
      return { ...state, customSize: action.size };
    case "setSelectedAddOns":
      return {
        ...state,
        selectedAddOns: action.services.map((service) => ({
          service,
          enabled: Boolean((service as { qtqDefault?: boolean }).qtqDefault),
          items: toServiceLineItems(service),
          selectedItemKeys: toServiceLineItems(service).map((item) => getCatalogItemKey(item)),
        })),
      };
    case "toggleTire": {
      const key = getRecordKey(action.record);
      const existing = state.selectedTires.find((item) => getRecordKey(item.record) === key);
      if (existing) {
        return {
          ...state,
          selectedTires: state.selectedTires.filter((item) => getRecordKey(item.record) !== key),
        };
      }
      return {
        ...state,
        selectedTires: [
          ...state.selectedTires,
          { record: action.record, quantity: action.defaultQuantity ?? 4 },
        ],
      };
    }
    case "setTireQuantity":
      return {
        ...state,
        selectedTires: state.selectedTires.map((item) =>
          getRecordKey(item.record) === action.key
            ? { ...item, quantity: Math.max(1, action.quantity) }
            : item
        ),
      };
    case "toggleAddOnService":
      return {
        ...state,
        selectedAddOns: state.selectedAddOns.map((entry) =>
          entry.service._id === action.serviceId ? { ...entry, enabled: !entry.enabled } : entry
        ),
      };
    case "toggleAddOnItem":
      return {
        ...state,
        selectedAddOns: state.selectedAddOns.map((entry) => {
          if (entry.service._id !== action.serviceId) return entry;
          const exists = entry.selectedItemKeys.includes(action.itemId);
          const selectedItemKeys = exists
            ? entry.selectedItemKeys.filter((key) => key !== action.itemId)
            : [...entry.selectedItemKeys, action.itemId];
          return {
            ...entry,
            selectedItemKeys,
          };
        }),
      };
    case "reset":
      return INITIAL_STATE;
    default:
      return state;
  }
}

export function useTireQuoteState() {
  const [state, dispatch] = useReducer(tireQuoteReducer, INITIAL_STATE);

  const totals = useMemo(() => {
    const tireTotal = state.selectedTires.reduce((sum, selected) => {
      const unit = typeof selected.record.price === "number" ? selected.record.price : 0;
      return sum + unit * selected.quantity;
    }, 0);

    const addOnTotal = state.selectedAddOns.reduce((sum, addOn) => {
      if (!addOn.enabled) return sum;
      const serviceSum = addOn.items.reduce((inner, item) => {
        if (!addOn.selectedItemKeys.includes(getCatalogItemKey(item))) return inner;
        const count = typeof item.count === "number" && item.count > 0 ? item.count : 1;
        const price = typeof item.price === "number" ? item.price : 0;
        return inner + count * price;
      }, 0);
      return sum + serviceSum;
    }, 0);

    return {
      tireTotal,
      addOnTotal,
      grandTotal: tireTotal + addOnTotal,
      selectedTireCount: state.selectedTires.reduce((sum, tire) => sum + tire.quantity, 0),
    };
  }, [state.selectedAddOns, state.selectedTires]);

  return {
    state,
    totals,
    dispatch,
    getRecordKey,
    getCatalogItemKey,
  };
}
