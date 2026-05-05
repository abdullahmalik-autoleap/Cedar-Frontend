import type { ConversationFilter } from "../types";

export function useConversations(_filter: ConversationFilter, _search: string) {
  return {
    data: { records: [] },
    isLoading: false,
    isError: false,
    error: null,
  };
}
