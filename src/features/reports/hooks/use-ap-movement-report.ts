"use client";

export type ApMovementTab = "stats" | "sales" | "purchases" | "returns" | "adjustments" | "stock-transfers";

interface UseApMovementArgs {
  body: Record<string, unknown> | null;
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  activeTab: ApMovementTab;
}

const MOCK_QUERY = {
  data: undefined,
  isLoading: false,
  isError: false,
  error: null,
  refetch: () => Promise.resolve({ data: undefined }),
  isSuccess: true,
  isFetching: false,
};

export function useApMovementReport(_args: UseApMovementArgs) {
  return {
    statsQ: MOCK_QUERY,
    salesQ: MOCK_QUERY,
    purchaseQ: MOCK_QUERY,
    returnQ: MOCK_QUERY,
    adjustmentQ: MOCK_QUERY,
    transferQ: MOCK_QUERY,
  };
}
