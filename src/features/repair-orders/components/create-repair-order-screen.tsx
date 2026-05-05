"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";

import { AppPillTabs } from "@/shared/components/ui/app-pill-tabs";
import { FeatureKey, track } from "@/shared/lib/analytics";
import {
  DEFAULT_CONCERN_TYPE,
  coerceConcernType,
} from "@/shared/lib/concern-types";
import { getLocalizedText } from "@/shared/lib/get-localized-text";
import { useLocation } from "@/shared/providers/location-provider";

import { CreateCustomerSlideover } from "@/features/customers";
import {
  NapaPartsRailSection,
  getNapaPartFromDragData,
  parseNapaPartDragId,
  useNapaLivePricingFlag,
} from "@/features/napa-catalog";
import type { NapaRoPart } from "../lib/mock-types";
import { CreateVehicleSlideover } from "@/features/vehicles/components/create-vehicle-slideover";
import {
  getCatalogLaborInitData,
  getCompanyAppSettings,
  markConcernCatalogUsed,
  postConcernator,
  postOrderConcern,
  upsertEstimateConcernCatalogLink,
} from "../lib/mock-api";
import type { CompanyAppSettings } from "../lib/mock-api";
import type {
  CatalogServiceRow,
  ConcernCatalogRecord,
  Customer,
  CustomerVehicleDetail,
  DeferredServiceRecord,
  TireCatalogSource,
} from "../lib/mock-types";
import { repairOrderKeys } from "../lib/mock-query-keys";
import { workboardKeys } from "../lib/mock-query-keys";

import { syncStagedCatalogToConcern } from "../lib/append-staged-catalog-line";
import { type PartsTechPendingItem } from "../lib/extract-partstech-items-from-estimate";
import { isBrakeNoiseConcernActive } from "../lib/napa-concern-triggers";
import {
  buildDeferredServicesLabels,
  buildCommonConcernsLabels,
  buildContextBannerLabels,
  buildPaperCanvasLabels,
  buildPaperLabels,
  buildSelectionPanelLabels,
  buildSuggestionRailLabels,
  buildTireQuoteLabels,
} from "../lib/create-repair-order-labels";
import { buildDefaultRepairOrderTitle } from "../lib/default-repair-order-title";
import type {
  ConcernCatalogSuggestion,
  ConcernSuggestionGroups,
} from "../lib/concern-catalog-suggestion-types";
import type { LaborTimeEstimateSelectionSummary } from "../lib/labor-time-estimate-types";
import { createConcernStagedItemId } from "../lib/create-staged-item-id";
import { mapCatalogServiceToSuggestion } from "../lib/map-catalog-service-to-suggestion";
import { mapCatalogRowToStaged } from "../lib/map-catalog-row-to-staged";
import { mapNapaRoPartToStaged } from "../lib/map-napa-part-to-staged";
import { postSuggestServiceName } from "../lib/post-suggest-service-name";
import { readEstimateSaveMeta } from "../lib/read-estimate-save-meta";
import {
  parseDragItemId,
  parseDropContainerId,
  parseDropRowId,
} from "../lib/repair-order-line-item-dnd";
import {
  createConcernDraftId,
  mapDraftToPostOrderConcernBody,
  repairOrderDraftsFromSuggestions,
  type ConcernStagedCatalogItem,
  type RepairOrderConcernDraft,
} from "../lib/repair-order-concern-draft";

import { useRepairOrderSelection } from "../hooks/use-repair-order-selection";
import { useStagedCatalogFlush } from "../hooks/use-staged-catalog-flush";
import { getConcernLinkedItemsQueryOptions } from "../hooks/use-concern-linked-items";
import { useCreateRepairOrderMutation } from "../hooks/use-create-repair-order";
import { useCommandBar } from "../hooks/use-command-bar";
import { useRankedCatalogConcerns } from "../hooks/use-ranked-catalog-concerns";
import { useDefaultCannedService } from "../hooks/use-default-canned-service";
import { useServiceSearch } from "../hooks/use-service-search";
import { useLineItemSearch } from "../hooks/use-line-item-search";
import { useRecentLineItems } from "../hooks/use-recent-line-items";
import { useLaborTimeEstimate } from "../hooks/use-labor-time-estimate";
import { useVehicleDeferredServices } from "../hooks/use-vehicle-deferred-services";
import type {
  RepairOrderConcernCanvasStep,
  RepairOrderFlowStep,
  RepairOrderShellState,
} from "../models/repair-order-draft-session";
import type { ExistingRepairOrder } from "../models/existing-repair-order";

import { CreateRepairOrderPaper, type PaperCanvasMode } from "./create-repair-order-paper";
import { CreateRepairOrderContextBanner } from "./create-repair-order-context-banner";
import { AddPaymentDialog } from "./add-payment-dialog";
import { RoActionsMenu } from "./ro-actions-menu";
import { CreateRepairOrderSelectionPanel } from "./create-repair-order-selection-panel";
import { CreateRepairOrderWorkspace } from "./create-repair-order-workspace";
import { RoFinancialsTab } from "./ro-financials-tab";
import { RoPartsOrderingTab } from "./ro-parts-ordering-tab";
import { RepairOrderAutosaveToast } from "./repair-order-autosave-toast";
import {
  LaborTimeContextDialog,
  type LaborTimeContext,
} from "./labor-time-context-dialog";
import { PartLookupPickerDialog } from "./part-lookup-picker-dialog";
import type { PartLookupSelection } from "./part-lookup-picker-dialog";
import { RepairOrderSuggestionRail } from "./repair-order-suggestion-rail";
import { TireQuoteDialog, type TireQuoteSubmission } from "./tire-quote-dialog";
import { ServiceAddCommandPalette } from "./service-add-command-palette";
import type { ServiceAddCatalogRow, ServiceAddTypeFilter } from "../lib/service-add-line-types";

const BACK_HREF = "/repair-orders";
const CONCERN_DROP_PREFIX = "concern-drop:";
const CONCERN_HEADER_DROP_PREFIX = "concern-header:";
const SERVICE_ADD_DROP_PREFIX = "service-add:";
const PT_PENDING_DRAG_PREFIX = "pt-pending:";
const WORKSPACE_TABS = ["work_details", "financials", "parts_ordering"] as const;
type WorkspaceTabId = (typeof WORKSPACE_TABS)[number];

interface LaborContextDialogPayload {
  draftId: string;
  lineId: string;
  partTerminologyNum: number;
  itemTitle: string;
  parentServiceId: string;
}

function getShopStateDefaults(shop: unknown): {
  defaultRegistrationStateCode: string | null;
  defaultRegistrationState: string | null;
} {
  if (!shop || typeof shop !== "object") {
    return { defaultRegistrationStateCode: null, defaultRegistrationState: null };
  }

  const record = shop as Record<string, unknown>;
  const address =
    (record.address as Record<string, unknown> | undefined) ??
    (record.businessAddress as Record<string, unknown> | undefined);
  const stateCode =
    (typeof record.stateCode === "string" && record.stateCode) ||
    (typeof address?.stateCode === "string" && address.stateCode) ||
    null;
  const state =
    (typeof record.state === "string" && record.state) ||
    (typeof address?.state === "string" && address.state) ||
    null;

  return {
    defaultRegistrationStateCode: stateCode,
    defaultRegistrationState: state,
  };
}

function getEnabledTireSources(settings: CompanyAppSettings | undefined): TireCatalogSource[] {
  const sources: TireCatalogSource[] = ["local"];
  if (!settings) return sources;

  if (settings.tireHubSettings && typeof settings.tireHubSettings === "object") {
    sources.push("tireHub");
  }
  if (settings.tireConnectSettings && typeof settings.tireConnectSettings === "object") {
    sources.push("tireConnect");
  }

  return sources;
}

function normalizeDraftForPost(draft: RepairOrderConcernDraft): RepairOrderConcernDraft {
  return {
    ...draft,
    concernType: coerceConcernType(draft.concernType),
    notes: draft.notes.trim().length > 0 ? draft.notes : draft.category,
    category: draft.category.trim().length > 0 ? draft.category : "General",
  };
}

function mapServiceLineItemsToStagedChildren(
  parentServiceId: string,
  serviceLineItems: ConcernCatalogSuggestion["serviceLineItems"] | undefined
): ConcernStagedCatalogItem[] {
  if (!serviceLineItems || serviceLineItems.length === 0) return [];

  return serviceLineItems.map((line) => ({
    clientLineId: createConcernStagedItemId(),
    catalogKind: line.type === "labor" ? "labor" : line.type === "tire" ? "tire" : "partLookup",
    parentServiceId,
    catalogId: line.itemId || `${parentServiceId}:${line.title}`,
    title: line.title,
    lineItemType: line.type ?? "other",
    quantity: line.count ?? 1,
    unitPrice: line.price ?? 0,
    isTaxable: true,
    saveStatus: "pending",
  }));
}

function mapDeferredServiceToStagedItems(service: DeferredServiceRecord): ConcernStagedCatalogItem[] {
  const parentServiceId = createConcernStagedItemId();
  const serviceTitle = service.title?.trim() || "Untitled";

  const stagedItems: ConcernStagedCatalogItem[] = [
    {
      clientLineId: parentServiceId,
      catalogKind: "service",
      catalogId: service.orderServiceId ?? service._id,
      title: serviceTitle,
      titleFr: service.titleFR,
      lineItemType: "service",
      serviceTotal: service.serviceTotal,
      isChecked: true,
      saveStatus: "pending",
    },
  ];

  for (const item of service.items ?? []) {
    const title = item.title?.trim() || "Untitled";
    const catalogKind =
      item.type === "labor" ? "labor" : item.type === "tire" ? "tire" : "partLookup";
    stagedItems.push({
      clientLineId: createConcernStagedItemId(),
      catalogKind,
      parentServiceId,
      catalogId: item.itemId || `${parentServiceId}:${title}`,
      title,
      subtitle: item.description,
      lineItemType: item.type ?? "other",
      quantity: item.count ?? 1,
      unitPrice: item.price ?? 0,
      isTaxable: true,
      saveStatus: "pending",
    });
  }

  return stagedItems;
}

function ensureItemsHaveParentService(
  items: ConcernStagedCatalogItem[]
): ConcernStagedCatalogItem[] {
  // Service headers should reflect their current staged children. As soon as users
  // move/add/edit child line items, any server-provided serviceTotal snapshot is stale.
  return items.map((item) =>
    item.catalogKind === "service" && item.serviceTotal
      ? { ...item, serviceTotal: undefined }
      : item
  );
}

function mapTireQuoteLineItemKind(
  lineType?: string
): ConcernStagedCatalogItem["catalogKind"] {
  if (lineType === "labor") return "labor";
  if (lineType === "tire") return "tire";
  if (lineType === "part") return "partLookup";
  return "other";
}

/**
 * When a line item is dropped on a concern with no service row yet, create a service
 * wrapper titled from the line item. Does not change concern title or notes — those
 * stay as the user (or original post) set them.
 */
function buildAutoServiceForEmptyConcern(params: {
  nameEn: string;
  nameFr?: string;
  locale: string;
}): ConcernStagedCatalogItem {
  const nameEn = params.nameEn.trim();
  const nameFr = params.nameFr?.trim() ?? "";
  const localized = getLocalizedText(nameEn, nameFr, params.locale).trim();
  const displayTitle = localized.length > 0 ? localized : nameEn.length > 0 ? nameEn : "Service";
  const serviceId = createConcernStagedItemId();
  return {
    clientLineId: serviceId,
    catalogKind: "service",
    catalogId: serviceId,
    title: displayTitle,
    subtitle: "Manual",
    saveStatus: "pending",
  };
}

const REPAIR_MAINTENANCE_SERVICE_TITLE = "Repair/Maintenance Service";

function buildRepairMaintenanceServiceWrapper(locale: string): ConcernStagedCatalogItem {
  return buildAutoServiceForEmptyConcern({
    nameEn: REPAIR_MAINTENANCE_SERVICE_TITLE,
    locale,
  });
}

function suggestionsInDisplayOrder(
  groups: ConcernSuggestionGroups | undefined,
  refs: Set<string>
): ConcernCatalogSuggestion[] {
  if (!groups) return [];
  const flat: ConcernCatalogSuggestion[] = [
    ...groups.services,
    ...groups.labor,
    ...groups.parts,
    ...groups.partLookups,
    ...groups.tires,
    ...groups.bundles,
    ...groups.discounts,
    ...groups.inspections,
    ...groups.others,
  ];
  return flat.filter((s) => refs.has(s.ref));
}

function stagedItemFromSuggestion(
  suggestion: ConcernCatalogSuggestion,
  parentServiceId: string | undefined
): ConcernStagedCatalogItem {
  if (suggestion.kind === "discount") {
    const discountType =
      suggestion.discountType === "value" ? "value" : "percentage";
    const discountValue = suggestion.discountValue ?? 0;
    const unitPrice = discountType === "value" ? Math.max(0, discountValue) : 0;
    return {
      clientLineId: createConcernStagedItemId(),
      catalogKind: "other",
      parentServiceId,
      catalogId: suggestion.catalogId,
      title: suggestion.title,
      titleFr: suggestion.titleFr,
      lineItemType: "discount",
      quantity: 1,
      unitPrice,
      isTaxable: false,
      discountType,
      discountValue,
      subtitle: suggestion.subtitle,
      reason: suggestion.reason,
      saveStatus: "pending",
    };
  }

  return {
    clientLineId: createConcernStagedItemId(),
    catalogKind: suggestion.kind,
    parentServiceId: suggestion.kind === "service" ? undefined : parentServiceId,
    catalogId: suggestion.catalogId,
    partTerminologyID: suggestion.partTerminologyID,
    title: suggestion.title,
    titleFr: suggestion.titleFr,
    lineItemType: suggestion.kind,
    quantity: 1,
    unitPrice: 0,
    isTaxable: suggestion.kind === "service" ? undefined : true,
    subtitle: suggestion.subtitle,
    reason: suggestion.reason,
    serviceTotal: suggestion.serviceTotal,
    isChecked: suggestion.isChecked,
    serviceLineItems: suggestion.kind === "service" ? suggestion.serviceLineItems : undefined,
    saveStatus: "pending",
  };
}

/** Result of staging a catalog suggestion — callers should focus `focusServiceId` (the service row). */
interface DropSuggestionResult {
  stagedClientLineId: string;
  focusServiceId: string;
  /** True when an empty concern gained an auto-created service wrapper — focus the add-line search input. */
  focusAddRowInput: boolean;
}

type AssignPartBootstrapResult =
  | { ok: false }
  | { ok: true; parentServiceId: string; bootstrapped: boolean };

function parseSuggestionDragId(id: string): string | null {
  if (!id.startsWith("suggest-")) return null;
  return id.slice("suggest-".length);
}

