"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { DEFAULT_LIST_PAGE_SIZE } from "@/shared/lib/default-list-page-size";

import { lastInvoiceDateToApiParam } from "@/features/customers/lib/formatters";

import type { Customer, CustomerListSortField, CustomerTagApi } from "../types";

const PAGE_SIZE = DEFAULT_LIST_PAGE_SIZE;
export type CustomerStatusScope = "all" | "active" | "inactive";

const MOCK_TAGS: CustomerTagApi[] = [
  { _id: "tag-1", name: "VIP", color: "#10B981" },
  { _id: "tag-2", name: "Fleet", color: "#3B82F6" },
  { _id: "tag-3", name: "Warranty", color: "#F59E0B" },
  { _id: "tag-4", name: "Insurance", color: "#8B5CF6" },
];

const MOCK_CUSTOMERS: Customer[] = [
  {
    _id: "cust-001",
    fullName: "John Smith",
    fullNameQBO: "John Smith",
    firstName: "John",
    lastName: "Smith",
    email: "john.smith@email.com",
    phone: "5551234567",
    isActive: true,
    isFleetCustomer: false,
    totalSales: 4250.0,
    outstandingBalance: 150.0,
    roCount: 8,
    vehicleCount: 2,
    tags: [{ _id: "tag-1", name: "VIP", color: "#10B981" }],
    createdAt: "2024-03-15T10:00:00Z",
    lastVisit: "2025-04-20T14:30:00Z",
    recentInvoice: { invoiceAmount: 487.5, invoiceDate: "2025-04-20T14:30:00Z" },
  },
  {
    _id: "cust-002",
    fullName: "Sarah Johnson",
    fullNameQBO: "Sarah Johnson",
    firstName: "Sarah",
    lastName: "Johnson",
    email: "sarah.j@company.com",
    phone: "5559876543",
    isActive: true,
    isFleetCustomer: false,
    totalSales: 2180.0,
    outstandingBalance: 0,
    roCount: 4,
    vehicleCount: 1,
    tags: [],
    createdAt: "2024-06-01T09:00:00Z",
    lastVisit: "2025-03-10T11:00:00Z",
    recentInvoice: { invoiceAmount: 320.0, invoiceDate: "2025-03-10T11:00:00Z" },
  },
  {
    _id: "cust-003",
    fullName: "Mike's Auto Fleet",
    fullNameQBO: "Mike's Auto Fleet",
    firstName: "Mike's Auto Fleet",
    lastName: "",
    email: "dispatch@mikesfleet.com",
    phone: "5554567890",
    isActive: true,
    isFleetCustomer: true,
    fleetNumber: "FL-2024-001",
    totalSales: 18750.0,
    outstandingBalance: 2400.0,
    roCount: 32,
    vehicleCount: 12,
    tags: [{ _id: "tag-2", name: "Fleet", color: "#3B82F6" }],
    createdAt: "2023-11-20T08:00:00Z",
    lastVisit: "2025-05-01T16:45:00Z",
    recentInvoice: { invoiceAmount: 1250.0, invoiceDate: "2025-05-01T16:45:00Z" },
  },
  {
    _id: "cust-004",
    fullName: "Emily Davis",
    fullNameQBO: "Emily Davis",
    firstName: "Emily",
    lastName: "Davis",
    email: "emily.davis@gmail.com",
    phone: "5553216549",
    isActive: true,
    isFleetCustomer: false,
    totalSales: 890.0,
    outstandingBalance: 0,
    roCount: 2,
    vehicleCount: 1,
    tags: [{ _id: "tag-3", name: "Warranty", color: "#F59E0B" }],
    createdAt: "2025-01-10T13:00:00Z",
    lastVisit: "2025-02-28T10:15:00Z",
    recentInvoice: { invoiceAmount: 445.0, invoiceDate: "2025-02-28T10:15:00Z" },
  },
  {
    _id: "cust-005",
    fullName: "Robert Chen",
    fullNameQBO: "Robert Chen",
    firstName: "Robert",
    lastName: "Chen",
    email: "r.chen@outlook.com",
    phone: "5557891234",
    isActive: false,
    isFleetCustomer: false,
    totalSales: 1560.0,
    outstandingBalance: 75.0,
    roCount: 3,
    vehicleCount: 1,
    tags: [],
    createdAt: "2024-08-05T07:30:00Z",
    lastVisit: "2024-12-15T09:00:00Z",
    recentInvoice: { invoiceAmount: 520.0, invoiceDate: "2024-12-15T09:00:00Z" },
  },
  {
    _id: "cust-006",
    fullName: "Maria Garcia",
    fullNameQBO: "Maria Garcia",
    firstName: "Maria",
    lastName: "Garcia",
    email: "maria.garcia@yahoo.com",
    phone: "5556543210",
    isActive: true,
    isFleetCustomer: false,
    totalSales: 3420.0,
    outstandingBalance: 200.0,
    roCount: 6,
    vehicleCount: 2,
    tags: [{ _id: "tag-1", name: "VIP", color: "#10B981" }],
    createdAt: "2024-02-14T11:00:00Z",
    lastVisit: "2025-04-05T15:20:00Z",
    recentInvoice: { invoiceAmount: 680.0, invoiceDate: "2025-04-05T15:20:00Z" },
  },
];

