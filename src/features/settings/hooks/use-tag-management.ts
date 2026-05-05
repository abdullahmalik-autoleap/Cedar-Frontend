"use client";

import { useMemo } from "react";

import {
  buildTagManagementRows,
  TagManagementFamily,
  type TagManagementFamily as TagManagementFamilyType,
  type TagManagementRow,
} from "../lib/tag-management-model";

interface TagMutationInput {
  family: TagManagementFamilyType;
  name: string;
  color?: string;
}

interface TagUpdateInput {
  row: TagManagementRow;
  name: string;
  color?: string;
}

const MOCK_ROWS = buildTagManagementRows({
  workboardTags: [
    {
      _id: "mock-wb-1",
      name: "Diagnostics",
      type: "enhancedTag",
      tagCategory: "service",
      color: "#0E7169",
      iconId: "wrench",
      icon: "wrench",
      isFavorite: true,
    },
  ],
  customerTags: [{ _id: "mock-cust-1", name: "Fleet", color: "#334155", type: "customer" }],
  vehicleTags: [{ _id: "mock-veh-1", name: "SUV", color: "#64748B", type: "vehicle" }],
  catalogTags: [{ _id: "mock-cat-1", name: "Maintenance", type: "catalog" }],
  priorityTags: [{ _id: "mock-pri-1", name: "High", color: "#ef4444", order: 1, type: "priority" }],
  appointmentColors: [{ _id: "mock-ac-1", label: "Drop-off", value: "#00ff00" }],
});

const noop = () => {};

export function useTagManagement(
  _selectedCompanyId: string | null,
  _selectedShopId: string | null,
  _locationLoading: boolean
) {
  const rows = useMemo(() => MOCK_ROWS, []);

  return {
    rows,
    loading: false,
    error: undefined as Error | undefined,
    createMutation: {
      mutate: noop as (payload: TagMutationInput) => void,
      mutateAsync: noop as (payload: TagMutationInput) => Promise<void>,
      isPending: false,
      isError: false,
      error: null as Error | null,
      reset: noop,
    },
    updateMutation: {
      mutate: noop as (payload: TagUpdateInput) => void,
      mutateAsync: noop as (payload: TagUpdateInput) => Promise<void>,
      isPending: false,
      isError: false,
      error: null as Error | null,
      reset: noop,
    },
    archiveMutation: {
      mutate: noop as (row: TagManagementRow) => void,
      mutateAsync: noop as (row: TagManagementRow) => Promise<void>,
      isPending: false,
      isError: false,
      error: null as Error | null,
      reset: noop,
    },
    invalidateAllTagConsumers: noop,
  };
}
