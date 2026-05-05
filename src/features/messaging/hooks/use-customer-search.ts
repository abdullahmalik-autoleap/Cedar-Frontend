/**
 * Searches customers by name or phone, used when composing a new SMS conversation.
 * Stubbed to return empty results — no backend available.
 */
export function useCustomerSearch(_query: string) {
  return {
    data: { customers: [] },
    isLoading: false,
    isFetching: false,
    isError: false,
    error: null,
  };
}