function parseConcernDropId(id: string): string | null {
  if (!id.startsWith(CONCERN_DROP_PREFIX)) return null;
  return id.slice(CONCERN_DROP_PREFIX.length);
}

function parseConcernHeaderDropId(id: string): string | null {
  if (!id.startsWith(CONCERN_HEADER_DROP_PREFIX)) return null;
  return id.slice(CONCERN_HEADER_DROP_PREFIX.length);
}

function parseServiceAddDropId(id: string): string | null {
  if (!id.startsWith(SERVICE_ADD_DROP_PREFIX)) return null;
  return id.slice(SERVICE_ADD_DROP_PREFIX.length);
}

function parsePartsTechPendingDragId(id: string): number | null {
  if (!id.startsWith(PT_PENDING_DRAG_PREFIX)) return null;
  const index = Number(id.slice(PT_PENDING_DRAG_PREFIX.length));
  return Number.isInteger(index) && index >= 0 ? index : null;
}

interface CreateRepairOrderScreenProps {
  existingOrder?: ExistingRepairOrder;
}

function mapPartsTechPendingToStaged(
  item: PartsTechPendingItem,
  parentServiceId: string
): ConcernStagedCatalogItem {
  return {
    clientLineId: createConcernStagedItemId(),
    catalogKind: "part",
    parentServiceId,
    itemSourceId: item.itemSourceId,
    poNumber: item.poNumber,
    supplierName: item.supplierName,
    imgUrl: item.imgUrl,
    lineCartId: item.lineCartId,
    storeId: item.storeId,
    orderItemId: item.orderItemId,
    catalogId:
      item.itemSourceId ??
      item.orderItemId ??
      item.poNumber ??
      `partstech:${item.title}:${Date.now().toString(36)}`,
    title: item.title,
    subtitle: item.subtitle,
    lineItemType: "part",
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    isTaxable: true,
    saveStatus: "pending",
  };
}

