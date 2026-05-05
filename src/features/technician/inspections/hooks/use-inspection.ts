"use client";

import type { InspectionDetail, InspectionColor } from "../types";

const MOCK_INSPECTION: InspectionDetail = {
  _id: "insp-1",
  title: "Multi-Point Inspection",
  status: "inProgress",
  estimateId: {},
  category: [
    {
      categoryId: "cat-1",
      title: "Brakes",
      status: "inprogress",
      inspectionItems: [
        {
          itemId: "item-1",
          title: "Front Brake Pads",
          colorIndex: 0 as InspectionColor,
          notes: "",
          conditions: [],
          attachments: [],
          measurement: [],
          measurementSection: [],
        },
        {
          itemId: "item-2",
          title: "Rear Brake Pads",
          colorIndex: -1 as InspectionColor,
          notes: "",
          conditions: [],
          attachments: [],
          measurement: [],
          measurementSection: [],
        },
      ],
    },
    {
      categoryId: "cat-2",
      title: "Tires",
      status: "new",
      inspectionItems: [
        {
          itemId: "item-3",
          title: "Front Left Tire",
          colorIndex: 1 as InspectionColor,
          notes: "Tread depth at 4/32",
          conditions: [],
          attachments: [],
          measurement: [],
          measurementSection: [],
        },
      ],
    },
  ],
};

export function useInspection(
  _inspectionId: string | undefined,
  _estimateId: string | undefined
) {
  return {
    data: MOCK_INSPECTION,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_INSPECTION }),
  };
}
