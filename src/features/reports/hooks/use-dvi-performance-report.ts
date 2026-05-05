"use client";

import { useCallback, useReducer } from "react";

import { useReportsRange } from "./use-reports-range";

type DviSortField = string;
type DviSortOrder = "asc" | "desc";

interface DviFilterState {
  search: string;
  mechanicIds: string[];
  includeUnassigned: boolean;
  requiredOnly: boolean;
  mediaRequiredOnly: boolean;
  recommendationRateMin: number | undefined;
  recommendationRateMax: number | undefined;
  sort: DviSortField;
  order: DviSortOrder;
}

type DviFilterAction =
  | { type: "SET_SEARCH"; value: string }
  | { type: "TOGGLE_MECHANIC"; id: string }
  | { type: "SET_INCLUDE_UNASSIGNED"; value: boolean }
  | { type: "TOGGLE_REQUIRED_ONLY" }
  | { type: "TOGGLE_MEDIA_REQUIRED_ONLY" }
  | { type: "SET_RATE_BAND"; min: number | undefined; max: number | undefined }
  | { type: "SET_SORT"; sort: DviSortField; order: DviSortOrder }
  | { type: "CLEAR_FILTERS" };

const DEFAULT_FILTER_STATE: DviFilterState = {
  search: "",
  mechanicIds: [],
  includeUnassigned: true,
  requiredOnly: false,
  mediaRequiredOnly: false,
  recommendationRateMin: undefined,
  recommendationRateMax: undefined,
  sort: "template",
  order: "asc",
};

function filterReducer(state: DviFilterState, action: DviFilterAction): DviFilterState {
  switch (action.type) {
    case "SET_SEARCH":
      return { ...state, search: action.value };
    case "TOGGLE_MECHANIC": {
      const existing = state.mechanicIds.includes(action.id);
      return {
        ...state,
        mechanicIds: existing
          ? state.mechanicIds.filter((id) => id !== action.id)
          : [...state.mechanicIds, action.id],
      };
    }
    case "SET_INCLUDE_UNASSIGNED":
      return { ...state, includeUnassigned: action.value };
    case "TOGGLE_REQUIRED_ONLY":
      return { ...state, requiredOnly: !state.requiredOnly };
    case "TOGGLE_MEDIA_REQUIRED_ONLY":
      return { ...state, mediaRequiredOnly: !state.mediaRequiredOnly };
    case "SET_RATE_BAND":
      return {
        ...state,
        recommendationRateMin: action.min,
        recommendationRateMax: action.max,
      };
    case "SET_SORT":
      return { ...state, sort: action.sort, order: action.order };
    case "CLEAR_FILTERS":
      return { ...DEFAULT_FILTER_STATE, sort: state.sort, order: state.order };
    default:
      return state;
  }
}

interface DviReportOptions {
  useMockData?: boolean;
}

const MOCK_QUERY = {
  data: undefined,
  isLoading: false,
  isError: false,
  error: null,
  isSuccess: true,
  isFetching: false,
  refetch: () => Promise.resolve({ data: undefined }),
};

export function useDviPerformanceReport(
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean,
  _options: DviReportOptions = {}
) {
  useReportsRange();

  const [filters, dispatch] = useReducer(filterReducer, DEFAULT_FILTER_STATE);

  const activeFilterCount = [
    filters.search !== "",
    filters.mechanicIds.length > 0,
    !filters.includeUnassigned,
    filters.requiredOnly,
    filters.mediaRequiredOnly,
    filters.recommendationRateMin !== undefined || filters.recommendationRateMax !== undefined,
  ].filter(Boolean).length;

  const setSearch = useCallback((value: string) => dispatch({ type: "SET_SEARCH", value }), []);
  const toggleMechanic = useCallback((id: string) => dispatch({ type: "TOGGLE_MECHANIC", id }), []);
  const setIncludeUnassigned = useCallback(
    (value: boolean) => dispatch({ type: "SET_INCLUDE_UNASSIGNED", value }),
    []
  );
  const toggleRequiredOnly = useCallback(() => dispatch({ type: "TOGGLE_REQUIRED_ONLY" }), []);
  const toggleMediaRequiredOnly = useCallback(() => dispatch({ type: "TOGGLE_MEDIA_REQUIRED_ONLY" }), []);
  const setRateBand = useCallback(
    (min: number | undefined, max: number | undefined) =>
      dispatch({ type: "SET_RATE_BAND", min, max }),
    []
  );
  const setSort = useCallback(
    (sort: DviSortField, order: DviSortOrder) => dispatch({ type: "SET_SORT", sort, order }),
    []
  );
  const clearFilters = useCallback(() => dispatch({ type: "CLEAR_FILTERS" }), []);

  return {
    heatmapQuery: MOCK_QUERY,
    aggregateQuery: MOCK_QUERY,
    hasFullData: false,
    isLoading: false,
    error: null,
    summary: null,
    mechanics: [],
    categories: [],
    itemRows: [],
    outliers: [],
    dataQuality: null,
    filters,
    activeFilterCount,
    setSearch,
    toggleMechanic,
    setIncludeUnassigned,
    toggleRequiredOnly,
    toggleMediaRequiredOnly,
    setRateBand,
    setSort,
    clearFilters,
    currentBody: null,
  };
}
