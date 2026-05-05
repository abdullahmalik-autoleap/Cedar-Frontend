export function useOpenCount() {
  return {
    data: { count: 0 },
    isLoading: false,
    isError: false,
    error: null,
  };
}
