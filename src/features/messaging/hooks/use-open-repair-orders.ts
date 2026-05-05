"use client"; // Client: fetches a customer's open repair orders for the thread header

interface UseOpenRepairOrdersParams {
  customerId: string;
}

export interface OpenRepairOrderSummary {
  id: string;
  code: string | null;
}

export function useOpenRepairOrders(_params: UseOpenRepairOrdersParams) {
  return {
    data: [] as OpenRepairOrderSummary[],
    isLoading: false,
    isError: false,
    error: null,
  };
}
