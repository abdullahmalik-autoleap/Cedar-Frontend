"use client";

import { useState } from "react";

import type { CreateVehiclePayload, CreateVehicleResponse, VehicleLookupRecord, VehicleStateOption } from "@/features/vehicles/lib/vehicle-lookup-types";

interface MockMutationResult<TData, TVariables> {
  mutate: (variables: TVariables, options?: { onSuccess?: (data: TData) => void; onError?: (error: Error) => void }) => void;
  mutateAsync: (variables: TVariables) => Promise<TData>;
  isPending: boolean;
  isError: boolean;
  error: Error | null;
  data: TData | undefined;
}

function useMockMutation<TData, TVariables>(): MockMutationResult<TData, TVariables> {
  const [isPending] = useState(false);
  return {
    mutate: (_variables, options) => {
      options?.onSuccess?.({} as TData);
    },
    mutateAsync: () => Promise.resolve({} as TData),
    isPending,
    isError: false,
    error: null,
    data: undefined,
  };
}

interface MockQueryResult<TData> {
  data: TData | undefined;
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
}

function makeMockQuery<TData>(data: TData): MockQueryResult<TData> {
  return { data, isLoading: false, isFetching: false, error: null };
}

const EMPTY_STATES: VehicleStateOption[] = [];
const EMPTY_TAGS: { _id: string; name: string; color: string }[] = [];
const EMPTY_COLORS: { _id: string; name: string }[] = [];

export function useCreateVehicleMutation(
  _companyId: string | null,
  _shopId: string | null
) {
  return useMockMutation<CreateVehicleResponse, CreateVehiclePayload>();
}

export function useVehicleStates(
  _search: string,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return makeMockQuery(EMPTY_STATES);
}

export function useVehicleTags(
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return makeMockQuery(EMPTY_TAGS);
}

export function useVehicleColorTags(
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return makeMockQuery(EMPTY_COLORS);
}

interface SearchByLicensePlateArgs {
  licensePlateNo: string;
  state: VehicleStateOption;
}

interface SearchResult {
  vehicle: VehicleLookupRecord;
}

export function useVehicleSearchByLicensePlateMutation(
  _companyId: string | null,
  _shopId: string | null
) {
  return useMockMutation<SearchResult, SearchByLicensePlateArgs>();
}

export function useVehicleSearchByVinMutation(
  _companyId: string | null,
  _shopId: string | null
) {
  return useMockMutation<SearchResult, string>();
}
