interface UseMessagesParams {
  contactId: string;
  customerId: string;
  enabled?: boolean;
  limit?: number;
}

export function useMessages(_params: UseMessagesParams) {
  return {
    data: {
      records: [],
      metaData: { totalRecords: 0 },
      conversation: undefined,
    },
    isLoading: false,
    isError: false,
    error: null,
  };
}
