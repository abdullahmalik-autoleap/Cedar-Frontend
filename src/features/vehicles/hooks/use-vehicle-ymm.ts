"use client";

import { useMemo } from "react";

interface UseVehicleYmmArgs {
  year: string;
  make: string;
  model: string;
  trim: string;
  engine: string;
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
}

const EMPTY_STRING_ARRAY: string[] = [];
const EMPTY_DRIVE_TYPES: { value: string }[] = [];

interface MockQueryResult<TData> {
  data: TData | undefined;
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
}

function makeMockQuery<TData>(data: TData): MockQueryResult<TData> {
  return { data, isLoading: false, isFetching: false, error: null };
}

export function useVehicleYmm({
  year: _year,
  make: _make,
  model: _model,
  trim: _trim,
  engine: _engine,
  companyId: _companyId,
  shopId: _shopId,
  locationLoading: _locationLoading,
}: UseVehicleYmmArgs) {
  const makesQuery = makeMockQuery(EMPTY_STRING_ARRAY);
  const modelsQuery = makeMockQuery(EMPTY_STRING_ARRAY);
  const trimsQuery = makeMockQuery(EMPTY_STRING_ARRAY);
  const enginesQuery = makeMockQuery(EMPTY_STRING_ARRAY);
  const driveTypesQuery = makeMockQuery(EMPTY_DRIVE_TYPES);

  return useMemo(
    () => ({
      makesQuery,
      modelsQuery,
      trimsQuery,
      enginesQuery,
      driveTypesQuery,
    }),
    [driveTypesQuery, enginesQuery, makesQuery, modelsQuery, trimsQuery]
  );
}
