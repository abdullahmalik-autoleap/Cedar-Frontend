"use client"; // Client: form state, API queries, portal

// ── Imports ──────────────────────────────────────────
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Plus, Search, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import type {
  CodeMasterSubCategory,
  CodeMasterSubSubCategory,
  CodeMasterTopCategory,
  CreateSalesCodePayload,
  SalesCodeCategory,
  SalesCodeDetail,
  SalesCodeItemType,
} from "@/features/catalog/lib/catalog-api-types";
import { useLocation } from "@/shared/providers/location-provider";

// ── Types ────────────────────────────────────────────

const ITEM_TYPES: { value: SalesCodeItemType; label: string }[] = [
  { value: "part", label: "Parts" },
  { value: "labor", label: "Labor" },
  { value: "tire", label: "Tires" },
  { value: "tireStorage", label: "Tire Storage" },
  { value: "hazmatFee", label: "Fees" },
];

interface ItemTypeBlock {
  id: string;
  itemType: SalesCodeItemType;
  classifications: SalesCodeCategory[];
  topCategoryId: string;
  subCategoryId: string;
  subSubCategoryId: string;
  searchQuery: string;
}

interface SalesGroupOption {
  _id: string;
  name: string;
  code?: string;
}

export interface SalesCodeInitialData {
  _id: string;
  title: string;
  shortName?: string;
  salesGroup?: { _id: string; name: string; code?: string };
  details?: SalesCodeDetail[];
}

export interface SalesCodeCreateModalProps {
  open: boolean;
  onClose: () => void;
  initialData?: SalesCodeInitialData;
}

// ── Helper ────────────────────────────────────────────

function generateId(): string {
  return Math.random().toString(36).slice(2);
}

function makeDefaultBlock(): ItemTypeBlock {
  return {
    id: generateId(),
    itemType: "part",
    classifications: [],
    topCategoryId: "",
    subCategoryId: "",
    subSubCategoryId: "",
    searchQuery: "",
  };
}

// ── Sub-components ────────────────────────────────────

interface ComboboxProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  disabled?: boolean;
  className?: string;
}

