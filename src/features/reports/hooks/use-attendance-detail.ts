"use client";

interface UseAttendanceDetailArgs {
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  statsParams: Record<string, unknown> | null;
  listParams: Record<string, unknown> | null;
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

const MOCK_MUTATION = {
  mutate: () => {},
  mutateAsync: () => Promise.resolve(undefined),
  isPending: false,
  isError: false,
  error: null,
  isSuccess: false,
  data: undefined,
  reset: () => {},
};

export function useAttendanceDetail(_args: UseAttendanceDetailArgs) {
  return {
    statsQuery: MOCK_QUERY,
    activeListQuery: MOCK_QUERY,
    deletedListQuery: MOCK_QUERY,
    techServicesQuery: MOCK_QUERY,
    overlapMutation: MOCK_MUTATION,
    updateEntryMutation: MOCK_MUTATION,
    addEntryMutation: MOCK_MUTATION,
  };
}
