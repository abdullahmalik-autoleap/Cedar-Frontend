"use client";

import { useMemo, useState } from "react";
import { useLocale } from "next-intl";

import type {
  CustomerSearchResponse,
  PutTemplatesByTypeBody,
  ReviewConfigurationResponse,
  ReviewConfigurationUpdateBody,
  ReviewTemplateEntry,
  ReviewTotal,
  SendReviewRequestPayload,
} from "@/features/reviews/types";
import { REVIEW_TEMPLATE_TYPES } from "@/features/reviews/lib/review-template-types";
import { localeToTemplatesLanguage } from "@/features/reviews/lib/templates-language";

// ── Mock data ────────────────────────────────────────

const MOCK_REVIEW_TOTAL: ReviewTotal = {
  totalReviews: 0,
  totalRating: 0,
  "1": 0,
  "2": 0,
  "3": 0,
  "4": 0,
  "5": 0,
};

const MOCK_REVIEW_CONFIGURATION: ReviewConfigurationResponse = {
  review: {
    googleReview: {
      GRL: "",
      review: true,
      reviewReminder: true,
      autoleapRatingReview: true,
      manualReviewRequest: false,
      minRating: 3,
      reminders: [
        { message: "", day: 1, time: "16:00", primary: true },
        { message: "", day: 4, time: "16:00", primary: false },
      ],
    },
  },
};

const MOCK_TEMPLATES: ReviewTemplateEntry[] = [];

const MOCK_CUSTOMER_SEARCH: CustomerSearchResponse = { customers: [] };

// ── Stub helpers ─────────────────────────────────────

const noop = () => {};

// ── Hooks (static mock returns) ──────────────────────

export function useReviewRatings(
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return {
    data: {
      ...MOCK_REVIEW_TOTAL,
      internal: { recents: [] as unknown[], total: MOCK_REVIEW_TOTAL },
      google: { recents: [] as unknown[], total: MOCK_REVIEW_TOTAL },
    },
    isLoading: false,
    isFetching: false,
    isError: false,
    error: null,
    refetch: () => Promise.resolve({ data: undefined }),
  };
}

export function useReviewConfiguration(
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean,
  _dialogOpen: boolean
) {
  return {
    data: MOCK_REVIEW_CONFIGURATION,
    isLoading: false,
    isError: false,
    error: null,
  };
}

export function useReviewTemplatesList(
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean,
  _dialogOpen: boolean
) {
  const locale = useLocale();
  const _body = useMemo(
    (): PutTemplatesByTypeBody => ({
      type: REVIEW_TEMPLATE_TYPES,
      language: localeToTemplatesLanguage(locale),
    }),
    [locale]
  );

  return {
    data: MOCK_TEMPLATES,
    isLoading: false,
    isError: false,
    error: null,
  };
}

export function useUpdateReviewConfiguration(
  _companyId: string | null,
  _shopId: string | null
) {
  return {
    mutate: noop as (payload: ReviewConfigurationUpdateBody) => void,
    mutateAsync: ((_payload: ReviewConfigurationUpdateBody) =>
      Promise.resolve()) as (payload: ReviewConfigurationUpdateBody) => Promise<void>,
    isPending: false,
    isError: false,
    error: null,
    reset: noop,
  };
}

export function useSyncGoogleReviewsMutation(
  _companyId: string | null,
  _shopId: string | null
) {
  return {
    mutate: noop as () => void,
    mutateAsync: (() => Promise.resolve()) as () => Promise<void>,
    isPending: false,
    isError: false,
    error: null,
    reset: noop,
  };
}

export function useSendReviewRequest(
  _companyId: string | null,
  _shopId: string | null
) {
  return {
    mutate: noop as (
      payload: SendReviewRequestPayload,
      options?: { onSuccess?: () => void; onError?: () => void }
    ) => void,
    mutateAsync: ((_payload: SendReviewRequestPayload) =>
      Promise.resolve()) as (payload: SendReviewRequestPayload) => Promise<void>,
    isPending: false,
    isError: false,
    error: null,
    reset: noop,
  };
}

export function useCustomerSearch(
  _query: string,
  _companyId: string | null,
  _shopId: string | null,
  _enabled: boolean
) {
  return {
    data: MOCK_CUSTOMER_SEARCH,
    isLoading: false,
    isError: false,
    error: null,
  };
}
