export function useUnreadCount() {
  return {
    data: { unreadCount: 0, records: [] },
    isLoading: false,
    isError: false,
    error: null,
  };
}