export function CreateRepairOrderScreen({ existingOrder }: CreateRepairOrderScreenProps = {}) {
  const locale = useLocale();
  const t = useTranslations("repairOrders.create");
  const tRo = useTranslations("repairOrders");
  const tCommon = useTranslations("common");
  const tSidebar = useTranslations("sidebar");
  const {
    shops,
    selectedShopId,
    selectedCompanyId,
    loading: locationLoading,
    shopAppSettings,
  } = useLocation();
  const selectedShop = useMemo(
    () => shops.find((shop) => shop._id === selectedShopId) ?? null,
    [selectedShopId, shops]
  );
  const { defaultRegistrationStateCode, defaultRegistrationState } = useMemo(
    () => getShopStateDefaults(selectedShop),
    [selectedShop]
  );

  const companyAppSettingsQuery = useQuery({
    queryKey: ["companyAppSettings", selectedCompanyId],
    queryFn: () => getCompanyAppSettings(selectedCompanyId!, selectedShopId),
    enabled: selectedCompanyId != null,
    staleTime: 5 * 60 * 1000,
  });

  const enabledTireSources = useMemo(
    () => getEnabledTireSources(companyAppSettingsQuery.data),
    [companyAppSettingsQuery.data]
  );

  const {
    customerSearch,
    setCustomerSearch,
    selectedCustomer,
    setSelectedCustomer,
    selectedVehicle,
    setSelectedVehicle,
    vehicles,
    searchReady,
    ready,
    scope,
    customersQuery,
    vehiclesQuery,
  } = useRepairOrderSelection({
    selectedCompanyId,
    selectedShopId,
    locationLoading,
    initialCustomer: existingOrder?.customer ?? null,
    initialVehicle: existingOrder?.vehicle ?? null,
  });

  const [orderShell, setOrderShell] = useState<RepairOrderShellState | null>(() =>
    existingOrder
      ? {
          estimateId: existingOrder.estimateId,
          code: existingOrder.code,
          title: existingOrder.title,
          workflowName: existingOrder.workflowName,
        }
      : null
  );
  const [createCustomerOpen, setCreateCustomerOpen] = useState(false);
  const [createVehicleOpen, setCreateVehicleOpen] = useState(false);
  const [addPaymentOpen, setAddPaymentOpen] = useState(false);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<WorkspaceTabId>("work_details");
  const [flowStep, setFlowStep] = useState<RepairOrderFlowStep>(
    existingOrder ? "concerns" : "selection"
  );
  const [concernCanvasStep, setConcernCanvasStep] =
    useState<RepairOrderConcernCanvasStep>(existingOrder ? "work" : "intake");
  const [concernDrafts, setConcernDrafts] = useState<RepairOrderConcernDraft[]>(
    () => existingOrder?.concernDrafts ?? []
  );
  const [isAddingConcern, setIsAddingConcern] = useState(false);
  const [isConcernInputFocused, setIsConcernInputFocused] = useState(false);
  const [preferCatalogSuggestions, setPreferCatalogSuggestions] = useState(false);
  const [railSelectedRefs, setRailSelectedRefs] = useState(() => new Set<string>());
  const [pickedConcernId, setPickedConcernId] = useState<string | null>(null);
  const [focusedServiceId, setFocusedServiceId] = useState<string | null>(null);
  const [autoEditServiceId, setAutoEditServiceId] = useState<string | null>(null);
  const [serviceSearchConcernId, setServiceSearchConcernId] = useState<string | null>(null);
  const [serviceSearchQuery, setServiceSearchQuery] = useState("");
  const [tireQuoteConcernId, setTireQuoteConcernId] = useState<string | null>(null);
  const [tireQuoteParentServiceId, setTireQuoteParentServiceId] = useState<string | null>(null);
  const [lineItemSearchByService, setLineItemSearchByService] = useState<Record<string, string>>({});
  const [lineItemTypeFilterByService, setLineItemTypeFilterByService] = useState<
    Record<string, ServiceAddTypeFilter>
  >({});
  const [isAddPaletteOpen, setIsAddPaletteOpen] = useState(false);
  const [partLookupPickerContext, setPartLookupPickerContext] = useState<
    | { source: "rail" }
    | { source: "service"; concernId: string; serviceId: string }
    | null
  >(null);
  const [laborLookupLoadingIds, setLaborLookupLoadingIds] = useState(() => new Set<string>());
  const [laborContextDialog, setLaborContextDialog] = useState<LaborContextDialogPayload | null>(
    null
  );
  const laborContextDialogRef = useRef<LaborContextDialogPayload | null>(null);
  laborContextDialogRef.current = laborContextDialog;

  const [addPaletteTarget, setAddPaletteTarget] = useState<{
    concernId: string;
    parentServiceId: string;
  } | null>(null);
  const addRowInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  /** After bootstrap, focus the ServiceAddLineRow search input once the row is mounted. */
  const pendingFocusAddRowServiceIdRef = useRef<string | null>(null);

  const requestAddLineInputFocus = useCallback((serviceId: string) => {
    pendingFocusAddRowServiceIdRef.current = serviceId;
  }, []);

  const [pendingPartsTechParts, setPendingPartsTechParts] = useState<PartsTechPendingItem[]>([]);
  const [activeDragSuggestion, setActiveDragSuggestion] = useState<ConcernCatalogSuggestion | null>(null);
  const [activeDragLineItem, setActiveDragLineItem] = useState<ConcernStagedCatalogItem | null>(null);
  const [addedDeferredMap, setAddedDeferredMap] = useState<Map<string, string>>(new Map());
  const addedDeferredIds = useMemo(() => new Set(addedDeferredMap.values()), [addedDeferredMap]);

  const napaFlagEnabled = useNapaLivePricingFlag();
  const hasBrakeNoiseConcern = useMemo(
    () => isBrakeNoiseConcernActive(concernDrafts),
    [concernDrafts]
  );
  const showNapaSection = napaFlagEnabled && hasBrakeNoiseConcern;

  const assignedNapaPartKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const draft of concernDrafts) {
      for (const staged of draft.stagedCatalogItems ?? []) {
        if (staged.orderItemId) keys.add(staged.orderItemId);
        if (staged.itemSourceId) keys.add(staged.itemSourceId);
      }
    }
    return keys;
  }, [concernDrafts]);

  const laborContextDialogLabels = useMemo(
    () => ({
      title: t("laborLookup.contextDialog.title"),
      description: t("laborLookup.contextDialog.description"),
      close: t("laborLookup.contextDialog.close"),
      confirm: t("laborLookup.contextDialog.confirm"),
      naOption: t("laborLookup.contextDialog.naOption"),
      positionLabel: t("laborLookup.contextDialog.positionLabel"),
      operationLabel: t("laborLookup.contextDialog.operationLabel"),
      trimLabel: t("laborLookup.contextDialog.trimLabel"),
      engineLabel: t("laborLookup.contextDialog.engineLabel"),
      engineNeedsTrimHint: t("laborLookup.contextDialog.engineNeedsTrimHint"),
      loading: t("laborLookup.contextDialog.loading"),
    }),
    [t]
  );

  const contextBannerLabels = useMemo(() => buildContextBannerLabels(t), [t]);
  const selectionPanelLabels = useMemo(() => buildSelectionPanelLabels(t), [t]);
  const paperCanvasLabels = useMemo(() => buildPaperCanvasLabels(t), [t]);
  const paperLabels = useMemo(() => buildPaperLabels(t), [t]);
  const suggestionRailLabels = useMemo(() => buildSuggestionRailLabels(t), [t]);
  const commonConcernsLabels = useMemo(() => buildCommonConcernsLabels(t), [t]);
  const deferredServicesLabels = useMemo(() => buildDeferredServicesLabels(t), [t]);
  const tireQuoteLabels = useMemo(() => buildTireQuoteLabels(t), [t]);

  const concernDraftsRef = useRef(concernDrafts);
  const pendingPartsTechPartsRef = useRef(pendingPartsTechParts);
  const orderShellRef = useRef(orderShell);
  const concernPersistInFlightRef = useRef<Set<string>>(new Set());
  const shellCreateInFlightRef = useRef(false);

  // Resolved default canned service for the shop (from roSettings.defaultCannedServices[0]).
  const firstDefaultServiceId =
    shopAppSettings.addDefaultServicesOnRo && shopAppSettings.defaultCannedServiceIds.length > 0
      ? shopAppSettings.defaultCannedServiceIds[0]
      : null;

  const { suggestion: defaultCannedSuggestion } = useDefaultCannedService({
    serviceId: firstDefaultServiceId ?? null,
    companyId: selectedCompanyId,
    shopId: selectedShopId,
    locale,
  });

  // Stable ref so the setTimeout inside handleDropSuggestion always sees the latest value
  // without needing to be added to its dependency array.
  const defaultCannedSuggestionRef = useRef(defaultCannedSuggestion);
  defaultCannedSuggestionRef.current = defaultCannedSuggestion;

  useEffect(() => {
    concernDraftsRef.current = concernDrafts;
    pendingPartsTechPartsRef.current = pendingPartsTechParts;
    orderShellRef.current = orderShell;
  }, [concernDrafts, pendingPartsTechParts, orderShell]);

  useEffect(() => {
    if (!orderShell?.estimateId) {
      setActiveWorkspaceTab("work_details");
    }
  }, [orderShell?.estimateId]);

  const queryClient = useQueryClient();
  const laborTimeEstimateMutation = useLaborTimeEstimate();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 6 } })
  );

  const stagedItemMap = useMemo(() => {
    const next = new Map<string, { item: ConcernStagedCatalogItem; concernId: string }>();
    for (const draft of concernDrafts) {
      for (const item of draft.stagedCatalogItems ?? []) {
        next.set(`drag-item:${draft.id}:${item.clientLineId}`, { item, concernId: draft.id });
      }
    }
    return next;
  }, [concernDrafts]);

  const shellMutation = useCreateRepairOrderMutation(selectedCompanyId, selectedShopId, {
    onSuccess: (result) => {
      const meta = readEstimateSaveMeta(result.saved);
      setOrderShell({ estimateId: result.estimateId, ...meta });
      const idMap = new Map(result.savedConcerns.map((s) => [s.draftId, s.record._id]));
      setConcernDrafts((prev) =>
        prev.map((d) => ({
          ...d,
          serverConcernId: idMap.get(d.id) ?? d.serverConcernId,
        }))
      );
      for (const saved of result.savedConcerns) {
        const draft = concernDraftsRef.current.find((row) => row.id === saved.draftId);
        const catalogId = draft?.catalogConcernId?.trim();
        if (catalogId && saved.record._id) {
          void upsertEstimateConcernCatalogLink(
            result.estimateId,
            { autoleapConcernId: saved.record._id, catalogConcernId: catalogId },
            scope,
          ).catch(() => undefined);
        }
      }
      // Update the URL to the canonical RO route so a browser refresh reloads
      // this order rather than starting a new one.
      window.history.replaceState(null, "", `/repair-orders/${result.estimateId}`);
      toast.success(t("successToast"));
    },
  });

  useEffect(() => {
    shellCreateInFlightRef.current = shellMutation.isPending;
  }, [shellMutation.isPending]);

  const [activeParseCount, setActiveParseCount] = useState(0);
  const parseGenerationRef = useRef(0);
  const isParsing = activeParseCount > 0;

  const saveStagedMutation = useMutation({
    mutationFn: async (input: {
      estimateId: string;
      draft: RepairOrderConcernDraft;
    }) => {
      return syncStagedCatalogToConcern({
        estimateId: input.estimateId,
        serverConcernId: input.draft.serverConcernId ?? "",
        stagedItems: input.draft.stagedCatalogItems ?? [],
        scope,
      });
    },
    onSuccess: (data, variables) => {
      void queryClient.invalidateQueries({ queryKey: repairOrderKeys.all });
      void queryClient.invalidateQueries({ queryKey: workboardKeys.all });
      setConcernDrafts((prev) =>
        prev.map((d) => {
          if (d.id !== variables.draft.id) return d;
          return {
            ...d,
            stagedCatalogDirty: false,
            stagedCatalogItems: (d.stagedCatalogItems ?? []).map((s) => ({
              ...s,
              ...(s.catalogKind === "service" &&
              data.resolvedServiceIdsByClientId[s.clientLineId] != null
                ? { serverLineId: data.resolvedServiceIdsByClientId[s.clientLineId] }
                : {}),
              saveStatus: "synced" as const,
              errorMessage: undefined,
            })),
          };
        })
      );

      // Once the server confirms the first service on the first concern is saved,
      // append the shop's default canned service. Firing here (post-save) avoids the
      // race condition where onSuccess would mark the default as "synced" before it was
      // actually sent to the server.
      const savedServiceCount = (variables.draft.stagedCatalogItems ?? []).filter(
        (item) => item.catalogKind === "service"
      ).length;
      const defaultSuggestion = defaultCannedSuggestionRef.current;
      const isOnlyOneConcern = concernDraftsRef.current.length === 1;
      const defaultNotInSave = !(variables.draft.stagedCatalogItems ?? []).some(
        (item) => item.catalogId === defaultSuggestion?.catalogId && item.catalogKind === "service"
      );
      if (savedServiceCount === 1 && isOnlyOneConcern && defaultSuggestion != null && defaultNotInSave) {
        const capturedDraftId = variables.draft.id;
        const capturedDefault = defaultSuggestion;
        window.setTimeout(() => {
          setConcernDrafts((prev) =>
            prev.map((d) => {
              if (d.id !== capturedDraftId) return d;
              const currentItems = d.stagedCatalogItems ?? [];
              const alreadyAdded = currentItems.some(
                (item) => item.catalogId === capturedDefault.catalogId && item.catalogKind === "service"
              );
              if (alreadyAdded) return d;
              const defaultStaged: ConcernStagedCatalogItem = {
                clientLineId: createConcernStagedItemId(),
                catalogKind: "service",
                catalogId: capturedDefault.catalogId,
                title: capturedDefault.title,
                titleFr: capturedDefault.titleFr,
                lineItemType: "service",
                serviceTotal: capturedDefault.serviceTotal,
                serviceLineItems: capturedDefault.serviceLineItems,
                isChecked: true,
                saveStatus: "pending",
              };
              const children = mapServiceLineItemsToStagedChildren(
                defaultStaged.clientLineId,
                capturedDefault.serviceLineItems
              );
              return {
                ...d,
                stagedCatalogDirty: true,
                stagedCatalogItems: ensureItemsHaveParentService([
                  ...currentItems,
                  defaultStaged,
                  ...children,
                ]),
              };
            })
          );
        }, 400);
      }
    },
    onError: (_e, variables) => {
      const msg = t("errorToast");
      setConcernDrafts((prev) =>
        prev.map((d) => {
          if (d.id !== variables.draft.id) return d;
          return {
            ...d,
            stagedCatalogDirty: true,
            stagedCatalogItems: (d.stagedCatalogItems ?? []).map((s) => ({
              ...s,
              saveStatus: "error" as const,
              errorMessage: msg,
            })),
          };
        })
      );
      toast.error(msg);
    },
  });

  useStagedCatalogFlush({
    concernDrafts,
    estimateId: orderShell?.estimateId,
    saveStagedDraft: saveStagedMutation.mutateAsync,
  });

  const isAutosaving = useMemo(
    () =>
      saveStagedMutation.isPending ||
      concernDrafts.some(
        (draft) =>
          draft.stagedCatalogDirty === true ||
          (draft.stagedCatalogItems ?? []).some((item) => item.saveStatus === "pending"),
      ),
    [concernDrafts, saveStagedMutation.isPending],
  );

  useEffect(() => {
    const estimateId = orderShell?.estimateId;
    if (!estimateId) return;

    concernDrafts.forEach((draft, index) => {
      if (draft.serverConcernId) return;
      if (concernPersistInFlightRef.current.has(draft.id)) return;

      concernPersistInFlightRef.current.add(draft.id);

      void (async () => {
        try {
          const body = mapDraftToPostOrderConcernBody(normalizeDraftForPost(draft), estimateId, index);
          const created = await postOrderConcern(body, scope);
          const usageConcernId = draft.catalogConcernId?.trim();
          const shouldBumpUsage =
            usageConcernId != null &&
            usageConcernId.length > 0 &&
            !draft.usageBumped;
          setConcernDrafts((prev) =>
            prev.map((row) =>
              row.id === draft.id
                ? {
                    ...row,
                    serverConcernId: created._id,
                    usageBumped:
                      shouldBumpUsage && row.catalogConcernId === draft.catalogConcernId
                        ? true
                        : row.usageBumped,
                  }
                : row,
            ),
          );
          if (shouldBumpUsage) {
            void markConcernCatalogUsed(usageConcernId, {
              companyId: selectedCompanyId,
              shopId: selectedShopId,
            }).catch(() => undefined);
          }
          const persistCatalogId = draft.catalogConcernId?.trim();
          if (persistCatalogId && created._id) {
            void upsertEstimateConcernCatalogLink(
              estimateId,
              { autoleapConcernId: created._id, catalogConcernId: persistCatalogId },
              scope,
            ).catch(() => undefined);
          }
          void queryClient.invalidateQueries({ queryKey: repairOrderKeys.all });
          void queryClient.invalidateQueries({ queryKey: workboardKeys.all });
        } catch {
          toast.error(t("errorToast"));
        } finally {
          concernPersistInFlightRef.current.delete(draft.id);
        }
      })();
    });
  }, [
    concernDrafts,
    orderShell?.estimateId,
    queryClient,
    scope,
    selectedCompanyId,
    selectedShopId,
    t,
  ]);

  const headerEstimateTitle = useMemo(
    () =>
      selectedCustomer && selectedVehicle
        ? (orderShell?.title?.trim() ?? buildDefaultRepairOrderTitle(selectedCustomer, selectedVehicle))
        : null,
    [orderShell?.title, selectedCustomer, selectedVehicle]
  );

  const flowBusy = shellMutation.isPending;

  const paperCanvasMode: PaperCanvasMode = useMemo(() => {
    if (flowStep === "selection") return "placeholder";
    return concernCanvasStep === "work" ? "concerns_work" : "concerns_intake";
  }, [flowStep, concernCanvasStep]);

  const selectedConcernId = useMemo(() => {
    if (flowStep !== "concerns" || concernCanvasStep !== "work") return null;
    if (pickedConcernId && concernDrafts.some((d) => d.id === pickedConcernId)) {
      return pickedConcernId;
    }
    return concernDrafts[0]?.id ?? null;
  }, [flowStep, concernCanvasStep, concernDrafts, pickedConcernId]);

  const selectedDraft = useMemo(
    () => concernDrafts.find((d) => d.id === selectedConcernId) ?? null,
    [concernDrafts, selectedConcernId]
  );

  useEffect(() => {
    const catalogId = selectedDraft?.catalogConcernId?.trim();
    if (catalogId) {
      setPreferCatalogSuggestions(true);
    }
  }, [selectedConcernId, selectedDraft?.catalogConcernId]);

  const activeFocusedServiceId = useMemo(() => {
    if (!focusedServiceId) return null;
    const hasFocusedService = (selectedDraft?.stagedCatalogItems ?? []).some(
      (item) => item.clientLineId === focusedServiceId && item.catalogKind === "service"
    );
    return hasFocusedService ? focusedServiceId : null;
  }, [focusedServiceId, selectedDraft]);

  const selectedConcernIdRef = useRef<string | null>(selectedConcernId);
  useEffect(() => {
    selectedConcernIdRef.current = selectedConcernId;
  }, [selectedConcernId]);

  const requestBootstrapServiceNameRefinement = useCallback(
    (input: {
      draftId: string;
      serviceLineId: string;
      lineTitles: string[];
      fallbackTitle: string;
      locale: string;
    }) => {
      void (async () => {
        const suggested = await postSuggestServiceName({
          lineTitles: input.lineTitles,
          locale: input.locale,
        });
        if (!suggested) return;
        setConcernDrafts((prev) =>
          prev.map((draft) => {
            if (draft.id !== input.draftId) return draft;
            const items = draft.stagedCatalogItems ?? [];
            const nextItems = items.map((item) => {
              if (
                item.clientLineId === input.serviceLineId &&
                item.catalogKind === "service" &&
                item.title === input.fallbackTitle
              ) {
                return { ...item, title: suggested };
              }
              return item;
            });
            return { ...draft, stagedCatalogItems: nextItems };
          })
        );
      })();
    },
    []
  );

  const assignPendingPartsTechPart = useCallback(
    (input: {
      item: PartsTechPendingItem;
      concernId: string;
      parentServiceId: string | null;
    }): AssignPartBootstrapResult => {
      const draftSnapshot = concernDraftsRef.current.find((d) => d.id === input.concernId);
      const itemsSnapshot = draftSnapshot?.stagedCatalogItems ?? [];
      const hasService = itemsSnapshot.some((row) => row.catalogKind === "service");

      let bootstrap: ConcernStagedCatalogItem | null = null;
      let parentServiceId = input.parentServiceId;

      if (!parentServiceId) {
        if (!hasService) {
          bootstrap = buildAutoServiceForEmptyConcern({
            nameEn: input.item.title,
            locale,
          });
          parentServiceId = bootstrap.clientLineId;
        } else {
          const focusedOk =
            activeFocusedServiceId &&
            itemsSnapshot.some(
              (row) =>
                row.clientLineId === activeFocusedServiceId && row.catalogKind === "service"
            );
          parentServiceId =
            (focusedOk ? activeFocusedServiceId : null) ??
            itemsSnapshot.find((row) => row.catalogKind === "service")?.clientLineId ??
            null;
        }
      }

      if (!parentServiceId) {
        toast.error(t("partstech.noServiceSelected"));
        return { ok: false };
      }

      let assigned = false;
      setConcernDrafts((prev) =>
        prev.map((draft) => {
          if (draft.id !== input.concernId) return draft;

          let baseItems = [...(draft.stagedCatalogItems ?? [])];

          if (bootstrap) {
            baseItems = [...baseItems, bootstrap];
          }

          const serviceExists = baseItems.some(
            (row) => row.clientLineId === parentServiceId && row.catalogKind === "service"
          );
          if (!serviceExists) return draft;

          assigned = true;
          const nextItems = ensureItemsHaveParentService([
            ...baseItems,
            mapPartsTechPendingToStaged(input.item, parentServiceId),
          ]);
          return {
            ...draft,
            stagedCatalogDirty: true,
            stagedCatalogItems: nextItems,
          };
        })
      );

      if (!assigned) {
        toast.error(t("partstech.noServiceSelected"));
        return { ok: false };
      }
      if (bootstrap) {
        requestBootstrapServiceNameRefinement({
          draftId: input.concernId,
          serviceLineId: bootstrap.clientLineId,
          lineTitles: [input.item.title],
          fallbackTitle: bootstrap.title,
          locale,
        });
      }
      return {
        ok: true,
        parentServiceId,
        bootstrapped: bootstrap !== null,
      };
    },
    [activeFocusedServiceId, locale, requestBootstrapServiceNameRefinement, t]
  );

  const assignNapaPart = useCallback(
    (input: {
      part: NapaRoPart;
      concernId: string;
      parentServiceId: string | null;
    }): AssignPartBootstrapResult => {
      const draftSnapshot = concernDraftsRef.current.find((d) => d.id === input.concernId);
      const itemsSnapshot = draftSnapshot?.stagedCatalogItems ?? [];
      const hasService = itemsSnapshot.some((row) => row.catalogKind === "service");

      let bootstrap: ConcernStagedCatalogItem | null = null;
      let parentServiceId = input.parentServiceId;

      if (!parentServiceId) {
        if (!hasService) {
          bootstrap = buildAutoServiceForEmptyConcern({
            nameEn: input.part.title,
            locale,
          });
          parentServiceId = bootstrap.clientLineId;
        } else {
          const focusedOk =
            activeFocusedServiceId &&
            itemsSnapshot.some(
              (row) =>
                row.clientLineId === activeFocusedServiceId && row.catalogKind === "service"
            );
          parentServiceId =
            (focusedOk ? activeFocusedServiceId : null) ??
            itemsSnapshot.find((row) => row.catalogKind === "service")?.clientLineId ??
            null;
        }
      }

      if (!parentServiceId) {
        toast.error(t("napa.noServiceSelected"));
        return { ok: false };
      }

      let assigned = false;
      setConcernDrafts((prev) =>
        prev.map((draft) => {
          if (draft.id !== input.concernId) return draft;

          let baseItems = [...(draft.stagedCatalogItems ?? [])];

          if (bootstrap) {
            baseItems = [...baseItems, bootstrap];
          }

          const serviceExists = baseItems.some(
            (row) =>
              row.clientLineId === parentServiceId && row.catalogKind === "service"
          );
          if (!serviceExists) return draft;

          assigned = true;
          const nextItems = ensureItemsHaveParentService([
            ...baseItems,
            mapNapaRoPartToStaged(input.part, parentServiceId),
          ]);
          return {
            ...draft,
            stagedCatalogDirty: true,
            stagedCatalogItems: nextItems,
          };
        })
      );

      if (!assigned) {
        toast.error(t("napa.noServiceSelected"));
        return { ok: false };
      }
      if (bootstrap) {
        requestBootstrapServiceNameRefinement({
          draftId: input.concernId,
          serviceLineId: bootstrap.clientLineId,
          lineTitles: [input.part.title],
          fallbackTitle: bootstrap.title,
          locale,
        });
      }
      return {
        ok: true,
        parentServiceId,
        bootstrapped: bootstrap !== null,
      };
    },
    [activeFocusedServiceId, locale, requestBootstrapServiceNameRefinement, t]
  );

  const resolveDropTarget = useCallback((overId: string) => {
    let concernId: string | null =
      parseConcernDropId(overId) ?? parseConcernHeaderDropId(overId);
    let parentServiceId: string | null = null;

    const serviceAddConcernId = parseServiceAddDropId(overId);
    if (serviceAddConcernId) {
      concernId = serviceAddConcernId;
    }

    if (!concernId) {
      const overContainer = parseDropContainerId(overId);
      if (overContainer) {
        concernId = overContainer.concernId;
        parentServiceId = overContainer.parentServiceId;
      }
    }

    if (!concernId) {
      const overRow = parseDropRowId(overId);
      if (overRow) {
        concernId = overRow.concernId;
        const targetDraft = concernDraftsRef.current.find((draft) => draft.id === overRow.concernId);
        const rowItem = targetDraft?.stagedCatalogItems?.find(
          (item) => item.clientLineId === overRow.lineItemId
        );
        if (rowItem) {
          parentServiceId =
            rowItem.catalogKind === "service"
              ? rowItem.clientLineId
              : rowItem.parentServiceId ?? null;
        }
      }
    }

    return { concernId, parentServiceId };
  }, []);

  const handleDropSuggestion = useCallback(
    (
      draftId: string,
      suggestion: ConcernCatalogSuggestion,
      options?: { parentServiceId?: string | null }
    ): DropSuggestionResult | null => {
      const draft = concernDraftsRef.current.find((d) => d.id === draftId);
      if (!draft) return null;
      const estimateId = orderShellRef.current?.estimateId;
      if (!estimateId) {
        toast.error(t("errorToast"));
        return null;
      }

      const items = draft.stagedCatalogItems ?? [];
      const hasService = items.some((row) => row.catalogKind === "service");

      let parentServiceId: string | undefined =
        suggestion.kind === "service"
          ? undefined
          : (options?.parentServiceId ?? activeFocusedServiceId ?? undefined);

      let bootstrap: ConcernStagedCatalogItem | null = null;

      if (suggestion.kind !== "service") {
        if (!parentServiceId) {
          if (!hasService) {
            bootstrap = buildAutoServiceForEmptyConcern({
              nameEn: suggestion.title,
              nameFr: suggestion.titleFr,
              locale,
            });
            parentServiceId = bootstrap.clientLineId;
          } else {
            const focusedOk =
              activeFocusedServiceId &&
              items.some(
                (row) =>
                  row.clientLineId === activeFocusedServiceId && row.catalogKind === "service"
              );
            parentServiceId =
              (focusedOk ? activeFocusedServiceId : null) ??
              items.find((row) => row.catalogKind === "service")?.clientLineId ??
              undefined;
          }
        }
      }

      if (suggestion.kind !== "service" && !parentServiceId) {
        toast.error(t("errorToast"));
        return null;
      }

      const staged = stagedItemFromSuggestion(suggestion, parentServiceId);

      const focusServiceId =
        suggestion.kind === "service" ? staged.clientLineId : (parentServiceId as string);

      setConcernDrafts((prev) =>
        prev.map((d) => {
          if (d.id !== draftId) return d;

          let nextItems = [...(d.stagedCatalogItems ?? [])];

          if (bootstrap) {
            nextItems = [...nextItems, bootstrap];
          }

          nextItems.push(staged);
          if (suggestion.kind === "service") {
            nextItems.push(
              ...mapServiceLineItemsToStagedChildren(staged.clientLineId, suggestion.serviceLineItems)
            );
          }
          const normalizedItems = ensureItemsHaveParentService(nextItems);

          return { ...d, stagedCatalogDirty: true, stagedCatalogItems: normalizedItems };
        })
      );

      if (bootstrap) {
        const lineTitles = [suggestion.title.trim()].filter((x) => x.length > 0);
        const sub = suggestion.subtitle?.trim();
        if (sub && sub.length <= 120) {
          lineTitles.push(sub);
        }
        requestBootstrapServiceNameRefinement({
          draftId,
          serviceLineId: bootstrap.clientLineId,
          lineTitles,
          fallbackTitle: bootstrap.title,
          locale,
        });
      }

      return {
        stagedClientLineId: staged.clientLineId,
        focusServiceId,
        focusAddRowInput: bootstrap !== null,
      };
    },
    [activeFocusedServiceId, locale, requestBootstrapServiceNameRefinement, t]
  );

  const toggleRailSuggestionRef = useCallback((ref: string) => {
    setRailSelectedRefs((prev) => {
      const next = new Set(prev);
      if (next.has(ref)) next.delete(ref);
      else next.add(ref);
      return next;
    });
  }, []);

  const clearRailSelection = useCallback(() => {
    setRailSelectedRefs(new Set());
  }, []);

  const handleMultiDropSuggestions = useCallback(
    (
      draftId: string,
      orderedSuggestions: ConcernCatalogSuggestion[],
      target: { concernId: string; parentServiceId: string | null }
    ): DropSuggestionResult | null => {
      if (orderedSuggestions.length === 0) return null;
      const draft = concernDraftsRef.current.find((d) => d.id === draftId);
      if (!draft) return null;
      if (!orderShellRef.current?.estimateId) {
        toast.error(t("errorToast"));
        return null;
      }

      const baseItems = [...(draft.stagedCatalogItems ?? [])];
      const dropParentServiceId = target.parentServiceId;
      const servicesOrdered = orderedSuggestions.filter((s) => s.kind === "service");
      const nonServicesOrdered = orderedSuggestions.filter((s) => s.kind !== "service");

      let nextItems = [...baseItems];
      let focusServiceId = "";
      const focusAddRowInput = false;
      let lastStagedClientLineId = "";

      if (dropParentServiceId) {
        const svcRow = baseItems.find(
          (i) => i.clientLineId === dropParentServiceId && i.catalogKind === "service"
        );
        if (!svcRow) {
          toast.error(t("errorToast"));
          return null;
        }
        const pid = dropParentServiceId;
        for (const sugg of orderedSuggestions) {
          if (sugg.kind === "service") {
            nextItems = nextItems.concat(
              mapServiceLineItemsToStagedChildren(pid, sugg.serviceLineItems)
            );
          } else {
            const line = stagedItemFromSuggestion(sugg, pid);
            lastStagedClientLineId = line.clientLineId;
            nextItems.push(line);
          }
        }
        focusServiceId = pid;
      } else if (servicesOrdered.length === 1) {
        const onlySvc = servicesOrdered[0];
        if (!onlySvc) return null;
        const stagedService = stagedItemFromSuggestion(onlySvc, undefined);
        const sid = stagedService.clientLineId;
        lastStagedClientLineId = sid;
        nextItems.push(stagedService);
        nextItems = nextItems.concat(
          mapServiceLineItemsToStagedChildren(sid, onlySvc.serviceLineItems)
        );
        for (const ns of nonServicesOrdered) {
          const line = stagedItemFromSuggestion(ns, sid);
          lastStagedClientLineId = line.clientLineId;
          nextItems.push(line);
        }
        focusServiceId = sid;
      } else if (servicesOrdered.length > 1) {
        let firstSid: string | null = null;
        for (const svc of servicesOrdered) {
          const stagedService = stagedItemFromSuggestion(svc, undefined);
          const sid = stagedService.clientLineId;
          if (firstSid === null) firstSid = sid;
          lastStagedClientLineId = sid;
          nextItems.push(stagedService);
          nextItems = nextItems.concat(
            mapServiceLineItemsToStagedChildren(sid, svc.serviceLineItems)
          );
        }
        const attachPid = firstSid ?? "";
        for (const ns of nonServicesOrdered) {
          const line = stagedItemFromSuggestion(ns, attachPid);
          lastStagedClientLineId = line.clientLineId;
          nextItems.push(line);
        }
        focusServiceId = firstSid ?? "";
      } else {
        const wrapper = buildRepairMaintenanceServiceWrapper(locale);
        const wid = wrapper.clientLineId;
        nextItems.push(wrapper);
        for (const ns of nonServicesOrdered) {
          const line = stagedItemFromSuggestion(ns, wid);
          lastStagedClientLineId = line.clientLineId;
          nextItems.push(line);
        }
        focusServiceId = wid;
        const seedTitles = nonServicesOrdered
          .map((ns) => ns.title.trim())
          .filter((t) => t.length > 0);
        if (seedTitles.length > 0) {
          requestBootstrapServiceNameRefinement({
            draftId,
            serviceLineId: wid,
            lineTitles: seedTitles,
            fallbackTitle: wrapper.title,
            locale,
          });
        }
      }

      setConcernDrafts((prev) =>
        prev.map((d) =>
          d.id === draftId
            ? {
                ...d,
                stagedCatalogDirty: true,
                stagedCatalogItems: ensureItemsHaveParentService(nextItems),
              }
            : d
        )
      );

      clearRailSelection();
      return {
        stagedClientLineId: lastStagedClientLineId,
        focusServiceId,
        focusAddRowInput,
      };
    },
    [clearRailSelection, locale, requestBootstrapServiceNameRefinement, t]
  );

  const executeLaborFromPart = useCallback(
    async (payload: LaborContextDialogPayload, ctx: LaborTimeContext) => {
      const { draftId, lineId, partTerminologyNum, itemTitle, parentServiceId } = payload;

      setLaborLookupLoadingIds((prev) => new Set(prev).add(lineId));
      try {
        const selectionSummary: LaborTimeEstimateSelectionSummary = {
          vehicle: selectedVehicle
            ? {
                yearid: selectedVehicle.year,
                make: typeof selectedVehicle.make === "string" ? selectedVehicle.make : undefined,
                model: typeof selectedVehicle.model === "string" ? selectedVehicle.model : undefined,
                engine:
                  ctx.engine ??
                  (typeof selectedVehicle.engine === "string" ? selectedVehicle.engine : undefined),
                transmission:
                  typeof selectedVehicle.transmission === "string"
                    ? selectedVehicle.transmission
                    : undefined,
                drivetype:
                  typeof selectedVehicle.driveType === "string" ? selectedVehicle.driveType : undefined,
                ...(ctx.trim ? { trim: ctx.trim } : {}),
              }
            : undefined,
          job: {
            PartTerminologyID: partTerminologyNum,
            PartTerminologyName: itemTitle,
            ...(ctx.positionId != null && ctx.position
              ? { PositionID: ctx.positionId, position: ctx.position }
              : {}),
            ...(ctx.operation ? { operation: ctx.operation } : {}),
          },
        };

        const [estimate, laborInit] = await Promise.all([
          laborTimeEstimateMutation.mutateAsync(selectionSummary),
          getCatalogLaborInitData(selectedCompanyId, selectedShopId),
        ]);

        const defaultPricing =
          laborInit.pricings?.find((p) => p.default) ?? laborInit.pricings?.[0];
        const unitPrice =
          typeof defaultPricing?.rate === "number" && Number.isFinite(defaultPricing.rate)
            ? defaultPricing.rate
            : 0;

        const laborLine: ConcernStagedCatalogItem = {
          clientLineId: createConcernStagedItemId(),
          catalogKind: "labor",
          parentServiceId,
          catalogId: "",
          title: t("laborLookup.generatedTitle", { partName: itemTitle }),
          lineItemType: "labor",
          quantity: estimate.labor_hours,
          unitPrice,
          isTaxable: false,
          subtitle: t("laborLookup.subtitle", {
            timeBand: estimate.time_band,
            confidence: estimate.confidence,
          }),
          saveStatus: "pending",
        };

        setConcernDrafts((prev) =>
          prev.map((d) => {
            if (d.id !== draftId) return d;
            const nextItems = [...(d.stagedCatalogItems ?? []), laborLine];
            return {
              ...d,
              stagedCatalogDirty: true,
              stagedCatalogItems: ensureItemsHaveParentService(nextItems),
            };
          })
        );

        toast.success(t("laborLookup.success"));
      } catch (err) {
        const message = err instanceof Error ? err.message : t("laborLookup.errorGeneric");
        toast.error(message.length > 0 ? message : t("laborLookup.errorGeneric"));
      } finally {
        setLaborLookupLoadingIds((prev) => {
          const next = new Set(prev);
          next.delete(lineId);
          return next;
        });
      }
    },
    [laborTimeEstimateMutation, selectedCompanyId, selectedShopId, selectedVehicle, t]
  );

  const handleLaborContextConfirmed = useCallback(
    (ctx: LaborTimeContext) => {
      const payload = laborContextDialogRef.current;
      setLaborContextDialog(null);
      if (payload) void executeLaborFromPart(payload, ctx);
    },
    [executeLaborFromPart]
  );

  const handleLaborContextCancel = useCallback(() => {
    setLaborContextDialog(null);
  }, []);

  const handleAddLaborFromPart = useCallback(
    (draftId: string, lineId: string) => {
      const draft = concernDraftsRef.current.find((d) => d.id === draftId);
      const item = draft?.stagedCatalogItems?.find((s) => s.clientLineId === lineId);
      if (!item || (item.catalogKind !== "partLookup" && item.catalogKind !== "part")) {
        return;
      }
      const tid = item.partTerminologyID?.trim();
      if (!tid) return;
      if (!item.parentServiceId) {
        toast.error(t("laborLookup.errorNeedsParent"));
        return;
      }
      const estimateId = orderShellRef.current?.estimateId;
      if (!estimateId) {
        toast.error(t("errorToast"));
        return;
      }
      const partTerminologyNum = Number(tid);
      if (!Number.isFinite(partTerminologyNum)) {
        toast.error(t("laborLookup.errorInvalidTerminology"));
        return;
      }

      setLaborContextDialog({
        draftId,
        lineId,
        partTerminologyNum,
        itemTitle: item.title,
        parentServiceId: item.parentServiceId,
      });
    },
    [t]
  );

  function resetConcernsState() {
    setConcernDrafts([]);
    setPendingPartsTechParts([]);
    setIsAddingConcern(false);
    setIsConcernInputFocused(false);
    setPreferCatalogSuggestions(false);
    setConcernCanvasStep("intake");
    setPickedConcernId(null);
    setFocusedServiceId(null);
    setAutoEditServiceId(null);
    setServiceSearchConcernId(null);
    setServiceSearchQuery("");
    setTireQuoteConcernId(null);
    parseGenerationRef.current += 1;
  }

  function handlePickCustomer(c: Customer) {
    setSelectedCustomer(c);
    setSelectedVehicle(null);
    setOrderShell(null);
    setFlowStep("selection");
    resetConcernsState();
  }

  function handlePickVehicle(v: CustomerVehicleDetail) {
    if (!selectedCustomer) return;
    setSelectedVehicle(v);
    setOrderShell(null);
    setFlowStep("concerns");
    resetConcernsState();
    requestAnimationFrame(() => {
      document.getElementById("add-concern-textarea")?.focus();
    });
  }

  function handleIntakeNext(rawInput: string) {
    const trimmed = rawInput.trim();
    if (trimmed.length === 0) {
      toast.error(t("concernsParseEmpty"));
      return;
    }

    setPreferCatalogSuggestions(false);

    const gen = parseGenerationRef.current;
    setActiveParseCount((c) => c + 1);

    void (async () => {
      try {
        const suggestions = await postConcernator({ userInput: trimmed }, scope);
        if (gen !== parseGenerationRef.current) return;

        const parsedDrafts = repairOrderDraftsFromSuggestions(suggestions).filter(
          (d) => d.notes.length > 0 || d.category.length > 0
        );
        if (parsedDrafts.length === 0) {
          toast.message(t("concernsParseNoResults"));
          return;
        }
        setConcernCanvasStep("work");

        const shouldAppend = concernDraftsRef.current.length > 0;
        if (shouldAppend) {
          setConcernDrafts((prev) => [...prev, ...parsedDrafts]);
        } else {
          setConcernDrafts(parsedDrafts);
        }

        if (!selectedCustomer || !selectedVehicle) return;
        if (orderShellRef.current?.estimateId || shellCreateInFlightRef.current || shouldAppend) return;
        shellCreateInFlightRef.current = true;
        shellMutation.mutate(
          { customer: selectedCustomer, vehicle: selectedVehicle, concernDrafts: parsedDrafts },
          {
            onError: () => {
              toast.error(t("errorToast"));
            },
            onSettled: () => {
              shellCreateInFlightRef.current = false;
            },
          }
        );
      } catch {
        if (gen !== parseGenerationRef.current) return;
        toast.error(t("errorToast"));
      } finally {
        setActiveParseCount((c) => c - 1);
      }
    })();
  }

  const commandBar = useCommandBar({
    enabled: ready && flowStep === "concerns",
    selectedConcern: selectedDraft,
    selectedConcernId,
    focusedServiceId: activeFocusedServiceId,
    companyId: selectedCompanyId,
    shopId: selectedShopId,
    onSubmitConcernsInput: handleIntakeNext,
  });

  const rankedCatalogConcernsQuery = useRankedCatalogConcerns({
    // Prefetch as soon as New RO is loaded (tenant context ready), then reveal later in concerns flow.
    enabled: ready && !isParsing,
    companyId: selectedCompanyId,
    shopId: selectedShopId,
  });
  const deferredServicesQuery = useVehicleDeferredServices({
    enabled: ready && flowStep === "concerns",
    vehicleId: selectedVehicle?._id ?? null,
    companyId: selectedCompanyId,
    shopId: selectedShopId,
  });

  const serviceSearch = useServiceSearch({
    query: serviceSearchQuery,
    companyId: selectedCompanyId,
    shopId: selectedShopId,
    enabled: ready && flowStep === "concerns" && serviceSearchConcernId != null,
  });

  const activeLineItemSearchQuery = activeFocusedServiceId
    ? (lineItemSearchByService[activeFocusedServiceId] ?? "")
    : "";
  const activeLineItemTypeFilter = activeFocusedServiceId
    ? (lineItemTypeFilterByService[activeFocusedServiceId] ?? "all")
    : "all";

  const lineItemSearch = useLineItemSearch({
    query: activeLineItemSearchQuery,
    typeFilter: activeLineItemTypeFilter,
    companyId: selectedCompanyId,
    shopId: selectedShopId,
    enabled: ready && flowStep === "concerns" && activeFocusedServiceId != null,
  });

  const recentLineItems = useRecentLineItems({
    concernDrafts,
    vehicle: selectedVehicle,
    advisorStorageKey: selectedShopId,
  });

  const prefetchConcernLinkedServices = useCallback(
    (concern: ConcernCatalogRecord) => {
      const concernId = concern.id.trim();
      if (
        concernId.length === 0 ||
        concern.linkedItems.length === 0 ||
        selectedCompanyId == null ||
        selectedShopId == null
      ) {
        return;
      }

      const queryOptions = getConcernLinkedItemsQueryOptions({
        concernId,
        locale,
        companyId: selectedCompanyId,
        shopId: selectedShopId,
      });
      const queryState = queryClient.getQueryState(queryOptions.queryKey);
      if (queryState?.status === "success") {
        return;
      }

      void queryClient.prefetchQuery(queryOptions);
    },
    [locale, queryClient, selectedCompanyId, selectedShopId]
  );

  useEffect(() => {
    const rankedConcerns = rankedCatalogConcernsQuery.data;
    if (!rankedConcerns || rankedConcerns.length === 0) {
      return;
    }

    rankedConcerns
      .filter((concern) => concern.linkedItems.length > 0)
      .slice(0, 3)
      .forEach((concern) => {
        prefetchConcernLinkedServices(concern);
      });
  }, [prefetchConcernLinkedServices, rankedCatalogConcernsQuery.data]);

  const handleClickAddSuggestion = useCallback(
    (suggestion: ConcernCatalogSuggestion) => {
      if (!selectedConcernId) {
        toast.error(t("errorToast"));
        return;
      }
      const result = handleDropSuggestion(selectedConcernId, suggestion);
      // Services added from the rail should not auto-expand the service's search row.
      // Only update focusedServiceId for non-service items (so the receiving service is visible)
      // or when the bootstrap auto-focus flow is active.
      if (result && suggestion.kind !== "service") {
        if (!activeFocusedServiceId) {
          setFocusedServiceId(result.focusServiceId);
        }
        if (result.focusAddRowInput) {
          setFocusedServiceId(result.focusServiceId);
          requestAddLineInputFocus(result.focusServiceId);
        }
      }
    },
    [activeFocusedServiceId, handleDropSuggestion, requestAddLineInputFocus, selectedConcernId, t]
  );

  const handlePartLookupPickerSelect = useCallback(
    (selection: PartLookupSelection) => {
      const titleSuffix = selection.position && selection.position !== "Default"
        ? ` (${selection.position})`
        : "";
      const suggestion: ConcernCatalogSuggestion = {
        ref: `partLookup:${selection.partTerminologyId.toString()}${titleSuffix}`,
        kind: "partLookup",
        catalogId: String(selection.partTerminologyId),
        title: `${selection.partTerminologyName}${titleSuffix}`,
        reason: "part-lookup-picker",
        confidence: 1,
        partTerminologyID: String(selection.partTerminologyId),
      };

      if (partLookupPickerContext?.source === "service") {
        handleDropSuggestion(partLookupPickerContext.concernId, suggestion, {
          parentServiceId: partLookupPickerContext.serviceId,
        });
        setPickedConcernId(partLookupPickerContext.concernId);
        setFocusedServiceId(partLookupPickerContext.serviceId);
      } else {
        handleClickAddSuggestion(suggestion);
      }

      setPartLookupPickerContext(null);
    },
    [handleClickAddSuggestion, handleDropSuggestion, partLookupPickerContext]
  );

  const handleOpenServicePartLookup = useCallback(
    (concernId: string, serviceId: string) => {
      setPickedConcernId(concernId);
      setFocusedServiceId(serviceId);
      setPartLookupPickerContext({ source: "service", concernId, serviceId });
    },
    []
  );

  const handleAssignPendingPartsTechPart = useCallback(
    (item: PartsTechPendingItem) => {
      if (!selectedConcernId || !activeFocusedServiceId) {
        toast.error(t("partstech.noServiceSelected"));
        return;
      }
      const assignResult = assignPendingPartsTechPart({
        item,
        concernId: selectedConcernId,
        parentServiceId: activeFocusedServiceId,
      });
      if (!assignResult.ok) return;

      setPendingPartsTechParts((prev) => prev.filter((candidate) => candidate.key !== item.key));
      setPickedConcernId(selectedConcernId);
      setFocusedServiceId(assignResult.parentServiceId);
      if (assignResult.bootstrapped) {
        requestAddLineInputFocus(assignResult.parentServiceId);
      }
    },
    [
      activeFocusedServiceId,
      assignPendingPartsTechPart,
      requestAddLineInputFocus,
      selectedConcernId,
      t,
    ]
  );

  const handleAssignNapaPart = useCallback(
    (part: NapaRoPart) => {
      if (!selectedConcernId || !activeFocusedServiceId) {
        toast.error(t("napa.noServiceSelected"));
        return;
      }
      const assignResult = assignNapaPart({
        part,
        concernId: selectedConcernId,
        parentServiceId: activeFocusedServiceId,
      });
      if (!assignResult.ok) return;

      setPickedConcernId(selectedConcernId);
      setFocusedServiceId(assignResult.parentServiceId);
      if (assignResult.bootstrapped) {
        requestAddLineInputFocus(assignResult.parentServiceId);
      }
    },
    [activeFocusedServiceId, assignNapaPart, requestAddLineInputFocus, selectedConcernId, t]
  );

  const handleAddBlankService = useCallback((draftId: string) => {
    const stagedId = createConcernStagedItemId();
    const blankService: ConcernStagedCatalogItem = {
      clientLineId: stagedId,
      catalogKind: "service",
      catalogId: stagedId,
      title: "Blank Service",
      subtitle: "Manual",
      saveStatus: "pending",
    };

    setConcernDrafts((prev) =>
      prev.map((draft) => {
        if (draft.id !== draftId) return draft;
        const nextItems = ensureItemsHaveParentService([...(draft.stagedCatalogItems ?? []), blankService]);
        return {
          ...draft,
          stagedCatalogDirty: true,
          stagedCatalogItems: nextItems,
        };
      })
    );
    setPickedConcernId(draftId);
    setFocusedServiceId(stagedId);
    setAutoEditServiceId(stagedId);
  }, []);

  const handleChangeServiceSearchQuery = useCallback((draftId: string, query: string) => {
    setPickedConcernId(draftId);
    setFocusedServiceId(null);
    setServiceSearchConcernId(draftId);
    setServiceSearchQuery(query);
  }, []);

  const handleSubmitServiceSearch = useCallback((draftId: string) => {
    setPickedConcernId(draftId);
    setFocusedServiceId(null);
    setServiceSearchConcernId(draftId);
  }, []);

  const handlePickCatalogService = useCallback(
    (draftId: string, service: CatalogServiceRow) => {
      const suggestion = mapCatalogServiceToSuggestion(service, { locale });
      const result = handleDropSuggestion(draftId, suggestion, { parentServiceId: null });
      if (result) {
        setPickedConcernId(draftId);
        setFocusedServiceId(result.focusServiceId);
      }
      setServiceSearchQuery("");
    },
    [handleDropSuggestion, locale]
  );

  const handleLineItemSearchQueryChange = useCallback((serviceId: string, query: string) => {
    setLineItemSearchByService((previous) => ({ ...previous, [serviceId]: query }));
  }, []);

  const handleLineItemTypeFilterChange = useCallback(
    (serviceId: string, type: ServiceAddTypeFilter) => {
      setLineItemTypeFilterByService((previous) => ({ ...previous, [serviceId]: type }));
    },
    []
  );

  const handleAddCatalogToFocusedService = useCallback(
    (
      concernId: string,
      parentServiceId: string,
      row: ServiceAddCatalogRow,
      source: "popover" | "palette"
    ) => {
      let dedupedToExisting = false;
      let nextQuantity = 1;
      const canDedupToExisting = row.catalogKind !== "discount";
      setConcernDrafts((previous) =>
        previous.map((draft) => {
          if (draft.id !== concernId) return draft;
          const staged = [...(draft.stagedCatalogItems ?? [])];
          const duplicateIndex = canDedupToExisting
            ? staged.findIndex(
                (item) =>
                  item.catalogKind !== "service" &&
                  item.catalogId === row.id &&
                  item.parentServiceId === parentServiceId
              )
            : -1;

          if (duplicateIndex >= 0) {
            const existing = staged[duplicateIndex]!;
            const quantity = (existing.quantity ?? 1) + 1;
            nextQuantity = quantity;
            dedupedToExisting = true;
            staged[duplicateIndex] = {
              ...existing,
              quantity,
              pulseUntil: Date.now() + 1_250,
            };
          } else {
            staged.push(mapCatalogRowToStaged({ row, parentServiceId }));
          }

          return {
            ...draft,
            stagedCatalogDirty: true,
            stagedCatalogItems: ensureItemsHaveParentService(staged),
          };
        })
      );

      recentLineItems.rememberPick(row);
      setPickedConcernId(concernId);
      setFocusedServiceId(parentServiceId);
      setLineItemSearchByService((previous) => ({ ...previous, [parentServiceId]: "" }));
      if (isAddPaletteOpen) {
        setIsAddPaletteOpen(false);
      }

      if (dedupedToExisting) {
        toast.success(
          t("addLineDuplicateIncremented", {
            name: getLocalizedText(row.title, row.titleFr, locale),
            qty: nextQuantity,
          })
        );
      }

      track("repair_orders.service_add_pick", {
        feature: FeatureKey.REPAIR_ORDERS,
        shop_id: selectedShopId ?? undefined,
        company_id: selectedCompanyId ?? undefined,
        catalog_kind:
          row.catalogKind === "fee" || row.catalogKind === "discount" ? undefined : row.catalogKind,
        source,
        deduped_to_existing: dedupedToExisting,
      });
    },
    [
      isAddPaletteOpen,
      locale,
      recentLineItems,
      selectedCompanyId,
      selectedShopId,
      t,
    ]
  );

  const handleOpenAddPalette = useCallback(
    (concernId: string, parentServiceId: string, via: "kbd" | "link") => {
      setPickedConcernId(concernId);
      setFocusedServiceId(parentServiceId);
      setAddPaletteTarget({ concernId, parentServiceId });
      setIsAddPaletteOpen(true);
      track("repair_orders.service_add_palette_open", {
        feature: FeatureKey.REPAIR_ORDERS,
        company_id: selectedCompanyId ?? undefined,
        shop_id: selectedShopId ?? undefined,
        via,
      });
    },
    [selectedCompanyId, selectedShopId]
  );

  const handleOpenTireQuoteForService = useCallback(
    (draftId: string, serviceId: string) => {
      setPickedConcernId(draftId);
      setFocusedServiceId(serviceId);
      setTireQuoteConcernId(draftId);
      setTireQuoteParentServiceId(serviceId);
    },
    []
  );

  const handleOverflowPick = useCallback(
    (
      _draftId: string,
      _serviceId: string,
      action: "tire_quote" | "tire_storage" | "discount" | "ro_fee"
    ) => {
      track("repair_orders.service_add_overflow_pick", {
        feature: FeatureKey.REPAIR_ORDERS,
        company_id: selectedCompanyId ?? undefined,
        shop_id: selectedShopId ?? undefined,
        overflow_action: action,
      });
    },
    [selectedCompanyId, selectedShopId]
  );

  const handleOverflowOpen = useCallback(
    () => {
      track("repair_orders.service_add_overflow_open", {
        feature: FeatureKey.REPAIR_ORDERS,
        company_id: selectedCompanyId ?? undefined,
        shop_id: selectedShopId ?? undefined,
      });
    },
    [selectedCompanyId, selectedShopId]
  );

  const registerAddRowInputRef = useCallback((serviceId: string, node: HTMLInputElement | null) => {
    addRowInputRefs.current[serviceId] = node;
  }, []);

  useLayoutEffect(() => {
    const pending = pendingFocusAddRowServiceIdRef.current;
    if (!pending) return;

    // Pending focus is stale if the user navigated to a different service. Clear it so we
    // cannot focus-open the add-line search later when focusedServiceId returns to this id.
    if (focusedServiceId !== pending) {
      pendingFocusAddRowServiceIdRef.current = null;
      return;
    }

    const tryFocus = (): boolean => {
      const input = addRowInputRefs.current[pending];
      if (input) {
        input.focus();
        pendingFocusAddRowServiceIdRef.current = null;
        return true;
      }
      return false;
    };
    if (tryFocus()) return;
    const frame = requestAnimationFrame(() => {
      tryFocus();
    });
    return () => cancelAnimationFrame(frame);
  }, [concernDrafts, focusedServiceId]);

  const findConcernIdForService = useCallback((serviceId: string | null): string | null => {
    if (!serviceId) return null;
    const match = concernDraftsRef.current.find((draft) =>
      (draft.stagedCatalogItems ?? []).some(
        (item) => item.catalogKind === "service" && item.clientLineId === serviceId
      )
    );
    return match?.id ?? null;
  }, []);

  useEffect(() => {
    const handleGlobalShortcuts = (event: KeyboardEvent) => {
      const activeElement = document.activeElement as HTMLElement | null;
      const isTypingTarget =
        activeElement != null &&
        (activeElement.tagName === "INPUT" ||
          activeElement.tagName === "TEXTAREA" ||
          activeElement.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        if (!activeFocusedServiceId) return;
        event.preventDefault();
        const concernId = findConcernIdForService(activeFocusedServiceId);
        if (!concernId) return;
        handleOpenAddPalette(concernId, activeFocusedServiceId, "kbd");
        return;
      }

      if (event.key === "/" && !isTypingTarget && activeFocusedServiceId) {
        event.preventDefault();
        const input = addRowInputRefs.current[activeFocusedServiceId];
        input?.focus();
      }
    };

    window.addEventListener("keydown", handleGlobalShortcuts);
    return () => window.removeEventListener("keydown", handleGlobalShortcuts);
  }, [activeFocusedServiceId, findConcernIdForService, handleOpenAddPalette]);

  const handleOpenTireQuote = useCallback((draftId: string) => {
    setPickedConcernId(draftId);
    setFocusedServiceId(null);
    setTireQuoteConcernId(draftId);
    setTireQuoteParentServiceId(null);
  }, []);

  const handleApplyTireQuote = useCallback(
    (payload: TireQuoteSubmission) => {
      const concernId = tireQuoteConcernId;
      if (!concernId) return;

      let firstServiceId: string | null = null;
      setConcernDrafts((prev) =>
        prev.map((draft) => {
          if (draft.id !== concernId) return draft;
          const nextItems = [...(draft.stagedCatalogItems ?? [])];
          const targetParentServiceId = tireQuoteParentServiceId;

          if (targetParentServiceId) {
            payload.tires.forEach((selected) => {
              const record = selected.record;
              const tireTitle = record.title || "Tire";
              const tireSubtitle = [record.size, record.season, record.source]
                .filter(Boolean)
                .join(" • ");

              nextItems.push({
                clientLineId: createConcernStagedItemId(),
                catalogKind: "tire",
                catalogId: `tire:${record.source}:${record.sourceId}`,
                parentServiceId: targetParentServiceId,
                title: tireTitle,
                subtitle: tireSubtitle || undefined,
                lineItemType: "tire",
                quantity: selected.quantity,
                unitPrice: record.price,
                isTaxable: true,
                saveStatus: "pending",
              });
            });

            payload.addOns.forEach((addOn) => {
              addOn.items.forEach((item) => {
                nextItems.push({
                  clientLineId: createConcernStagedItemId(),
                  catalogKind: mapTireQuoteLineItemKind(item.type),
                  parentServiceId: targetParentServiceId,
                  catalogId: item.itemId || `${targetParentServiceId}:${item.title}`,
                  title: item.title,
                  lineItemType: item.type,
                  quantity: typeof item.count === "number" && item.count > 0 ? item.count : 1,
                  unitPrice: typeof item.price === "number" ? item.price : 0,
                  isTaxable: item.isTaxable,
                  saveStatus: "pending",
                });
              });
            });

            firstServiceId = targetParentServiceId;
            return {
              ...draft,
              stagedCatalogDirty: true,
              stagedCatalogItems: ensureItemsHaveParentService(nextItems),
            };
          }

          const hasAddOns = payload.addOns.length > 0;

          if (hasAddOns) {
            const primaryAddOn = payload.addOns[0]!;
            const remainingAddOns = payload.addOns.slice(1);
            const primaryServiceId = createConcernStagedItemId();
            firstServiceId = primaryServiceId;

            nextItems.push({
              clientLineId: primaryServiceId,
              catalogKind: "service",
              catalogId: primaryAddOn.service._id,
              title: primaryAddOn.service.title?.trim() || primaryAddOn.service._id,
              subtitle: "Tire Quote Add-on",
              lineItemType: "service",
              quantity: 1,
              unitPrice: typeof primaryAddOn.service.serviceTotal?.total === "number" ? primaryAddOn.service.serviceTotal.total : 0,
              isTaxable: true,
              saveStatus: "pending",
            });

            payload.tires.forEach((selected) => {
              const record = selected.record;
              const tireTitle = record.title || "Tire";
              const tireSubtitle = [record.size, record.season, record.source].filter(Boolean).join(" • ");

              nextItems.push({
                clientLineId: createConcernStagedItemId(),
                catalogKind: "tire",
                catalogId: `tire:${record.source}:${record.sourceId}`,
                parentServiceId: primaryServiceId,
                title: tireTitle,
                subtitle: tireSubtitle || undefined,
                lineItemType: "tire",
                quantity: selected.quantity,
                unitPrice: record.price,
                isTaxable: true,
                saveStatus: "pending",
              });
            });

            primaryAddOn.items.forEach((item) => {
              nextItems.push({
                clientLineId: createConcernStagedItemId(),
                catalogKind: mapTireQuoteLineItemKind(item.type),
                parentServiceId: primaryServiceId,
                catalogId: item.itemId || `${primaryServiceId}:${item.title}`,
                title: item.title,
                lineItemType: item.type,
                quantity: typeof item.count === "number" && item.count > 0 ? item.count : 1,
                unitPrice: typeof item.price === "number" ? item.price : 0,
                isTaxable: item.isTaxable,
                saveStatus: "pending",
              });
            });

            remainingAddOns.forEach((addOn) => {
              const serviceId = createConcernStagedItemId();
              nextItems.push({
                clientLineId: serviceId,
                catalogKind: "service",
                catalogId: addOn.service._id,
                title: addOn.service.title?.trim() || addOn.service._id,
                subtitle: "Tire Quote Add-on",
                lineItemType: "service",
                quantity: 1,
                unitPrice: typeof addOn.service.serviceTotal?.total === "number" ? addOn.service.serviceTotal.total : 0,
                isTaxable: true,
                saveStatus: "pending",
              });

              addOn.items.forEach((item) => {
                nextItems.push({
                  clientLineId: createConcernStagedItemId(),
                  catalogKind: mapTireQuoteLineItemKind(item.type),
                  parentServiceId: serviceId,
                  catalogId: item.itemId || `${serviceId}:${item.title}`,
                  title: item.title,
                  lineItemType: item.type,
                  quantity: typeof item.count === "number" && item.count > 0 ? item.count : 1,
                  unitPrice: typeof item.price === "number" ? item.price : 0,
                  isTaxable: item.isTaxable,
                  saveStatus: "pending",
                });
              });
            });
          } else {
            payload.tires.forEach((selected) => {
              const record = selected.record;
              const tireTitle = record.title || "Tire";
              const tireSubtitle = [record.size, record.season, record.source].filter(Boolean).join(" • ");

              nextItems.push({
                clientLineId: createConcernStagedItemId(),
                catalogKind: "tire",
                catalogId: `tire:${record.source}:${record.sourceId}`,
                title: tireTitle,
                subtitle: tireSubtitle || undefined,
                lineItemType: "tire",
                quantity: selected.quantity,
                unitPrice: record.price,
                isTaxable: true,
                saveStatus: "pending",
              });
            });
          }

          return {
            ...draft,
            stagedCatalogDirty: true,
            stagedCatalogItems: ensureItemsHaveParentService(nextItems),
          };
        })
      );

      setPickedConcernId(concernId);
      if (firstServiceId) {
        setFocusedServiceId(firstServiceId);
      }
      setTireQuoteConcernId(null);
      setTireQuoteParentServiceId(null);
    },
    [tireQuoteConcernId, tireQuoteParentServiceId]
  );

  function handleClickAddCatalogConcern(concern: ConcernCatalogRecord) {
    const nameEn = concern.name.trim();
    const nameFr = concern.nameFR?.trim() ?? "";
    const localizedCategory = getLocalizedText(nameEn, nameFr, locale).trim();
    const normalizedCategory = localizedCategory.length > 0 ? localizedCategory : nameEn;
    if (normalizedCategory.length === 0) return;

    const newDraft: RepairOrderConcernDraft = {
      id: createConcernDraftId(),
      catalogConcernId: concern.id,
      concernType: concern.concernType,
      category: nameEn || normalizedCategory,
      categoryFr: nameFr || undefined,
      notes: concern.description.trim(),
      notesFr: concern.descriptionFR.trim() || undefined,
      isDescriptionLoading: false,
    };

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setConcernCanvasStep("work");
    setConcernDrafts((prev) => [...prev, newDraft]);
    setIsAddingConcern(false);
    setIsConcernInputFocused(false);
    setPreferCatalogSuggestions(true);
    setPickedConcernId(newDraft.id);
    setFocusedServiceId(null);

    if (!selectedCustomer || !selectedVehicle) return;
    if (orderShellRef.current?.estimateId || shellCreateInFlightRef.current) return;

    shellCreateInFlightRef.current = true;
    shellMutation.mutate(
      {
        customer: selectedCustomer,
        vehicle: selectedVehicle,
        concernDrafts: [normalizeDraftForPost(newDraft)],
      },
      {
        onError: () => {
          toast.error(t("errorToast"));
        },
        onSettled: () => {
          shellCreateInFlightRef.current = false;
        },
      },
    );
  }

  const handleClickAddDeferredService = useCallback(
    (service: DeferredServiceRecord) => {
      const title = service.title?.trim();
      if (!title) return;

      const stagedCatalogItems = ensureItemsHaveParentService(mapDeferredServiceToStagedItems(service));
      const newDraft: RepairOrderConcernDraft = {
        id: createConcernDraftId(),
        concernType: DEFAULT_CONCERN_TYPE,
        category: title,
        notes: title,
        isDescriptionLoading: false,
        stagedCatalogItems,
        stagedCatalogDirty: true,
      };

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setConcernCanvasStep("work");
      setConcernDrafts((prev) => [...prev, newDraft]);
      setAddedDeferredMap((prev) => new Map(prev).set(newDraft.id, service._id));
      setIsAddingConcern(false);
      setIsConcernInputFocused(false);
      setPreferCatalogSuggestions(true);
      setPickedConcernId(newDraft.id);
      setFocusedServiceId(stagedCatalogItems[0]?.clientLineId ?? null);

      if (!selectedCustomer || !selectedVehicle) return;
      if (orderShellRef.current?.estimateId || shellCreateInFlightRef.current) return;

      shellCreateInFlightRef.current = true;
      shellMutation.mutate(
        {
          customer: selectedCustomer,
          vehicle: selectedVehicle,
          concernDrafts: [normalizeDraftForPost(newDraft)],
        },
        {
          onError: () => {
            toast.error(t("errorToast"));
          },
          onSettled: () => {
            shellCreateInFlightRef.current = false;
          },
        }
      );
    },
    [selectedCustomer, selectedVehicle, shellMutation, t]
  );

  const handleDeleteConcern = useCallback(
    (draftId: string) => {
      setConcernDrafts((prev) => {
        const nextDrafts = prev.filter((d) => d.id !== draftId);
        if (nextDrafts.length === 0) {
          setConcernCanvasStep("intake");
          setIsAddingConcern(false);
          setIsConcernInputFocused(false);
          setPreferCatalogSuggestions(false);
        }
        return nextDrafts;
      });
      if (pickedConcernId === draftId) {
        setPickedConcernId(null);
      }
      setFocusedServiceId(null);
      setAddedDeferredMap((prev) => {
        if (!prev.has(draftId)) return prev;
        const next = new Map(prev);
        next.delete(draftId);
        return next;
      });
    },
    [pickedConcernId]
  );

  const handleUpdateConcern = useCallback(
    (
      draftId: string,
      updates: Partial<Pick<RepairOrderConcernDraft, "category" | "notes" | "concernType">>
    ) => {
      setConcernDrafts((prev) =>
        prev.map((draft) => (draft.id === draftId ? { ...draft, ...updates } : draft))
      );
    },
    []
  );

  const handleDeleteService = useCallback(
    (draftId: string, serviceLineId: string) => {
      setConcernDrafts((prev) =>
        prev.map((d) => {
          if (d.id !== draftId) return d;
          const items = d.stagedCatalogItems ?? [];
          const target = items.find((item) => item.clientLineId === serviceLineId);
          const filtered = items.filter(
            (item) =>
              item.clientLineId !== serviceLineId &&
              (target?.catalogKind === "service" ? item.parentServiceId !== serviceLineId : true)
          );
          return {
            ...d,
            stagedCatalogDirty: true,
            stagedCatalogItems: ensureItemsHaveParentService(
              filtered.map((item) =>
                item.saveStatus === "synced" ? { ...item, saveStatus: "pending" as const } : item
              )
            ),
          };
        })
      );
      if (focusedServiceId === serviceLineId) {
        setFocusedServiceId(null);
      }
    },
    [focusedServiceId]
  );

  const handleUpdateLineItem = useCallback(
    (
      draftId: string,
      lineItemId: string,
      updates: Partial<
        Pick<
          ConcernStagedCatalogItem,
          "quantity" | "unitPrice" | "title" | "titleFr" | "isTaxable" | "discountType" | "discountValue"
        >
      >
    ) => {
      setConcernDrafts((prev) =>
        prev.map((draft) => {
          if (draft.id !== draftId) return draft;
          return {
            ...draft,
            stagedCatalogDirty: true,
            stagedCatalogItems: ensureItemsHaveParentService(
              (draft.stagedCatalogItems ?? []).map((item) =>
                item.clientLineId === lineItemId
                  ? {
                      ...item,
                      ...updates,
                      saveStatus: item.saveStatus === "synced" ? ("pending" as const) : item.saveStatus,
                    }
                  : item
              )
            ),
          };
        })
      );
    },
    []
  );

  // ── Unified DnD handlers ──────────────────────────────
  const allSuggestions = useMemo(() => {
    const groups = commandBar.aiSuggestionGroups;
    if (!groups) return new Map<string, ConcernCatalogSuggestion>();
    const map = new Map<string, ConcernCatalogSuggestion>();
    for (const s of groups.services) map.set(s.ref, s);
    for (const s of groups.partLookups ?? []) map.set(s.ref, s);
    for (const s of groups.labor) map.set(s.ref, s);
    for (const s of groups.parts) map.set(s.ref, s);
    for (const s of groups.tires) map.set(s.ref, s);
    for (const s of groups.inspections ?? []) map.set(s.ref, s);
    for (const s of groups.discounts ?? []) map.set(s.ref, s);
    for (const s of groups.bundles ?? []) map.set(s.ref, s);
    for (const s of groups.others ?? []) map.set(s.ref, s);
    return map;
  }, [commandBar.aiSuggestionGroups]);

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const activeId = String(event.active.id);
      const pendingIndex = parsePartsTechPendingDragId(activeId);
      if (pendingIndex != null) {
        const pendingItem = pendingPartsTechPartsRef.current[pendingIndex];
        if (!pendingItem) return;
        setActiveDragSuggestion(null);
        setActiveDragLineItem(
          mapPartsTechPendingToStaged(
            pendingItem,
            activeFocusedServiceId ?? createConcernStagedItemId()
          )
        );
        return;
      }
      if (parseNapaPartDragId(activeId)) {
        const part = getNapaPartFromDragData(event.active.data.current);
        if (!part) return;
        setActiveDragSuggestion(null);
        setActiveDragLineItem(
          mapNapaRoPartToStaged(
            part,
            activeFocusedServiceId ?? createConcernStagedItemId()
          )
        );
        return;
      }
      const suggestionRef = parseSuggestionDragId(activeId);
      if (suggestionRef) {
        setActiveDragSuggestion(allSuggestions.get(suggestionRef) ?? null);
        setActiveDragLineItem(null);
        return;
      }
      const lineItemEntry = stagedItemMap.get(activeId);
      if (lineItemEntry) {
        setActiveDragLineItem(lineItemEntry.item);
        setActiveDragSuggestion(null);
      }
    },
    [activeFocusedServiceId, allSuggestions, stagedItemMap]
  );

  const handleDragCancel = useCallback(() => {
    setActiveDragSuggestion(null);
    setActiveDragLineItem(null);
  }, []);

  const handleLineItemDragEnd = useCallback((activeId: string, overId: string) => {
    const active = parseDragItemId(activeId);
    if (!active) return;

    const overContainer = parseDropContainerId(overId);
    const overRow = parseDropRowId(overId);
    const overConcernDrop =
      parseConcernDropId(overId) ?? parseConcernHeaderDropId(overId);

    if (!overContainer && !overRow && !overConcernDrop) return;

    const activeDraft = concernDraftsRef.current.find((d) => d.id === active.concernId);
    const activeItem = activeDraft?.stagedCatalogItems?.find(
      (item) => item.clientLineId === active.lineItemId
    );

    let nextFocusedServiceId: string | null = null;

    setConcernDrafts((prev) => {
      const sourceDraftIndex = prev.findIndex((draft) => draft.id === active.concernId);
      if (sourceDraftIndex < 0) return prev;

      const sourceItems = [...(prev[sourceDraftIndex]?.stagedCatalogItems ?? [])];
      const sourceItem = sourceItems.find((item) => item.clientLineId === active.lineItemId);
      if (!sourceItem) return prev;

      let targetConcernId: string;
      let targetParentServiceId: string | null;
      let targetAnchorLineId: string | null = null;
      let targetAnchorPosition: "before" | "after" = "before";

      if (overConcernDrop) {
        targetConcernId = overConcernDrop;
        targetParentServiceId = null;
      } else if (overContainer) {
        targetConcernId = overContainer.concernId;
        targetParentServiceId = overContainer.parentServiceId;
      } else if (overRow) {
        targetConcernId = overRow.concernId;
        targetAnchorLineId = overRow.lineItemId;
        targetAnchorPosition = overRow.position ?? "before";
        const targetDraft = prev.find((draft) => draft.id === targetConcernId);
        const rowItem = targetDraft?.stagedCatalogItems?.find(
          (item) => item.clientLineId === targetAnchorLineId
        );
        if (!rowItem) return prev;
        targetParentServiceId =
          rowItem.catalogKind === "service" ? rowItem.clientLineId : rowItem.parentServiceId ?? null;
      } else {
        return prev;
      }

      if (sourceItem.catalogKind === "service") {
        targetParentServiceId = null;
      }

      if (sourceItem.catalogKind === "service" && targetParentServiceId === sourceItem.clientLineId) {
        return prev;
      }

      const movingIds = new Set<string>([sourceItem.clientLineId]);
      if (sourceItem.catalogKind === "service") {
        for (const item of sourceItems) {
          if (item.parentServiceId === sourceItem.clientLineId) {
            movingIds.add(item.clientLineId);
          }
        }
      }

      if (targetAnchorLineId && movingIds.has(targetAnchorLineId)) {
        return prev;
      }

      const movingItems = sourceItems.filter((item) => movingIds.has(item.clientLineId));
      const sourceRemaining = sourceItems.filter((item) => !movingIds.has(item.clientLineId));

      if (sourceItem.catalogKind !== "service" && targetParentServiceId == null) {
        targetParentServiceId = sourceItem.parentServiceId ?? null;
      }
      nextFocusedServiceId = targetParentServiceId;

      const normalizedMovingItems = movingItems.map((item) => {
        if (item.clientLineId === sourceItem.clientLineId) {
          if (item.catalogKind === "service") {
            return { ...item, parentServiceId: undefined };
          }
          return { ...item, parentServiceId: targetParentServiceId ?? undefined };
        }

        if (sourceItem.catalogKind === "service") {
          return { ...item, parentServiceId: sourceItem.clientLineId };
        }

        return item;
      });

      const targetDraftIndex = prev.findIndex((draft) => draft.id === targetConcernId);
      if (targetDraftIndex < 0) return prev;

      const targetBaseItems =
        sourceDraftIndex === targetDraftIndex
          ? sourceRemaining
          : [...(prev[targetDraftIndex]?.stagedCatalogItems ?? [])];

      let insertIndex = targetBaseItems.length;

      if (targetAnchorLineId) {
        const anchorIndex = targetBaseItems.findIndex(
          (item) => item.clientLineId === targetAnchorLineId
        );
        if (anchorIndex >= 0) {
          insertIndex = targetAnchorPosition === "after" ? anchorIndex + 1 : anchorIndex;
        }
      } else {
        for (let idx = targetBaseItems.length - 1; idx >= 0; idx -= 1) {
          const item = targetBaseItems[idx];
          if (!item) continue;
          const itemParent = item.catalogKind === "service" ? null : item.parentServiceId ?? null;
          if (itemParent === targetParentServiceId) {
            insertIndex = idx + 1;
            break;
          }
        }

        if (targetParentServiceId && insertIndex === targetBaseItems.length) {
          const serviceIndex = targetBaseItems.findIndex(
            (item) => item.clientLineId === targetParentServiceId
          );
          if (serviceIndex >= 0) {
            insertIndex = serviceIndex + 1;
          }
        }
      }

      const targetNextItems = [
        ...targetBaseItems.slice(0, insertIndex),
        ...normalizedMovingItems,
        ...targetBaseItems.slice(insertIndex),
      ];

      return prev.map((draft, index) => {
        if (index === sourceDraftIndex && index === targetDraftIndex) {
          return {
            ...draft,
            stagedCatalogDirty: true,
            stagedCatalogItems: ensureItemsHaveParentService(targetNextItems).map((item) =>
              item.saveStatus === "synced" ? { ...item, saveStatus: "pending" as const } : item
            ),
          };
        }
        if (index === sourceDraftIndex) {
          return {
            ...draft,
            stagedCatalogDirty: true,
            stagedCatalogItems: ensureItemsHaveParentService(sourceRemaining).map((item) =>
              item.saveStatus === "synced" ? { ...item, saveStatus: "pending" as const } : item
            ),
          };
        }
        if (index === targetDraftIndex) {
          return {
            ...draft,
            stagedCatalogDirty: true,
            stagedCatalogItems: ensureItemsHaveParentService(targetNextItems).map((item) =>
              item.saveStatus === "synced" ? { ...item, saveStatus: "pending" as const } : item
            ),
          };
        }
        return draft;
      });
    });

    if (!activeItem) return;
    if (activeItem.catalogKind === "service") {
      setFocusedServiceId(activeItem.clientLineId);
      return;
    }
    if (nextFocusedServiceId) {
      setFocusedServiceId(nextFocusedServiceId);
      return;
    }
    if (activeItem.parentServiceId) {
      setFocusedServiceId(activeItem.parentServiceId);
    }
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const activeId = String(event.active.id);
      const overId = event.over ? String(event.over.id) : null;

      setActiveDragSuggestion(null);
      setActiveDragLineItem(null);

      if (!overId) return;

      const pendingIndex = parsePartsTechPendingDragId(activeId);
      if (pendingIndex != null) {
        const pendingItem = pendingPartsTechPartsRef.current[pendingIndex];
        if (!pendingItem) return;

        const target = resolveDropTarget(overId);
        if (!target.concernId) return;
        const assignResult = assignPendingPartsTechPart({
          item: pendingItem,
          concernId: target.concernId,
          parentServiceId: target.parentServiceId,
        });
        if (!assignResult.ok) return;

        setPendingPartsTechParts((prev) => prev.filter((item) => item.key !== pendingItem.key));
        setPickedConcernId(target.concernId);
        setFocusedServiceId(assignResult.parentServiceId);
        if (assignResult.bootstrapped) {
          requestAddLineInputFocus(assignResult.parentServiceId);
        }
        return;
      }

      if (parseNapaPartDragId(activeId)) {
        const part = getNapaPartFromDragData(event.active.data.current);
        if (!part) return;

        const target = resolveDropTarget(overId);
        if (!target.concernId) return;
        const assignResult = assignNapaPart({
          part,
          concernId: target.concernId,
          parentServiceId: target.parentServiceId,
        });
        if (!assignResult.ok) return;

        setPickedConcernId(target.concernId);
        setFocusedServiceId(assignResult.parentServiceId);
        if (assignResult.bootstrapped) {
          requestAddLineInputFocus(assignResult.parentServiceId);
        }
        return;
      }

      const suggestionRef = parseSuggestionDragId(activeId);
      if (suggestionRef) {
        const suggestion = allSuggestions.get(suggestionRef);
        if (!suggestion) return;

        const target = resolveDropTarget(overId);
        if (!target.concernId) return;

        const isMultiDrop =
          railSelectedRefs.has(suggestionRef) && railSelectedRefs.size > 1;

        if (isMultiDrop) {
          const ordered = suggestionsInDisplayOrder(
            commandBar.aiSuggestionGroups,
            railSelectedRefs
          );
          if (ordered.length === 0) return;
          const dropResult = handleMultiDropSuggestions(target.concernId, ordered, {
            concernId: target.concernId,
            parentServiceId: target.parentServiceId,
          });
          if (dropResult) {
            setPickedConcernId(target.concernId);
            setFocusedServiceId(dropResult.focusServiceId);
            if (dropResult.focusAddRowInput) {
              requestAddLineInputFocus(dropResult.focusServiceId);
            }
          }
          return;
        }

        const dropResult = handleDropSuggestion(target.concernId, suggestion, {
          parentServiceId: target.parentServiceId,
        });
        if (dropResult) {
          setPickedConcernId(target.concernId);
          // Don't expand the service search row when a service is dragged from the rail.
          if (suggestion.kind !== "service") {
            setFocusedServiceId(dropResult.focusServiceId);
          }
          if (dropResult.focusAddRowInput) {
            requestAddLineInputFocus(dropResult.focusServiceId);
          }
        }
        return;
      }

      if (parseDragItemId(activeId)) {
        handleLineItemDragEnd(activeId, overId);
      }
    },
    [
      allSuggestions,
      assignNapaPart,
      assignPendingPartsTechPart,
      commandBar.aiSuggestionGroups,
      handleDropSuggestion,
      handleLineItemDragEnd,
      handleMultiDropSuggestions,
      railSelectedRefs,
      requestAddLineInputFocus,
      resolveDropTarget,
    ]
  );

  const dndEnabled =
    flowStep === "concerns" &&
    concernCanvasStep === "work" &&
    concernDrafts.length > 0;

  const dragOverlayHint = activeDragSuggestion
    ? suggestionRailLabels.dragHint
    : "";

  const railMultiDragOverlayLabel =
    activeDragSuggestion != null &&
    railSelectedRefs.has(activeDragSuggestion.ref) &&
    railSelectedRefs.size > 1
      ? t("suggestionsRailMultiDragOverlay", { count: railSelectedRefs.size })
      : null;

  const railSelectionBannerText =
    railSelectedRefs.size > 0
      ? t("suggestionsRailSelectedCount", { count: railSelectedRefs.size })
      : null;

  const concernsOnlyRailMode = isConcernInputFocused && !preferCatalogSuggestions;
  const showCommonConcernsInRail =
    concernCanvasStep === "intake" &&
    concernDrafts.length === 0 &&
    !preferCatalogSuggestions;
  const showIntakeQuickStarts =
    flowStep === "concerns" &&
    concernCanvasStep === "intake" &&
    concernDrafts.length === 0 &&
    !isParsing;

  const showWorkQuickStarts =
    flowStep === "concerns" &&
    concernCanvasStep === "work" &&
    (isAddingConcern || isConcernInputFocused) &&
    !preferCatalogSuggestions &&
    !isParsing;

  const showRail =
    flowStep === "concerns" &&
    (isParsing ||
      concernDrafts.length === 0 ||
      (concernCanvasStep === "work" && selectedConcernId != null));

  const displayRo = orderShell?.code ?? null;
  const paperPhase = flowStep === "concerns" ? "concerns" : "pick";

  const renderMainContent = (isDragActive: boolean) => (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-[90rem] gap-6">
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto pt-6 md:pt-8 pb-[50vh]">
        {flowStep === "selection" ? (
          <CreateRepairOrderSelectionPanel
            customerSearch={customerSearch}
            onCustomerSearchChange={setCustomerSearch}
            customerSearchEnabled={searchReady && !flowBusy}
            customers={customersQuery.data?.records ?? []}
            customersFetching={customersQuery.isFetching}
            onPickCustomer={handlePickCustomer}
            onCreateCustomer={() => setCreateCustomerOpen(true)}
            selectedCustomer={selectedCustomer}
            vehicles={vehicles}
            vehiclesFetching={vehiclesQuery.isFetching}
            vehiclesError={vehiclesQuery.isError}
            onPickVehicle={handlePickVehicle}
            selectedVehicleId={selectedVehicle?._id ?? null}
            disableVehiclePick={flowBusy}
            onCreateVehicle={() => setCreateVehicleOpen(true)}
            disableCustomerSearch={flowBusy}
            labels={selectionPanelLabels}
          />
        ) : (
          <>
        <CreateRepairOrderPaper
          phase={paperPhase}
          canvasMode={paperCanvasMode}
          roNumber={displayRo}
          estimateTitle={headerEstimateTitle}
          workflowName={orderShell?.workflowName ?? null}
          concernDrafts={concernDrafts}
          intakeTopCatalogConcerns={
            showIntakeQuickStarts ? (rankedCatalogConcernsQuery.data ?? []) : []
          }
          intakeTopCatalogConcernsLoading={
            showIntakeQuickStarts ? rankedCatalogConcernsQuery.isLoading : false
          }
          onSelectIntakeTopCatalogConcern={handleClickAddCatalogConcern}
          onHoverIntakeTopCatalogConcern={prefetchConcernLinkedServices}
          workTopCatalogConcerns={
            showWorkQuickStarts ? (rankedCatalogConcernsQuery.data ?? []) : []
          }
          workTopCatalogConcernsLoading={
            showWorkQuickStarts ? rankedCatalogConcernsQuery.isLoading : false
          }
          onSelectWorkTopCatalogConcern={handleClickAddCatalogConcern}
          onHoverWorkTopCatalogConcern={prefetchConcernLinkedServices}
          selectedConcernId={selectedConcernId}
          onSelectConcernId={setPickedConcernId}
          focusedServiceId={activeFocusedServiceId}
          onFocusServiceId={setFocusedServiceId}
          onDeleteConcern={handleDeleteConcern}
          onUpdateConcern={handleUpdateConcern}
          onDeleteService={handleDeleteService}
          serviceSearchConcernId={serviceSearchConcernId}
          serviceSearchQuery={serviceSearchQuery}
          onSearchServiceQueryChange={handleChangeServiceSearchQuery}
          onSearchServiceSubmit={handleSubmitServiceSearch}
          serviceSearchRows={serviceSearch.rows}
          serviceSearchLoading={serviceSearch.isLoading}
          serviceSearchError={serviceSearch.errorMessage}
          onPickSearchService={handlePickCatalogService}
          onAddBlankService={handleAddBlankService}
          onOpenTireQuote={handleOpenTireQuote}
          lineItemSearchByService={lineItemSearchByService}
          lineItemTypeFilterByService={lineItemTypeFilterByService}
          lineItemSearchRows={lineItemSearch.rows}
          lineItemSearchLoading={lineItemSearch.isLoading || lineItemSearch.isPendingDebounce}
          lineItemSearchError={lineItemSearch.errorMessage}
          onLineItemSearchQueryChange={handleLineItemSearchQueryChange}
          onLineItemTypeFilterChange={handleLineItemTypeFilterChange}
          onPickLineItem={(draftId, serviceId, row) =>
            handleAddCatalogToFocusedService(draftId, serviceId, row, "popover")
          }
          onOpenAddPalette={handleOpenAddPalette}
          onOpenServiceTireQuote={handleOpenTireQuoteForService}
          onOpenServicePartLookup={handleOpenServicePartLookup}
          onAddRowFocus={(draftId, serviceId) => {
            setPickedConcernId(draftId);
            setFocusedServiceId(serviceId);
            track("repair_orders.service_add_focus", {
              feature: FeatureKey.REPAIR_ORDERS,
              company_id: selectedCompanyId ?? undefined,
              shop_id: selectedShopId ?? undefined,
              concern_id: draftId,
              service_id: serviceId,
            });
          }}
          onOverflowPick={handleOverflowPick}
          onOverflowOpen={handleOverflowOpen}
          registerAddRowInputRef={registerAddRowInputRef}
          onUpdateLineItem={handleUpdateLineItem}
          onSubmitConcernText={handleIntakeNext}
          onAddConcernComposerOpenChange={(isOpen) => {
            setIsAddingConcern(isOpen);
            if (isOpen) {
              setPreferCatalogSuggestions(false);
            }
          }}
          onAddConcernComposerFocusChange={(isFocused) => {
            setIsConcernInputFocused(isFocused);
            if (isFocused) {
              setPreferCatalogSuggestions(false);
            }
          }}
          suppressConcernSelectionHighlight={isConcernInputFocused}
          onAddLaborFromPart={handleAddLaborFromPart}
          laborLookupLoadingIds={laborLookupLoadingIds}
          parsePending={isParsing}
          shellPending={false}
          autoEditServiceId={autoEditServiceId}
          isDragActive={isDragActive}
          isServiceDragActive={activeDragLineItem?.catalogKind === "service"}
          showDocumentHeader={false}
          canvasLabels={paperCanvasLabels}
          labels={paperLabels}
        />
        {flowBusy ? (
          <p className="mt-3 text-center text-xs text-stone-500 dark:text-zinc-400">{t("creating")}</p>
        ) : null}
          </>
        )}
      </div>
      {showRail ? (
        <div className="hidden h-full min-h-0 shrink-0 border-l border-slate-200 dark:border-[#243044] lg:flex lg:w-80 lg:flex-col">
          <RepairOrderSuggestionRail
            groups={commandBar.aiSuggestionGroups}
            pendingPartsTechParts={pendingPartsTechParts}
            commonConcerns={
              showCommonConcernsInRail && !showIntakeQuickStarts
                ? (rankedCatalogConcernsQuery.data ?? [])
                : undefined
            }
            commonConcernsLoading={
              showCommonConcernsInRail && !showIntakeQuickStarts
                ? rankedCatalogConcernsQuery.isLoading
                : false
            }
            deferredServices={
              selectedVehicle
                ? (deferredServicesQuery.data ?? []).filter(
                    (s) => !addedDeferredIds.has(s._id)
                  )
                : undefined
            }
            deferredServicesLoading={selectedVehicle ? deferredServicesQuery.isLoading : false}
            concernsOnlyMode={concernsOnlyRailMode}
            linkedServicesMode={selectedDraft?.catalogConcernId != null}
            isLoading={isParsing || commandBar.aiSuggestionsLoading}
            isError={false}
            errorMessage={null}
            onRetry={() => {}}
            disableDrag={!dndEnabled}
            onClickAdd={handleClickAddSuggestion}
            onClickAddDeferredService={handleClickAddDeferredService}
            onAssignPendingPartsTechPart={handleAssignPendingPartsTechPart}
            onClickAddConcern={handleClickAddCatalogConcern}
            onHoverConcern={prefetchConcernLinkedServices}
            commonConcernLabels={commonConcernsLabels}
            deferredServicesLabels={deferredServicesLabels}
            labels={suggestionRailLabels}
            onBrowsePartLookups={() => { setPartLookupPickerContext({ source: "rail" }); }}
            browsePartLookupsLabel={t("browsePartLookups")}
            selectedRefs={railSelectedRefs}
            onToggleCatalogSelect={toggleRailSuggestionRef}
            onClearCatalogSelection={clearRailSelection}
            catalogSelectionSummary={railSelectionBannerText}
            clearCatalogSelectionLabel={t("suggestionsRailClearSelection")}
            pendingPartsLabels={{
              title: t("partstech.pendingPartsTitle"),
              hint: t("partstech.pendingPartsHint"),
              assign: t("partstech.assignToService"),
            }}
            extraSection={
              showNapaSection ? (
                <NapaPartsRailSection
                  orderId={orderShell?.estimateId ?? null}
                  vehicleId={selectedVehicle?._id ?? null}
                  companyId={selectedCompanyId}
                  shopId={selectedShopId}
                  enabled={showNapaSection}
                  disableDrag={!dndEnabled}
                  assignedPartKeys={assignedNapaPartKeys}
                  onAssignPart={handleAssignNapaPart}
                />
              ) : null
            }
          />
        </div>
      ) : null}
    </div>
  );

  const renderFinancialsContent = () => (
    <div className="mx-auto h-full min-h-0 w-full max-w-[90rem] overflow-y-auto py-6 md:py-8">
      {orderShell?.estimateId ? (
        <RoFinancialsTab
          estimateId={orderShell.estimateId}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
        />
      ) : null}
    </div>
  );

  const renderPartsOrderingContent = () => (
    <div className="mx-auto h-full min-h-0 w-full max-w-[90rem] overflow-y-auto py-6 md:py-8">
      {orderShell?.estimateId ? (
        <RoPartsOrderingTab
          estimateId={orderShell.estimateId}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          onGoToWorkDetails={() => setActiveWorkspaceTab("work_details")}
        />
      ) : null}
    </div>
  );

  return (
    <div
      className="flex h-dvh min-h-0 flex-col bg-slate-100 font-sans dark:bg-[#0C1222]"
      data-testid="create-repair-order-screen"
    >
      <CreateRepairOrderContextBanner
        backHref={BACK_HREF}
        isSelectionMode={flowStep === "selection"}
        customerSearch={customerSearch}
        onCustomerSearchChange={setCustomerSearch}
        customerSearchEnabled={searchReady && !flowBusy}
        disableCustomerSearch={flowBusy}
        customers={customersQuery.data?.records ?? []}
        selectedCustomer={selectedCustomer}
        onPickCustomer={handlePickCustomer}
        onCreateCustomer={() => setCreateCustomerOpen(true)}
        onCreateVehicle={() => setCreateVehicleOpen(true)}
        vehicles={vehicles}
        vehiclesFetching={vehiclesQuery.isFetching}
        vehiclesError={vehiclesQuery.isError}
        selectedVehicleId={selectedVehicle?._id ?? null}
        onPickVehicle={handlePickVehicle}
        disableVehiclePick={flowBusy}
        roNumber={displayRo}
        workflowName={orderShell?.workflowName ?? null}
        labels={{
          ...contextBannerLabels,
          title: existingOrder ? t("editTitle") : contextBannerLabels.title,
          customerCreateCta: t("customerCreateCta"),
        }}
      />
      {createCustomerOpen ? (
        <CreateCustomerSlideover
          onClose={() => setCreateCustomerOpen(false)}
          onCreated={(customer) => {
            handlePickCustomer(customer);
            setCustomerSearch(customer.fullName ?? "");
          }}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          locationLoading={locationLoading}
        />
      ) : null}
      {createVehicleOpen && selectedCustomer ? (
        <CreateVehicleSlideover
          onClose={() => setCreateVehicleOpen(false)}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          customerId={selectedCustomer._id}
          customerName={selectedCustomer.fullName}
          locationLoading={locationLoading}
          defaultRegistrationStateCode={defaultRegistrationStateCode}
          defaultRegistrationState={defaultRegistrationState}
          onCreated={(vehicle) => {
            void vehiclesQuery.refetch();
            handlePickVehicle(vehicle as CustomerVehicleDetail);
            setCreateVehicleOpen(false);
          }}
        />
      ) : null}
      <AddPaymentDialog
        open={addPaymentOpen}
        onClose={() => setAddPaymentOpen(false)}
      />
      <TireQuoteDialog
        open={tireQuoteConcernId != null}
        onClose={() => {
          setTireQuoteConcernId(null);
          setTireQuoteParentServiceId(null);
        }}
        companyId={selectedCompanyId}
        shopId={selectedShopId}
        concernId={tireQuoteConcernId}
        vehicle={selectedVehicle}
        enabledSources={enabledTireSources}
        labels={tireQuoteLabels}
        onSubmit={handleApplyTireQuote}
      />
      <ServiceAddCommandPalette
        open={isAddPaletteOpen}
        query={activeLineItemSearchQuery}
        rows={lineItemSearch.rows}
        loading={lineItemSearch.isLoading}
        typeFilter={activeLineItemTypeFilter}
        vehicleContext={
          selectedVehicle
            ? [
                selectedVehicle.year ?? "",
                selectedVehicle.make ?? "",
                selectedVehicle.model ?? "",
              ]
                .filter((value) => typeof value === "string" && value.trim().length > 0)
                .join(" ")
            : null
        }
        labels={{
          title: t("addPaletteTitle"),
          placeholder: t("addPalettePlaceholder"),
          empty: t("addPaletteEmpty"),
          loading: t("addPaletteLoading"),
          close: t("addPaletteClose"),
          vehicleHeader: (context) => t("addPaletteVehicleHeader", { vehicle: context }),
          chipAll: t("addLineChipAll"),
          chipParts: t("addLineChipParts"),
          chipLabor: t("addLineChipLabor"),
          chipFees: t("addLineChipFees"),
          chipDiscounts: t("addLineChipDiscounts"),
        }}
        onClose={() => setIsAddPaletteOpen(false)}
        onQueryChange={(value) => {
          if (!activeFocusedServiceId) return;
          handleLineItemSearchQueryChange(activeFocusedServiceId, value);
        }}
        onPick={(row) => {
          if (!addPaletteTarget) return;
          handleAddCatalogToFocusedService(
            addPaletteTarget.concernId,
            addPaletteTarget.parentServiceId,
            row,
            "palette"
          );
        }}
        onTypeFilterChange={(nextFilter) => {
          if (!activeFocusedServiceId) return;
          handleLineItemTypeFilterChange(activeFocusedServiceId, nextFilter);
        }}
      />
      <LaborTimeContextDialog
        open={laborContextDialog !== null}
        partTerminologyId={laborContextDialog?.partTerminologyNum ?? 0}
        vehicle={
          selectedVehicle
            ? {
                year: selectedVehicle.year,
                make: typeof selectedVehicle.make === "string" ? selectedVehicle.make : undefined,
                model: typeof selectedVehicle.model === "string" ? selectedVehicle.model : undefined,
                engine: typeof selectedVehicle.engine === "string" ? selectedVehicle.engine : undefined,
              }
            : null
        }
        companyId={selectedCompanyId}
        shopId={selectedShopId}
        labels={laborContextDialogLabels}
        onConfirm={handleLaborContextConfirmed}
        onCancel={handleLaborContextCancel}
      />
      <PartLookupPickerDialog
        isOpen={partLookupPickerContext !== null}
        onClose={() => { setPartLookupPickerContext(null); }}
        onSelect={handlePartLookupPickerSelect}
        labels={{
          title: t("partLookupPickerTitle"),
          searchPlaceholder: t("partLookupPickerSearchPlaceholder"),
          browseCommon: t("partLookupPickerBrowseCommon"),
          noResults: t("partLookupPickerNoResults"),
          loading: t("partLookupPickerLoading"),
          selectPosition: t("partLookupPickerSelectPosition"),
          positionDefault: t("partLookupPickerPositionDefault"),
          back: t("partLookupPickerBack"),
          confirm: t("partLookupPickerConfirm"),
          commonBadge: t("partLookupPickerCommonBadge"),
        }}
      />
      {orderShell?.estimateId ? (
        <div className="border-b border-slate-200 bg-white/90 px-4 py-2 backdrop-blur md:px-8 dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="mx-auto flex w-full max-w-[90rem] items-center gap-4">
            <AppPillTabs
              tabs={[t("workDetailsTab"), t("financialsTab"), t("partsOrderingTab")]}
              selectedIndex={WORKSPACE_TABS.indexOf(activeWorkspaceTab)}
              onTabChanged={(index) => setActiveWorkspaceTab(WORKSPACE_TABS[index] ?? "work_details")}
              className="flex-1 max-w-xl"
            />
            <RoActionsMenu
              onAddPayment={() => setAddPaymentOpen(true)}
              labels={{
                actionsLabel: t("actionsLabel"),
                addPaymentLabel: t("addPaymentLabel"),
              }}
            />
          </div>
        </div>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-inherit px-4 md:px-8">
        <CreateRepairOrderWorkspace
          ready={ready}
          locationLoading={locationLoading}
          selectedShopId={selectedShopId}
          loadingLabel={tCommon("loading")}
          selectLocationLabel={tSidebar("selectLocation")}
          loadErrorLabel={tRo("loadError")}
          dndEnabled={dndEnabled}
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
          activeSuggestion={activeDragSuggestion}
          activeLineItem={activeDragLineItem}
          dragOverlayHint={dragOverlayHint}
          multiDragOverlayLabel={railMultiDragOverlayLabel}
          footer={null}
        >
          {({ isDragActive }) =>
            activeWorkspaceTab === "financials"
              ? renderFinancialsContent()
              : activeWorkspaceTab === "parts_ordering"
                ? renderPartsOrderingContent()
                : renderMainContent(isDragActive)
          }
        </CreateRepairOrderWorkspace>
      </div>
      <RepairOrderAutosaveToast isSaving={isAutosaving} label={t("stagedSaving")} />
    </div>
  );
}
