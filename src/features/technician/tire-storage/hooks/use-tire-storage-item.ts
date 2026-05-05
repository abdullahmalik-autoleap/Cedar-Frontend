"use client";

import type { TireStorageItem } from "../types";

const MOCK_ITEM: TireStorageItem = {
  _id: "ts-1",
  shopId: "shop-1",
  type: "tireStorage",
  title: "Winter Tire Set",
  titleFR: "Ensemble de pneus d'hiver",
  brand: "Michelin",
  model: "X-Ice Snow",
  size: "215/55R17",
  seasonality: "winter",
  count: 4,
  category: { name: "Tire Storage", categoryId: "cat-ts" },
  customer: { customerId: "cust-1", fullName: "Sarah Williams", displayName: "Sarah Williams" },
  vehicle: { vehicleId: "v-1", name: "2021 Toyota Camry LE" },
  storageRO: { orderId: "order-1", code: "RO-1042" },
  tiresInfo: [],
  isInStorage: true,
  isReturned: false,
  isTireStorageRemoved: false,
  tireStorageStatus: "stored",
  tireStorageTemplateId: "tmpl-1",
  dateOfStorage: new Date().toISOString(),
  description: "Customer winter tire set",
  descriptionFR: "Ensemble de pneus d'hiver du client",
};

export function useTireStorageItem(_itemId: string | undefined) {
  return {
    data: MOCK_ITEM,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_ITEM }),
  };
}