function Combobox({ value, onChange, options, placeholder, disabled, className }: ComboboxProps) {
  const [inputValue, setInputValue] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.value === value);

  useEffect(() => {
    setInputValue(selectedOption?.label ?? "");
  }, [selectedOption]);

  const filtered = useMemo(() => {
    const q = inputValue.toLowerCase();
    if (!q || q === (selectedOption?.label ?? "").toLowerCase()) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [inputValue, options, selectedOption]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setInputValue(selectedOption?.label ?? "");
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [selectedOption]);

  return (
    <div ref={containerRef} className={`relative ${className ?? ""}`}>
      <div className="relative">
        <input
          type="text"
          value={inputValue}
          disabled={disabled}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (!open) setOpen(true);
            if (e.target.value === "") onChange("");
          }}
          className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-navy-600 dark:bg-navy-700 dark:text-slate-100"
        />
        {value && (
          <button
            type="button"
            onClick={() => { onChange(""); setInputValue(""); }}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        )}
      </div>
      {open && filtered.length > 0 && (
        <ul className="absolute z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-md border border-slate-200 bg-white shadow-lg dark:border-navy-600 dark:bg-navy-800">
          {filtered.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(opt.value);
                  setInputValue(opt.label);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 text-left text-sm hover:bg-teal-50 hover:text-teal-800 dark:hover:bg-teal-900/20 dark:hover:text-teal-300 ${
                  opt.value === value ? "bg-teal-50 font-medium text-teal-800 dark:bg-teal-900/20 dark:text-teal-300" : "text-slate-700 dark:text-slate-200"
                }`}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── ItemTypeBlockSection ──────────────────────────────

interface ItemTypeBlockSectionProps {
  block: ItemTypeBlock;
  onChange: (updated: ItemTypeBlock) => void;
  onRemove: () => void;
  canRemove: boolean;
  companyId: string | null;
  shopId: string | null;
}

function ItemTypeBlockSection({
  block,
  onChange,
  onRemove,
  canRemove,
  companyId,
  shopId,
}: ItemTypeBlockSectionProps) {
  const ready = companyId != null && shopId != null;
  const [searchFocused, setSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const topCatsQuery = { data: undefined as { categories?: CodeMasterTopCategory[]; category?: CodeMasterTopCategory } | undefined, isLoading: false, isFetching: false, isError: false, error: null };

  const subCatsQuery = { data: undefined as { subCategories?: CodeMasterSubCategory[]; subCategory?: CodeMasterSubCategory } | undefined, isLoading: false, isFetching: false, isError: false, error: null };

  const subSubCatsQuery = { data: undefined as { subSubCategories?: CodeMasterSubSubCategory[] } | undefined, isLoading: false, isFetching: false, isError: false, error: null };

  const detailedListQuery = { data: undefined as Array<{ _id?: string; name?: string; category?: unknown; subCategory?: unknown; subSubCategory?: unknown; categoryId?: string; subCategoryId?: string; subSubCategoryId?: string }> | undefined, isLoading: false, isFetching: false, isError: false, error: null };

  // Close search dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const topCats: CodeMasterTopCategory[] = useMemo(() => {
    const r = topCatsQuery.data;
    if (!r) return [];
    if (r.categories && r.categories.length > 0) return r.categories;
    if (r.category) return [r.category];
    return [];
  }, [topCatsQuery.data]);

  const subCats: CodeMasterSubCategory[] = useMemo(() => {
    const r = subCatsQuery.data;
    if (!r) return [];
    if (r.subCategories && r.subCategories.length > 0) return r.subCategories;
    if (r.subCategory) return [r.subCategory];
    return [];
  }, [subCatsQuery.data]);

  const subSubCats: CodeMasterSubSubCategory[] = useMemo(() => {
    return subSubCatsQuery.data?.subSubCategories ?? [];
  }, [subSubCatsQuery.data]);

  const topCatOptions = topCats.map((c) => ({ value: c.categoryId, label: c.categoryName }));
  const subCatOptions = subCats.map((c) => ({ value: c.subCategoryId, label: c.subCategoryName }));
  const subSubCatOptions = subSubCats.map((c) => ({ value: c.subSubCategoryId, label: c.subSubCategoryName }));

  // Compute duplicate state for the manual selection Add button
  const isManualSelectionDuplicate = useMemo(() => {
    if (!block.topCategoryId) return false;
    const topCat = topCats.find((c) => c.categoryId === block.topCategoryId);
    if (!topCat) return false;
    const subCat = subCats.find((c) => c.subCategoryId === block.subCategoryId);
    const subSubCat = subSubCats.find((c) => c.subSubCategoryId === block.subSubCategoryId);
    return block.classifications.some((c) => {
      const catMatch = c.category.categoryId === topCat.categoryId;
      const subMatch = !subCat || c.subCategory?.subCategoryId === subCat.subCategoryId;
      const subSubMatch = !subSubCat || c.subSubCategory?.subSubCategoryId === subSubCat.subSubCategoryId;
      return catMatch && subMatch && subSubMatch;
    });
  }, [block.topCategoryId, block.subCategoryId, block.subSubCategoryId, block.classifications, topCats, subCats, subSubCats]);

  // Client-side filter — show all on focus (first 30), filter as user types
  const searchResults = useMemo(() => {
    const allRecords = detailedListQuery.data ?? [];
    const q = block.searchQuery.trim().toLowerCase();
    if (q.length === 0) return allRecords.slice(0, 30);
    return allRecords.filter((r) => {
      const cat = typeof r.category === "string" ? r.category : (r.category?.categoryName ?? "");
      const sub = typeof r.subCategory === "string" ? r.subCategory : (r.subCategory?.subCategoryName ?? "");
      const subsub = typeof r.subSubCategory === "string" ? r.subSubCategory : (r.subSubCategory?.subSubCategoryName ?? "");
      const name = r.name ?? "";
      return [cat, sub, subsub, name].some((s) => s.toLowerCase().includes(q));
    }).slice(0, 30);
  }, [detailedListQuery.data, block.searchQuery]);

  function handleAddClassificationManually() {
    const topCat = topCats.find((c) => c.categoryId === block.topCategoryId);
    if (!topCat || isManualSelectionDuplicate) return;

    const subCat = subCats.find((c) => c.subCategoryId === block.subCategoryId);
    const subSubCat = subSubCats.find((c) => c.subSubCategoryId === block.subSubCategoryId);

    const newClassification: SalesCodeCategory = {
      category: { categoryId: topCat.categoryId, categoryName: topCat.categoryName },
      ...(subCat ? { subCategory: { subCategoryId: subCat.subCategoryId, subCategoryName: subCat.subCategoryName } } : {}),
      ...(subSubCat ? { subSubCategory: { subSubCategoryId: subSubCat.subSubCategoryId, subSubCategoryName: subSubCat.subSubCategoryName } } : {}),
    };

    onChange({ ...block, classifications: [...block.classifications, newClassification], subCategoryId: "", subSubCategoryId: "" });
  }

  function handleAddFromSearch(record: typeof searchResults[number]) {
    const categoryId = record.categoryId ?? "";
    const categoryName = (typeof record.category === "string" ? record.category : record.category?.categoryName) ?? categoryId;
    const subCategoryId = record.subCategoryId ?? "";
    const subCategoryName = (typeof record.subCategory === "string" ? record.subCategory : record.subCategory?.subCategoryName) ?? subCategoryId;
    const subSubCategoryId = record.subSubCategoryId ?? "";
    const subSubCategoryName = (typeof record.subSubCategory === "string" ? record.subSubCategory : record.subSubCategory?.subSubCategoryName) ?? subSubCategoryId;

    const alreadyAdded = block.classifications.some(
      (c) => c.category.categoryId === categoryId && c.subCategory?.subCategoryId === subCategoryId && c.subSubCategory?.subSubCategoryId === subSubCategoryId
    );
    if (alreadyAdded) return;

    const existingId = record._id;
    const newClassification: SalesCodeCategory = {
      ...(existingId ? { _id: existingId } : {}),
      category: { categoryId, categoryName },
      ...(subCategoryId ? { subCategory: { subCategoryId, subCategoryName } } : {}),
      ...(subSubCategoryId ? { subSubCategory: { subSubCategoryId, subSubCategoryName } } : {}),
    };

    onChange({ ...block, classifications: [...block.classifications, newClassification], searchQuery: "" });
  }

  function removeClassification(index: number) {
    onChange({ ...block, classifications: block.classifications.filter((_, i) => i !== index) });
  }

  function classificationLabel(c: SalesCodeCategory): string {
    const parts = [c.category.categoryName];
    if (c.subCategory) parts.push(c.subCategory.subCategoryName);
    if (c.subSubCategory) parts.push(c.subSubCategory.subSubCategoryName);
    return parts.join(" › ");
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 dark:border-navy-600 dark:bg-navy-800/50">
      {/* Item type header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-navy-600">
        <div className="flex flex-wrap gap-4">
          {ITEM_TYPES.map((it) => (
            <label key={it.value} className="flex cursor-pointer items-center gap-1.5">
              <input
                type="radio"
                name={`item-type-${block.id}`}
                value={it.value}
                checked={block.itemType === it.value}
                onChange={() =>
                  onChange({ ...block, itemType: it.value, classifications: [], topCategoryId: "", subCategoryId: "", subSubCategoryId: "", searchQuery: "" })
                }
                className="accent-teal-600"
              />
              <span className="text-sm text-slate-700 dark:text-slate-200">{it.label}</span>
            </label>
          ))}
        </div>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="ml-3 rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
            aria-label="Remove item type"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
          </button>
        )}
      </div>

      <div className="space-y-4 p-4">
        {/* Search classification(s) */}
        <div ref={searchContainerRef} className="relative">
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Search item classification(s)
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" strokeWidth={1.5} />
            <input
              type="text"
              value={block.searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => { setSearchFocused(true); onChange({ ...block, searchQuery: e.target.value }); }}
              placeholder={detailedListQuery.isLoading ? "Loading classifications..." : "Search classifications..."}
              className="h-9 w-full rounded-md border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/30 dark:border-navy-600 dark:bg-navy-700 dark:text-slate-100"
            />
          </div>
          {/* Dropdown — visible on focus, shows all records or filtered */}
          {searchFocused && (
            <div className="absolute z-50 mt-0.5 max-h-52 w-full overflow-y-auto rounded-md border border-slate-200 bg-white shadow-lg dark:border-navy-600 dark:bg-navy-800">
              {detailedListQuery.isLoading ? (
                <p className="px-3 py-2 text-xs text-slate-400">Loading classifications...</p>
              ) : detailedListQuery.isError ? (
                <p className="px-3 py-2 text-xs text-red-500">
                  {(detailedListQuery.error as Error)?.message ?? "Failed to load classifications"}
                </p>
              ) : !ready ? (
                <p className="px-3 py-2 text-xs text-slate-400">Select a shop to load classifications</p>
              ) : searchResults.length === 0 ? (
                <p className="px-3 py-2 text-xs text-slate-400">No results</p>
              ) : (
                searchResults.map((r, i) => (
                  <button
                    key={r._id ?? i}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleAddFromSearch(r);
                      setSearchFocused(false);
                    }}
                    className="flex w-full items-center gap-1.5 px-3 py-2 text-left text-xs hover:bg-teal-50 hover:text-teal-800 dark:hover:bg-teal-900/20 dark:hover:text-teal-300"
                  >
                    <Plus className="h-3.5 w-3.5 shrink-0 text-teal-600" strokeWidth={1.5} />
                    <span className="truncate text-slate-700 dark:text-slate-200">
                      {[
                        typeof r.category === "string" ? r.category : r.category?.categoryName,
                        typeof r.subCategory === "string" ? r.subCategory : r.subCategory?.subCategoryName,
                        typeof r.subSubCategory === "string" ? r.subSubCategory : r.subSubCategory?.subSubCategoryName,
                      ].filter(Boolean).join(" › ")}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Manual selection */}
        <div>
          <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">Or select item classification manually</p>
          <div className="flex flex-wrap items-center gap-2">
            <Combobox
              value={block.topCategoryId}
              onChange={(v) => onChange({ ...block, topCategoryId: v, subCategoryId: "", subSubCategoryId: "" })}
              options={topCatOptions}
              placeholder="Select top category"
              disabled={topCatsQuery.isLoading}
              className="min-w-[180px] flex-1"
            />
            <Combobox
              value={block.subCategoryId}
              onChange={(v) => onChange({ ...block, subCategoryId: v, subSubCategoryId: "" })}
              options={subCatOptions}
              placeholder="Select subcategory"
              disabled={!block.topCategoryId || subCatsQuery.isLoading}
              className="min-w-[180px] flex-1"
            />
            <Combobox
              value={block.subSubCategoryId}
              onChange={(v) => onChange({ ...block, subSubCategoryId: v })}
              options={subSubCatOptions}
              placeholder="Select sub item type"
              disabled={!block.subCategoryId || subSubCatsQuery.isLoading}
              className="min-w-[180px] flex-1"
            />
            <div className="group relative shrink-0">
              <button
                type="button"
                disabled={!block.topCategoryId || isManualSelectionDuplicate}
                onClick={handleAddClassificationManually}
                className="h-9 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-navy-600 dark:bg-navy-700 dark:text-slate-200 dark:hover:bg-navy-600"
              >
                Add
              </button>
              {isManualSelectionDuplicate && (
                <p className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 w-max max-w-[240px] -translate-x-1/2 rounded bg-slate-800 px-2.5 py-1.5 text-center text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 dark:bg-slate-700">
                  Classification is already assigned to this Sales code
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Added classifications */}
        {block.classifications.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {block.classifications.map((c, i) => (
              <span
                key={i}
                className="flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 text-xs font-medium text-teal-800 dark:bg-teal-900/30 dark:text-teal-300"
              >
                {classificationLabel(c)}
                <button
                  type="button"
                  onClick={() => removeClassification(i)}
                  className="ml-0.5 rounded-full p-0.5 hover:bg-teal-200 dark:hover:bg-teal-800"
                  aria-label="Remove classification"
                >
                  <X className="h-3 w-3" strokeWidth={1.5} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Component ─────────────────────────────────────────

export const SalesCodeCreateModal = ({ open, onClose, initialData }: SalesCodeCreateModalProps) => {
  const t = useTranslations("catalog");
  const { selectedCompanyId, selectedShopId } = useLocation();
  const isEditMode = !!initialData;

  function blocksFromDetails(details: SalesCodeDetail[] | undefined): ItemTypeBlock[] {
    if (!details || details.length === 0) return [makeDefaultBlock()];
    return details.map((d) => ({
      id: generateId(),
      itemType: (d.itemType || "part") as SalesCodeItemType,
      classifications: d.salesCodeCategories ?? [],
      topCategoryId: "",
      subCategoryId: "",
      subSubCategoryId: "",
      searchQuery: "",
    }));
  }

  const [title, setTitle] = useState(() => initialData?.title ?? "");
  const [shortName, setShortName] = useState(() => initialData?.shortName ?? "");
  const [salesGroupId, setSalesGroupId] = useState(() => initialData?.salesGroup?._id ?? "");
  const [blocks, setBlocks] = useState<ItemTypeBlock[]>(() => blocksFromDetails(initialData?.details));
  const [titleError, setTitleError] = useState<string | null>(null);

  // Re-populate form when initialData changes (different row clicked)
  useEffect(() => {
    if (open) {
      setTitle(initialData?.title ?? "");
      setShortName(initialData?.shortName ?? "");
      setSalesGroupId(initialData?.salesGroup?._id ?? "");
      setBlocks(blocksFromDetails(initialData?.details));
      setTitleError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialData?._id]);

  const ready = selectedCompanyId != null && selectedShopId != null;

  const salesGroupsQuery = { data: undefined as Array<{ _id: string; name: string; code?: string; groupCode?: string }> | undefined, isLoading: false, isFetching: false, isError: false, error: null };

  const salesGroupOptions = useMemo(
    () => (salesGroupsQuery.data ?? []).map((g) => ({ value: g._id, label: g.name })),
    [salesGroupsQuery.data]
  );

  const createMutation = { mutate: (() => {}) as (...args: unknown[]) => void, mutateAsync: (async () => ({})) as (...args: unknown[]) => Promise<unknown>, isPending: false, isError: false, error: null, reset: () => {} };

  const updateMutation = { mutate: (() => {}) as (...args: unknown[]) => void, mutateAsync: (async () => ({})) as (...args: unknown[]) => Promise<unknown>, isPending: false, isError: false, error: null, reset: () => {} };

  const isMutating = createMutation.isPending || updateMutation.isPending;

  // Keyboard close
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open) handleClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function handleClose() {
    setTitle("");
    setShortName("");
    setSalesGroupId("");
    setBlocks([makeDefaultBlock()]);
    setTitleError(null);
    onClose();
  }

  function handleAddBlock() {
    setBlocks((prev) => [...prev, makeDefaultBlock()]);
  }

  function handleUpdateBlock(id: string, updated: ItemTypeBlock) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? updated : b)));
  }

  function handleRemoveBlock(id: string) {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError(t("salesCodeNameRequired"));
      return;
    }
    setTitleError(null);

    const selectedGroup = salesGroupsQuery.data?.find((g) => g._id === salesGroupId);

    const details: SalesCodeDetail[] = blocks.map((block) => ({
      itemType: block.itemType,
      salesCodeCategories: block.classifications,
      isAddBtnDisabled: false,
      btnTooltip: "Classification is already assigned to this Sales code",
    }));

    const payload: CreateSalesCodePayload = {
      title: title.trim(),
      ...(shortName.trim() ? { shortName: shortName.trim() } : {}),
      ...(selectedGroup
        ? { salesGroup: { _id: selectedGroup._id, name: selectedGroup.name, code: selectedGroup.code ?? selectedGroup.groupCode } }
        : {}),
      details,
    };

    if (isEditMode && initialData._id) {
      updateMutation.mutate({ id: initialData._id, payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-start justify-center overflow-y-auto bg-black/50 py-8"
      onMouseDown={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div
        className="relative w-full max-w-3xl rounded-xl bg-white shadow-2xl dark:bg-navy-900"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sales-code-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-800 px-5 py-3.5 dark:border-navy-700 dark:bg-navy-950">
          <h2 id="sales-code-modal-title" className="text-sm font-semibold text-white">
            {isEditMode ? t("salesCodeEditTitle") : t("salesCodeCreateTitle")}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded p-1 text-slate-400 hover:text-white"
            aria-label={t("salesCodeModalClose")}
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="max-h-[70vh] overflow-y-auto p-5">
            {/* Top row: Name + Short code */}
            <div className="mb-4 grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {t("salesCodeNameLabel")}
                  <span className="ml-0.5 text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => { setTitle(e.target.value); setTitleError(null); }}
                  placeholder={t("salesCodeNamePlaceholder")}
                  className={`h-10 w-full rounded-md border px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 dark:text-slate-100 ${
                    titleError
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/30 dark:border-red-500"
                      : "border-slate-200 focus:border-teal-500 focus:ring-teal-500/30 dark:border-navy-600"
                  } bg-white dark:bg-navy-700`}
                />
                {titleError && <p className="mt-1 text-xs text-red-600">{titleError}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {t("salesCodeShortNameLabel")}
                </label>
                <input
                  type="text"
                  value={shortName}
                  onChange={(e) => setShortName(e.target.value)}
                  placeholder={t("salesCodeShortNamePlaceholder")}
                  className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/30 dark:border-navy-600 dark:bg-navy-700 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Sales Group */}
            <div className="mb-5">
              <label className="mb-1.5 block text-sm font-semibold text-slate-800 dark:text-slate-200">
                {t("salesCodeGroupLabel")}
              </label>
              <Combobox
                value={salesGroupId}
                onChange={setSalesGroupId}
                options={salesGroupOptions}
                placeholder={salesGroupsQuery.isLoading ? "Loading groups..." : t("salesCodeGroupPlaceholder")}
                disabled={salesGroupsQuery.isLoading}
              />
            </div>

            {/* Item type blocks */}
            <div className="space-y-4">
              {blocks.map((block) => (
                <ItemTypeBlockSection
                  key={block.id}
                  block={block}
                  onChange={(updated) => handleUpdateBlock(block.id, updated)}
                  onRemove={() => handleRemoveBlock(block.id)}
                  canRemove={blocks.length > 1}
                  companyId={selectedCompanyId}
                  shopId={selectedShopId}
                />
              ))}
            </div>

            {/* Add another item type */}
            <button
              type="button"
              onClick={handleAddBlock}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-teal-400 bg-teal-50 py-3 text-sm font-medium text-teal-700 hover:bg-teal-100 dark:border-teal-700 dark:bg-teal-900/20 dark:text-teal-300 dark:hover:bg-teal-900/40"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              {t("salesCodeAddItemType")}
            </button>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-navy-700">
            <button
              type="button"
              onClick={handleClose}
              disabled={isMutating}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200 dark:hover:bg-navy-700"
            >
              {t("salesCodeCancel")}
            </button>
            <button
              type="submit"
              disabled={isMutating}
              className="rounded-full bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-600 disabled:opacity-60"
            >
              {isMutating
                ? isEditMode ? t("salesCodeSaving") : t("salesCodeCreating")
                : isEditMode ? t("salesCodeSave") : t("salesCodeCreate")}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
