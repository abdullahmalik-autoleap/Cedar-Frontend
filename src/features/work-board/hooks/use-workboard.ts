import { useMemo } from "react";

import type {
  WorkboardColumn,
  WorkboardEnhancedTag,
  WorkboardFilters,
  WorkboardTech,
} from "../types";
import { mergeWorkboardColumns } from "../types";

const MOCK_COLUMNS: WorkboardColumn[] = [
  {
    config: { _id: "col-1", name: "Waiting", order: 0, color: "#94A3B8" },
    orders: [],
    totalCount: 0,
    techFlagCount: 0,
    officeFlagCount: 0,
  },
  {
    config: { _id: "col-2", name: "In Progress", order: 1, color: "#0E7169" },
    orders: [],
    totalCount: 0,
    techFlagCount: 0,
    officeFlagCount: 0,
  },
  {
    config: { _id: "col-3", name: "Completed", order: 2, color: "#15803D" },
    orders: [],
    totalCount: 0,
    techFlagCount: 0,
    officeFlagCount: 0,
  },
];

const MOCK_TECHS: WorkboardTech[] = [];
const MOCK_TAGS: WorkboardEnhancedTag[] = [];

export function useWorkboard(_filters?: WorkboardFilters) {
  const columns = useMemo(() => MOCK_COLUMNS, []);

  function refetchAll() {
    // no-op in mock mode
  }

  return {
    columns,
    techs: MOCK_TECHS,
    tags: MOCK_TAGS,
    isLoading: false,
    isError: false,
    refetchAll,
  };
}
