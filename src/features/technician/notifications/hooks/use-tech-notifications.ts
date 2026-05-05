"use client";

import { useCallback } from "react";

import type {
  TechNotificationListResponse,
  UnreadNotificationResponse,
} from "../../types";

const MOCK_NOTIFICATIONS: TechNotificationListResponse = {
  records: [
    {
      _id: "notif-1",
      title: "New Job Assigned",
      text: "RO-1042 has been assigned to you",
      heading: "Job Assignment",
      entityAction: "assigned",
      isSeen: false,
      isAlert: false,
      createdAt: new Date(Date.now() - 600_000).toISOString(),
    },
    {
      _id: "notif-2",
      title: "Parts Arrived",
      text: "Parts for RO-1043 are now in stock",
      heading: "Parts Update",
      entityAction: "updated",
      isSeen: true,
      isAlert: false,
      createdAt: new Date(Date.now() - 3600_000).toISOString(),
    },
  ],
  metaData: { totalRecords: 2 },
};

const MOCK_UNREAD: UnreadNotificationResponse = {
  unreadCount: 1,
};

export function useTechNotifications() {
  return {
    data: { pages: [MOCK_NOTIFICATIONS], pageParams: [0] },
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    fetchNextPage: async () => {},
    hasNextPage: false,
    isFetchingNextPage: false,
  };
}

export function useTechUnreadCount() {
  return {
    data: MOCK_UNREAD,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_UNREAD }),
  };
}

export function useMarkNotificationsRead() {
  const mutate = useCallback((_ids: string[]) => {}, []);
  return {
    mutate,
    mutateAsync: async (_ids: string[]) => {},
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };
}

export function useMarkAllNotificationsRead() {
  const mutate = useCallback(() => {}, []);
  return {
    mutate,
    mutateAsync: async () => {},
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };
}