export function useCustomersList(
  _selectedCompanyId: string | null,
  _selectedShopId: string | null,
  locationLoading: boolean
) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [statusScope, setStatusScope] = useState<CustomerStatusScope>("active");
  const [fleetOnly, setFleetOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [sortField, setSortField] =
    useState<CustomerListSortField>("fullNameQBO");
  const [sortOrder, setSortOrder] = useState<1 | -1>(1);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [lastInvoiceStart, setLastInvoiceStart] = useState("");
  const [lastInvoiceEnd, setLastInvoiceEnd] = useState("");

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [
    debouncedSearch,
    statusScope,
    fleetOnly,
    selectedTagIds,
    lastInvoiceStart,
    lastInvoiceEnd,
  ]);

  // Suppress lint for unused but externally expected API params
  void lastInvoiceDateToApiParam;

  const ready = !locationLoading;

  const customers = useMemo(() => {
    let filtered = [...MOCK_CUSTOMERS];

    if (statusScope === "active") {
      filtered = filtered.filter((c) => c.isActive);
    } else if (statusScope === "inactive") {
      filtered = filtered.filter((c) => !c.isActive);
    }

    if (fleetOnly) {
      filtered = filtered.filter((c) => c.isFleetCustomer);
    }

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.fullName?.toLowerCase().includes(q) ||
          c.email?.toLowerCase().includes(q) ||
          c.phone?.includes(q)
      );
    }

    if (selectedTagIds.length > 0) {
      filtered = filtered.filter((c) =>
        c.tags?.some((t) => selectedTagIds.includes(t._id ?? ""))
      );
    }

    return filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  }, [debouncedSearch, statusScope, fleetOnly, page, selectedTagIds]);

  const totalCount = MOCK_CUSTOMERS.filter((c) => {
    if (statusScope === "active") return c.isActive;
    if (statusScope === "inactive") return !c.isActive;
    return true;
  }).length;

  function handleSort(field: CustomerListSortField) {
    if (field === sortField) {
      setSortOrder((o) => (o === 1 ? -1 : 1));
    } else {
      setSortField(field);
      setSortOrder(1);
    }
    setPage(0);
  }

  return {
    PAGE_SIZE,
    search,
    setSearch,
    statusScope,
    setStatusScope,
    fleetOnly,
    setFleetOnly,
    page,
    setPage,
    sortField,
    sortOrder,
    selectedTagIds,
    setSelectedTagIds,
    lastInvoiceStart,
    setLastInvoiceStart,
    lastInvoiceEnd,
    setLastInvoiceEnd,
    availableTags: MOCK_TAGS,
    tagsLoading: false,
    customers,
    companyName: "AutoLeap Demo Shop",
    totalCount,
    loading: false,
    error: null,
    refetchList: () => Promise.resolve(),
    handleSort,
    ready,
  };
}
