"use client";

import type {
  VehicleDetail,
  VehicleFluidsResponse,
  VehicleOrderHistoryResponse,
  VinMileageResponse,
} from "../types";

const MOCK_DETAIL: VehicleDetail = {
  _id: "v-1",
  name: "2021 Toyota Camry LE",
  year: 2021,
  make: "Toyota",
  model: "Camry",
  trim: "LE",
  VIN: "4T1G11AK5MU123456",
  engine: "2.5L I4",
  licensePlateNo: "ABC 1234",
  isMotorConnected: false,
  isCarfaxConnected: false,
  isPartsTechConnected: false,
  ODM: [{ reading: 32150, readingDate: new Date().toISOString(), mileageMeasuringUnit: "miles" }],
};

const MOCK_FLUIDS: VehicleFluidsResponse = {
  fliudSpecs: [
    { name: "Engine Oil", specs: "0W-20 Full Synthetic" },
    { name: "Transmission Fluid", specs: "ATF WS" },
    { name: "Coolant", specs: "Toyota Super Long Life Coolant" },
    { name: "Brake Fluid", specs: "DOT 3" },
  ],
};

const MOCK_HISTORY: VehicleOrderHistoryResponse = {
  orders: {
    currentOwner: [
      {
        _id: "order-prev-1",
        code: "RO-987",
        customer: { fullName: "Sarah Williams", customerId: "cust-1" },
        total: { total: 245.50, grand: 275.37 },
        createdAt: new Date(Date.now() - 90 * 86400_000).toISOString(),
        services: [{ title: "Oil Change", serviceTotal: { total: 82 } }],
      },
    ],
  },
};

const MOCK_VIN_MILEAGE: VinMileageResponse = {
  VIN: "4T1G11AK5MU123456",
  mileage: "32150",
};

export function useVehicleDetail(_vehicleId: string | undefined) {
  return {
    data: MOCK_DETAIL,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_DETAIL }),
  };
}

export function useVehicleFluids(_vehicleId: string | undefined) {
  return {
    data: MOCK_FLUIDS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_FLUIDS }),
  };
}

export function useVehicleOrderHistory(_vehicleId: string | undefined) {
  return {
    data: MOCK_HISTORY,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_HISTORY }),
  };
}

export function useVinMileage(_estimateId: string | undefined) {
  return {
    data: MOCK_VIN_MILEAGE,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_VIN_MILEAGE }),
  };
}
