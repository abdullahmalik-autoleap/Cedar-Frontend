"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { Controller, FormProvider, useForm, useFormContext, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  Activity,
  Check,
  ChevronDown,
  ChevronRight,
  DollarSign,
  FileText,
  Info,
  Search,
  Settings,
  Shield,
  Tag,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

import {
  WARRANTY_BRAND_OPTIONS,
  findWarrantyBrandName,
} from "@/features/catalog/lib/warranty-brands";
import {
  PART_TYPE_GROUPS,
  TIRE_TYPE_OPTIONS,
  findPartTireOptionById,
  type PartTireOption,
  type PartTypeGroup,
} from "@/features/catalog/lib/warranty-part-tire-options";
import {
  WARRANTY_ADJUSTMENT_SCENARIOS,
  getWarrantyCreateDefaultValues,
  getWarrantyEditDefaultValues,
  warrantyCreateFormSchema,
  type WarrantyAdjustmentHandling,
  type WarrantyAdjustmentScenario,
  type WarrantyBrandScope,
  type WarrantyCreateFormValues,
  type WarrantyItemType,
  type WarrantyPricingKind,
} from "@/features/catalog/lib/warranty-create-schema";
import {
  computeWarrantyPricingPreview,
  formatWarrantyMoney,
} from "@/features/catalog/lib/warranty-summary";

/** Initial-value preset selected from the +Warranty split-button menu. */
export type WarrantyCreatePresetType = "part" | "tire" | "tpp";

export interface WarrantyCreateModalProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  /** When provided, the modal opens in edit mode prefilled from this row. */
  editRow?: CatalogWarrantyRow | null;
  /**
   * Pre-configures the form for a specific create flow. Ignored when `editRow`
   * is set (edit mode always derives defaults from the row).
   *   - "part" → itemType: part
   *   - "tire" → itemType: tire (default)
   *   - "tpp"  → itemType: tire, brandScope: exclude, brandIds: [Big O]
   */
  presetType?: WarrantyCreatePresetType;
}

type SectionId = "setup" | "brandScope" | "pricing" | "planTerms" | "adjustment";

const SECTION_ORDER: ReadonlyArray<SectionId> = [
  "setup",
  "brandScope",
  "pricing",
  "planTerms",
  "adjustment",
];

const SAMPLE_TIRE_PRICE = 200;

// ── Layout primitives (mirrored from labor modal) ───────────────────────────

function FormField({
  label,
  htmlFor,
  required,
  tooltip,
  children,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  tooltip?: { text: string; aria: string };
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={htmlFor}
        className="flex items-center gap-1.5 text-[13px] font-medium text-slate-500 dark:text-slate-400"
      >
        <span>
          {label}
          {required ? <span className="ml-0.5 text-red-500">*</span> : null}
        </span>
        {tooltip ? <InfoTooltip text={tooltip.text} ariaLabel={tooltip.aria} /> : null}
      </label>
      {children}
    </div>
  );
}

function FieldInput({
  className,
  value,
  hasError,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }) {
  const controlled = value !== undefined;
  return (
    <input
      className={cn(
        "h-10 w-full rounded-lg border bg-slate-50 px-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400",
        "dark:border-navy-600 dark:bg-navy-800 dark:text-slate-100 dark:placeholder:text-slate-500",
        hasError
          ? "border-red-500 focus:border-red-500 focus:border-2 focus:px-[11px]"
          : "border-slate-200 hover:border-slate-300 focus:border-teal-700 focus:border-2 focus:px-[11px]",
        className,
      )}
      {...(controlled ? { value: value ?? "" } : {})}
      {...props}
    />
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
      {message}
    </p>
  );
}

function InfoTooltip({ text, ariaLabel }: { text: string; ariaLabel: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [tipPos, setTipPos] = useState<{ top: number; left: number } | null>(null);

  function show() {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setTipPos({ top: rect.top, left: rect.left + rect.width / 2 });
  }
  function hide() {
    setTipPos(null);
  }

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={ariaLabel}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={(event) => event.preventDefault()}
        className="inline-flex h-3.5 w-3.5 shrink-0 cursor-help items-center justify-center rounded-full text-slate-500 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <Info className="h-3.5 w-3.5" strokeWidth={1.5} />
      </button>
      {tipPos
        ? createPortal(
            <span
              role="tooltip"
              style={{ top: tipPos.top, left: tipPos.left }}
              className="pointer-events-none fixed z-[10001] max-w-xs -translate-x-1/2 -translate-y-[calc(100%+6px)] rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs font-normal leading-snug text-slate-700 shadow-md dark:border-[#243044] dark:bg-[#111827] dark:text-slate-200"
            >
              {text}
            </span>,
            document.body,
          )
        : null}
    </>
  );
}

// ── Toggle (compact, labor-style) ───────────────────────────────────────────

function SwitchToggle({
  checked,
  onChange,
  disabled,
  ariaLabel,
}: {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      disabled={disabled}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1",
        checked ? "bg-teal-600" : "bg-slate-300 dark:bg-slate-600",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-[18px]" : "translate-x-0.5",
        )}
      />
    </button>
  );
}

function ToggleRow({
  checked,
  onChange,
  disabled,
  label,
  tooltip,
}: {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  label: string;
  tooltip?: { text: string; aria: string };
}) {
  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 transition-colors hover:border-slate-300 dark:border-navy-600 dark:bg-navy-800 dark:hover:border-navy-500",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <SwitchToggle checked={checked} onChange={onChange} disabled={disabled} ariaLabel={label} />
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
        <span>{label}</span>
        {tooltip ? <InfoTooltip text={tooltip.text} ariaLabel={tooltip.aria} /> : null}
      </span>
    </label>
  );
}

// ── Segmented control ───────────────────────────────────────────────────────

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (next: T) => void;
  options: ReadonlyArray<SegmentedOption<T>>;
  ariaLabel: string;
  disabled?: boolean;
}

function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  disabled,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex w-full gap-0.5 rounded-lg border border-slate-200 bg-slate-100/70 p-0.5 dark:border-navy-600 dark:bg-navy-800",
        disabled && "opacity-60",
      )}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex h-9 flex-1 items-center justify-center rounded-md px-3 text-sm font-medium transition-all",
              selected
                ? "bg-white text-teal-700 shadow-sm dark:bg-navy-950 dark:text-teal-300"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100",
              disabled && "cursor-not-allowed",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

// ── Radio row (kept for adjustment handling) ────────────────────────────────

function RadioRow({
  checked,
  onChange,
  disabled,
  label,
  description,
  labelAdornment,
  name,
}: {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  label: string;
  /** Inline subtext under the label. Prefer `labelAdornment` (tooltip) when the same description repeats across rows. */
  description?: string;
  /** Optional element rendered immediately after the label (e.g. an InfoTooltip). */
  labelAdornment?: React.ReactNode;
  name: string;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-2.5 transition-colors",
        checked
          ? "border-teal-500 bg-teal-50/60 dark:border-teal-400/70 dark:bg-teal-500/10"
          : "border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-navy-600 dark:bg-navy-800 dark:hover:border-navy-500",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="h-4 w-4 cursor-pointer accent-teal-600"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
            {label}
          </span>
          {labelAdornment}
        </span>
        {description ? (
          <span className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</span>
        ) : null}
      </div>
    </label>
  );
}

// ── Anchored popover positioning ────────────────────────────────────────────
//
// Returns viewport-fixed coordinates for a popover that visually attaches
// below (or above, when there isn't room) an anchor element. The popover is
// rendered through a portal to escape the modal's `overflow-hidden` chain so
// it can render on top of the modal footer and never gets clipped.

interface AnchoredPosition {
  top: number;
  left: number;
  width: number;
  /** True when the popover was placed above the anchor (insufficient room below). */
  flipped: boolean;
}

function useAnchoredPopoverPosition(
  anchorRef: RefObject<HTMLElement | null>,
  open: boolean,
  estimatedHeight = 360,
): AnchoredPosition | null {
  const [pos, setPos] = useState<AnchoredPosition | null>(null);

  useLayoutEffect(() => {
    if (!open || !anchorRef.current) {
      setPos(null);
      return;
    }
    function update() {
      if (!anchorRef.current) return;
      const rect = anchorRef.current.getBoundingClientRect();
      const viewportH = window.innerHeight;
      const spaceBelow = viewportH - rect.bottom - 8;
      const spaceAbove = rect.top - 8;
      const flipped = spaceBelow < Math.min(estimatedHeight, 240) && spaceAbove > spaceBelow;
      const top = flipped
        ? Math.max(8, rect.top - estimatedHeight - 4)
        : rect.bottom + 4;
      setPos({ top, left: rect.left, width: rect.width, flipped });
    }
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, anchorRef, estimatedHeight]);

  return pos;
}

// ── Brand multi-select (restyled trigger to match labor inputs) ─────────────

function BrandMultiSelect({
  selected,
  onChange,
  disabled,
}: {
  selected: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
}) {
  const t = useTranslations("catalog");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  // Working copy of the selection while the popover is open. The committed
  // value (`selected`) only changes when the user clicks Save in the footer.
  const [draft, setDraft] = useState<string[]>(selected);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const pos = useAnchoredPopoverPosition(triggerRef, open, 420);

  // Reset the draft whenever the popover opens so it always starts from the
  // currently committed selection.
  useEffect(() => {
    if (open) {
      setDraft(selected);
      setQuery("");
    }
    // We intentionally don't depend on `selected`: edits to chips while the
    // popover is closed should still be reflected when it next opens.
  }, [open, selected]);

  useEffect(() => {
    if (!open) return;
    function handlePointer(event: MouseEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      setOpen(false);
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("mousedown", handlePointer);
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("mousedown", handlePointer);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WARRANTY_BRAND_OPTIONS;
    return WARRANTY_BRAND_OPTIONS.filter((b) => b.name.toLowerCase().includes(q));
  }, [query]);

  function toggleDraft(id: string) {
    setDraft((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function commit() {
    onChange(draft);
    setOpen(false);
  }

  function cancel() {
    setOpen(false);
  }

  function removeChip(id: string) {
    onChange(selected.filter((x) => x !== id));
  }

  const summary =
    selected.length === 0
      ? t("warrantyBrandSelectPlaceholder")
      : t("warrantyBrandSelectionSummary", { count: selected.length });

  return (
    <div className="flex flex-col">
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-slate-50 px-3 text-left text-sm outline-none transition-colors hover:border-slate-300 dark:bg-navy-800",
          open
            ? "border-teal-700 border-2 px-[11px]"
            : "border-slate-200 dark:border-navy-600",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          selected.length === 0
            ? "text-slate-400 dark:text-slate-500"
            : "text-slate-900 dark:text-slate-100",
        )}
      >
        <span className="truncate">{summary}</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform",
            open && "rotate-180",
          )}
          strokeWidth={1.5}
        />
      </button>

      {/* Selected chips render below the trigger as a separate row, not inside it. */}
      {selected.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {selected.map((id) => {
            const name = findWarrantyBrandName(id) ?? id;
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-sm font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-300"
              >
                {name}
                <button
                  type="button"
                  aria-label={t("warrantyBrandRemoveAria", { name })}
                  onClick={() => removeChip(id)}
                  disabled={disabled}
                  className="rounded-full p-0.5 hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-teal-400/20"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </span>
            );
          })}
        </div>
      ) : null}

      {open && pos && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={popoverRef}
              role="dialog"
              aria-label={t("warrantyBrandSelectPlaceholder")}
              style={{
                position: "fixed",
                top: pos.top,
                left: pos.left,
                width: pos.width,
              }}
              className="z-[10010] flex max-h-[420px] flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-navy-600 dark:bg-navy-900"
            >
              <div className="relative border-b border-slate-100 px-3 py-2 dark:border-navy-700">
                <Search
                  className="pointer-events-none absolute left-5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  value={query}
                  autoFocus
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t("warrantyBrandSearchPlaceholder")}
                  className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-7 pr-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200"
                />
              </div>
              <div role="listbox" aria-multiselectable className="flex-1 overflow-y-auto py-1">
                {filtered.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                    {t("warrantyBrandNoResults")}
                  </p>
                ) : (
                  filtered.map((brand) => {
                    const isSelected = draft.includes(brand.id);
                    return (
                      <button
                        key={brand.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => toggleDraft(brand.id)}
                        className={cn(
                          "flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors",
                          isSelected
                            ? "bg-teal-50 font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-200"
                            : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-navy-800",
                        )}
                      >
                        <span>{brand.name}</span>
                        {isSelected ? (
                          <Check className="h-4 w-4 text-teal-600 dark:text-teal-300" />
                        ) : null}
                      </button>
                    );
                  })
                )}
              </div>
              <div className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-100 bg-white px-3 py-2 dark:border-navy-700 dark:bg-navy-900">
                <Button type="button" variant="outline" size="sm" onClick={cancel}>
                  {t("warrantyBrandPopoverCancel")}
                </Button>
                <Button type="button" variant="primary" size="sm" onClick={commit}>
                  {t("warrantyBrandPopoverSave")}
                </Button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

// ── Part / Tire type select (searchable combobox with grouped or flat lists) ─

type PartTireOptionSource =
  | { kind: "grouped"; groups: ReadonlyArray<PartTypeGroup> }
  | { kind: "flat"; options: ReadonlyArray<PartTireOption> };

interface WarrantyPartTireSelectProps {
  value: string | null;
  onChange: (next: string | null) => void;
  source: PartTireOptionSource;
  ariaLabel: string;
  disabled?: boolean;
  hasError?: boolean;
}

function WarrantyPartTireSelect({
  value,
  onChange,
  source,
  ariaLabel,
  disabled,
  hasError,
}: WarrantyPartTireSelectProps) {
  const t = useTranslations("catalog");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const pos = useAnchoredPopoverPosition(triggerRef, open, 360);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    function handlePointer(event: MouseEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      setOpen(false);
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("mousedown", handlePointer);
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("mousedown", handlePointer);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const selectedOption = useMemo(
    () => (value ? findPartTireOptionById(value) : null),
    [value]
  );

  const filtered = useMemo<
    | { kind: "grouped"; groups: ReadonlyArray<{ group: PartTypeGroup; options: ReadonlyArray<PartTireOption> }> }
    | { kind: "flat"; options: ReadonlyArray<PartTireOption> }
  >(() => {
    const q = query.trim().toLowerCase();
    if (source.kind === "grouped") {
      const groups = source.groups
        .map((group) => ({
          group,
          options: q
            ? group.options.filter((option) => option.name.toLowerCase().includes(q))
            : group.options,
        }))
        .filter((entry) => entry.options.length > 0);
      return { kind: "grouped", groups };
    }
    const options = q
      ? source.options.filter((option) => option.name.toLowerCase().includes(q))
      : source.options;
    return { kind: "flat", options };
  }, [query, source]);

  const totalCount =
    filtered.kind === "grouped"
      ? filtered.groups.reduce((sum, entry) => sum + entry.options.length, 0)
      : filtered.options.length;

  function commit(id: string | null) {
    onChange(id);
    setOpen(false);
    setQuery("");
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-slate-50 px-3 text-left text-sm outline-none transition-colors hover:border-slate-300 dark:bg-navy-800",
          open
            ? "border-teal-700 border-2 px-[11px]"
            : hasError
              ? "border-red-400 dark:border-red-500"
              : "border-slate-200 dark:border-navy-600",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          selectedOption
            ? "text-slate-900 dark:text-slate-100"
            : "text-slate-400 dark:text-slate-500",
        )}
      >
        <span className="truncate">
          {selectedOption?.name ?? t("warrantyFieldPartTireTypeAll")}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform",
            open && "rotate-180",
          )}
          strokeWidth={1.5}
        />
      </button>

      {open && pos && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={popoverRef}
              role="listbox"
              aria-label={ariaLabel}
              style={{
                position: "fixed",
                top: pos.top,
                left: pos.left,
                width: pos.width,
              }}
              className="z-[10010] flex max-h-[360px] flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-navy-600 dark:bg-navy-900"
            >
          <div className="relative border-b border-slate-100 px-3 py-2 dark:border-navy-700">
            <Search
              className="pointer-events-none absolute left-5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={query}
              autoFocus
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("warrantyFieldPartTireTypeSearchPlaceholder")}
              className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-7 pr-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200"
            />
          </div>
          <div className="flex-1 overflow-y-auto py-1">
            {/* "All types" sentinel — pinned regardless of search/sort. */}
            <button
              type="button"
              role="option"
              aria-selected={value == null}
              onClick={() => commit(null)}
              className={cn(
                "flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors",
                value == null
                  ? "bg-teal-50 font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-200"
                  : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-navy-800",
              )}
            >
              <span>{t("warrantyFieldPartTireTypeAll")}</span>
              {value == null ? (
                <Check className="h-4 w-4 text-teal-600 dark:text-teal-300" />
              ) : null}
            </button>

            {totalCount === 0 ? (
              <p className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                {t("warrantyFieldPartTireTypeNoResults")}
              </p>
            ) : filtered.kind === "grouped" ? (
              filtered.groups.map((entry) => (
                <div key={entry.group.id} className="mt-1">
                  <div className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {t(entry.group.nameKey)}
                  </div>
                  {entry.options.map((option) => {
                    const isSelected = option.id === value;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => commit(option.id)}
                        className={cn(
                          "flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors",
                          isSelected
                            ? "bg-teal-50 font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-200"
                            : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-navy-800",
                        )}
                      >
                        <span>{option.name}</span>
                        {isSelected ? (
                          <Check className="h-4 w-4 text-teal-600 dark:text-teal-300" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ))
            ) : (
              filtered.options.map((option) => {
                const isSelected = option.id === value;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => commit(option.id)}
                    className={cn(
                      "flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors",
                      isSelected
                        ? "bg-teal-50 font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-200"
                        : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-navy-800",
                    )}
                  >
                    <span>{option.name}</span>
                    {isSelected ? (
                      <Check className="h-4 w-4 text-teal-600 dark:text-teal-300" />
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>,
            document.body,
          )
        : null}
    </>
  );
}

// ── Section card wrapper ────────────────────────────────────────────────────

function SectionCard({
  id,
  registerRef,
  children,
}: {
  id: SectionId;
  registerRef: (id: SectionId, el: HTMLElement | null) => void;
  children: ReactNode;
}) {
  return (
    <section
      id={`section-${id}`}
      ref={(el) => registerRef(id, el)}
      data-section-id={id}
      className="rounded-lg border border-slate-200 bg-white px-6 py-5 dark:border-navy-700 dark:bg-navy-900"
      style={{ scrollMarginTop: 16 }}
    >
      {children}
    </section>
  );
}

function SectionHeading({
  children,
  adornment,
}: {
  children: ReactNode;
  adornment?: ReactNode;
}) {
  return (
    <h3 className="flex items-center gap-1.5 text-lg font-semibold text-slate-900 dark:text-slate-100">
      <span>{children}</span>
      {adornment}
    </h3>
  );
}

// ── Section bodies ──────────────────────────────────────────────────────────

function SetupSection({
  registerRef,
  presetType,
  disabled,
}: {
  registerRef: (id: SectionId, el: HTMLElement | null) => void;
  presetType: WarrantyCreatePresetType;
  disabled: boolean;
}) {
  const t = useTranslations("catalog");
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<WarrantyCreateFormValues>();
  const itemType = useWatch({ control, name: "itemType" });
  const taxable = useWatch({ control, name: "taxable" });
  const active = useWatch({ control, name: "active" });

  const itemTypeOptions: ReadonlyArray<SegmentedOption<WarrantyItemType>> = [
    { value: "part", label: t("warrantyItemTypePart") },
    { value: "tire", label: t("warrantyItemTypeTire") },
  ];

  // Banner copy adapts to the active item type. The TPP variant only applies
  // when the user entered the modal via the TPP preset AND still has Tire
  // selected — switching the item type to Part flips the banner to the part
  // copy regardless of how the modal was opened.
  const bannerKey: "warrantyEligibilityBannerTpp" | "warrantyEligibilityBannerPart" | "warrantyEligibilityBannerTire" =
    presetType === "tpp" && itemType === "tire"
      ? "warrantyEligibilityBannerTpp"
      : itemType === "part"
        ? "warrantyEligibilityBannerPart"
        : "warrantyEligibilityBannerTire";

  const partTireSource: PartTireOptionSource =
    itemType === "tire"
      ? { kind: "flat", options: TIRE_TYPE_OPTIONS }
      : { kind: "grouped", groups: PART_TYPE_GROUPS };

  return (
    <SectionCard id="setup" registerRef={registerRef}>
      <SectionHeading>{t("warrantySectionSetup")}</SectionHeading>
      <div className="mt-4 space-y-5">
        <FormField label={t("warrantyFieldName")} htmlFor="warranty-name" required>
          <FieldInput
            id="warranty-name"
            type="text"
            disabled={disabled}
            placeholder={t("warrantyFieldNamePlaceholder")}
            hasError={Boolean(errors.name)}
            {...register("name")}
          />
          <FieldError message={errors.name?.message} />
        </FormField>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField label={t("warrantyFieldItemType")}>
            <Controller
              control={control}
              name="itemType"
              render={({ field }) => (
                <SegmentedControl
                  value={field.value}
                  onChange={(next) => {
                    field.onChange(next);
                    setValue("partTireTypeId", null, { shouldDirty: true });
                  }}
                  options={itemTypeOptions}
                  ariaLabel={t("warrantyFieldItemType")}
                  disabled={disabled}
                />
              )}
            />
          </FormField>

          <FormField
            label={itemType === "tire" ? t("warrantyFieldTireType") : t("warrantyFieldPartType")}
          >
            <Controller
              control={control}
              name="partTireTypeId"
              render={({ field }) => (
                <WarrantyPartTireSelect
                  value={field.value}
                  onChange={(next) => field.onChange(next)}
                  source={partTireSource}
                  disabled={disabled}
                  ariaLabel={
                    itemType === "tire"
                      ? t("warrantyFieldTireType")
                      : t("warrantyFieldPartType")
                  }
                />
              )}
            />
          </FormField>
        </div>

        <div className="border-t border-slate-200 pt-5 dark:border-navy-700">
          <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Settings</h4>
          <div className="mt-4 flex flex-wrap gap-3">
            <ToggleRow
              checked={taxable}
              onChange={() => setValue("taxable", !taxable, { shouldDirty: true })}
              disabled={disabled}
              label={t("warrantyFieldTaxable")}
              tooltip={{
                text: t("warrantyFieldTaxableDesc"),
                aria: t("warrantyFieldTaxableDesc"),
              }}
            />
            <ToggleRow
              checked={active}
              onChange={() => setValue("active", !active, { shouldDirty: true })}
              disabled={disabled}
              label={t("warrantyFieldActive")}
              tooltip={{
                text: t("warrantyFieldActiveDesc"),
                aria: t("warrantyFieldActiveDesc"),
              }}
            />
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-navy-700 dark:bg-navy-800/60 dark:text-slate-300">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500"
            strokeWidth={1.5}
          />
          <p>{t(bannerKey)}</p>
        </div>
      </div>
    </SectionCard>
  );
}

function BrandScopeSection({
  registerRef,
  disabled,
}: {
  registerRef: (id: SectionId, el: HTMLElement | null) => void;
  disabled: boolean;
}) {
  const t = useTranslations("catalog");
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<WarrantyCreateFormValues>();
  const brandScope = useWatch({ control, name: "brandScope" });
  const brandIds = useWatch({ control, name: "brandIds" });

  const scopeOptions: ReadonlyArray<SegmentedOption<WarrantyBrandScope>> = [
    { value: "all", label: t("warrantyScopeAll") },
    { value: "exclude", label: t("warrantyScopeExclude") },
    { value: "include", label: t("warrantyScopeInclude") },
  ];

  return (
    <SectionCard id="brandScope" registerRef={registerRef}>
      <SectionHeading>{t("warrantySectionBrandScope")}</SectionHeading>
      <div className="mt-4 space-y-4">
        <Controller
          control={control}
          name="brandScope"
          render={({ field }) => (
            <SegmentedControl
              value={field.value}
              onChange={(next) => {
                field.onChange(next);
                if (next === "all") {
                  setValue("brandIds", [], { shouldDirty: true });
                }
              }}
              options={scopeOptions}
              ariaLabel={t("warrantySectionBrandScope")}
              disabled={disabled}
            />
          )}
        />

        {brandScope !== "all" ? (
          <FormField
            label={
              brandScope === "exclude"
                ? t("warrantyBrandsToExclude")
                : t("warrantyBrandsToInclude")
            }
            required
          >
            <Controller
              control={control}
              name="brandIds"
              render={({ field }) => (
                <BrandMultiSelect
                  selected={field.value}
                  onChange={field.onChange}
                  disabled={disabled}
                />
              )}
            />
            <FieldError message={errors.brandIds?.message} />
            {brandScope === "exclude" && brandIds.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t("warrantyBigOHint")}</p>
            ) : null}
          </FormField>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">{t("warrantyScopeAllHint")}</p>
        )}
      </div>
    </SectionCard>
  );
}

function PricingSection({
  registerRef,
  disabled,
}: {
  registerRef: (id: SectionId, el: HTMLElement | null) => void;
  disabled: boolean;
}) {
  const t = useTranslations("catalog");
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<WarrantyCreateFormValues>();

  const pricingKind = useWatch({ control, name: "pricingKind" });
  const flatAmount = useWatch({ control, name: "flatAmount" });
  const percentRate = useWatch({ control, name: "percentRate" });
  const percentMin = useWatch({ control, name: "percentMin" });
  const percentMax = useWatch({ control, name: "percentMax" });

  const preview = useMemo(
    () =>
      computeWarrantyPricingPreview({
        pricingKind,
        flatAmount: flatAmount ?? null,
        percentRate: percentRate ?? null,
        percentMin: percentMin ?? null,
        percentMax: percentMax ?? null,
        sampleTirePrice: SAMPLE_TIRE_PRICE,
      }),
    [pricingKind, flatAmount, percentRate, percentMin, percentMax],
  );

  const pricingOptions: ReadonlyArray<SegmentedOption<WarrantyPricingKind>> = [
    { value: "flat", label: t("warrantyPricingFlat") },
    { value: "percent", label: t("warrantyPricingPercent") },
  ];

  return (
    <SectionCard id="pricing" registerRef={registerRef}>
      <SectionHeading>{t("warrantySectionPricing")}</SectionHeading>
      <div className="mt-4 space-y-5">
        <Controller
          control={control}
          name="pricingKind"
          render={({ field }) => (
            <SegmentedControl
              value={field.value}
              onChange={(next) => {
                field.onChange(next);
                if (next === "flat") {
                  setValue("percentRate", null, { shouldDirty: true });
                  setValue("percentMin", null, { shouldDirty: true });
                  setValue("percentMax", null, { shouldDirty: true });
                } else {
                  setValue("flatAmount", null, { shouldDirty: true });
                }
              }}
              options={pricingOptions}
              ariaLabel={t("warrantySectionPricing")}
              disabled={disabled}
            />
          )}
        />

        {pricingKind === "flat" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2">
            <FormField
              label={t("warrantyFieldFlatAmount")}
              htmlFor="warranty-flat-amount"
              required
            >
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-400">
                  $
                </span>
                <FieldInput
                  id="warranty-flat-amount"
                  type="number"
                  min={0}
                  step="0.01"
                  disabled={disabled}
                  placeholder="0.00"
                  className="pl-7 font-mono"
                  hasError={Boolean(errors.flatAmount)}
                  {...register("flatAmount", { setValueAs: numberOrNull })}
                />
              </div>
              <FieldError message={errors.flatAmount?.message as string | undefined} />
            </FormField>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField
              label={t("warrantyFieldPercentRate")}
              htmlFor="warranty-percent-rate"
              required
            >
              <div className="relative">
                <FieldInput
                  id="warranty-percent-rate"
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  disabled={disabled}
                  placeholder="0.00"
                  className="pr-8 font-mono"
                  hasError={Boolean(errors.percentRate)}
                  {...register("percentRate", { setValueAs: numberOrNull })}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-400">
                  %
                </span>
              </div>
              <FieldError message={errors.percentRate?.message as string | undefined} />
            </FormField>
            <FormField label={t("warrantyFieldPercentMin")} htmlFor="warranty-percent-min">
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-400">
                  $
                </span>
                <FieldInput
                  id="warranty-percent-min"
                  type="number"
                  min={0}
                  step="0.01"
                  disabled={disabled}
                  placeholder={t("warrantyFieldNoFloor")}
                  className="pl-7 font-mono"
                  hasError={Boolean(errors.percentMin)}
                  {...register("percentMin", { setValueAs: numberOrNull })}
                />
              </div>
              <FieldError message={errors.percentMin?.message as string | undefined} />
            </FormField>
            <FormField label={t("warrantyFieldPercentMax")} htmlFor="warranty-percent-max">
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-400">
                  $
                </span>
                <FieldInput
                  id="warranty-percent-max"
                  type="number"
                  min={0}
                  step="0.01"
                  disabled={disabled}
                  placeholder={t("warrantyFieldNoCeiling")}
                  className="pl-7 font-mono"
                  hasError={Boolean(errors.percentMax)}
                  {...register("percentMax", { setValueAs: numberOrNull })}
                />
              </div>
              <FieldError message={errors.percentMax?.message as string | undefined} />
            </FormField>
          </div>
        )}

        <div
          aria-live="polite"
          className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 dark:border-navy-700 dark:bg-navy-800/60 dark:text-slate-200"
        >
          {preview.perTireFee == null ? (
            <span className="text-slate-500 dark:text-slate-400">
              {t("warrantyPricingPreviewEmpty")}
            </span>
          ) : (
            <span>
              {t.rich("warrantyPricingPreview", {
                tirePrice: formatWarrantyMoney(preview.sampleTirePrice),
                fee: formatWarrantyMoney(preview.perTireFee),
                strong: (chunks) => (
                  <strong className="font-mono font-semibold text-teal-700 dark:text-teal-300">
                    {chunks}
                  </strong>
                ),
              })}
            </span>
          )}
        </div>
      </div>
    </SectionCard>
  );
}

function PlanTermsSection({
  registerRef,
  disabled,
}: {
  registerRef: (id: SectionId, el: HTMLElement | null) => void;
  disabled: boolean;
}) {
  const t = useTranslations("catalog");
  const {
    register,
    formState: { errors },
  } = useFormContext<WarrantyCreateFormValues>();

  return (
    <SectionCard id="planTerms" registerRef={registerRef}>
      <SectionHeading>{t("warrantySectionPlanTerms")}</SectionHeading>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label={t("warrantyFieldReplacementMonths")}
          htmlFor="warranty-replacement-months"
          required
          tooltip={{
            text: t("warrantyReplacementTooltip"),
            aria: t("warrantyReplacementTooltipAria"),
          }}
        >
          <FieldInput
            id="warranty-replacement-months"
            type="number"
            min={1}
            step="1"
            disabled={disabled}
            placeholder="36"
            className="font-mono"
            hasError={Boolean(errors.replacementMonths)}
            {...register("replacementMonths", { setValueAs: integerOrNaN })}
          />
          <FieldError message={errors.replacementMonths?.message as string | undefined} />
        </FormField>
        <FormField
          label={t("warrantyFieldProratedMonths")}
          htmlFor="warranty-prorated-months"
          tooltip={{
            text: t("warrantyProratedTooltip"),
            aria: t("warrantyProratedTooltipAria"),
          }}
        >
          <FieldInput
            id="warranty-prorated-months"
            type="number"
            min={0}
            step="1"
            disabled={disabled}
            placeholder="0"
            className="font-mono"
            hasError={Boolean(errors.proratedMonths)}
            {...register("proratedMonths", { setValueAs: integerOrNaN })}
          />
          <FieldError message={errors.proratedMonths?.message as string | undefined} />
        </FormField>
      </div>
    </SectionCard>
  );
}

/**
 * Static map from scenario id to its concrete i18n keys. Keeping these as
 * string literals (rather than building them with template literals) lets
 * any tooling that statically analyses `t()` calls see the exact keys, and
 * makes them grep-able from the messages JSON.
 */
const SCENARIO_I18N: Record<
  WarrantyAdjustmentScenario,
  { titleKey: "warrantyAdjustmentScenarioInHouseTpp" | "warrantyAdjustmentScenarioAbsTpp" | "warrantyAdjustmentScenarioCustomerSatisfaction"; descKey: "warrantyAdjustmentScenarioInHouseTppDesc" | "warrantyAdjustmentScenarioAbsTppDesc" | "warrantyAdjustmentScenarioCustomerSatisfactionDesc" }
> = {
  inHouseTpp: {
    titleKey: "warrantyAdjustmentScenarioInHouseTpp",
    descKey: "warrantyAdjustmentScenarioInHouseTppDesc",
  },
  absTpp: {
    titleKey: "warrantyAdjustmentScenarioAbsTpp",
    descKey: "warrantyAdjustmentScenarioAbsTppDesc",
  },
  customerSatisfaction: {
    titleKey: "warrantyAdjustmentScenarioCustomerSatisfaction",
    descKey: "warrantyAdjustmentScenarioCustomerSatisfactionDesc",
  },
};

function AdjustmentSection({
  registerRef,
  disabled,
}: {
  registerRef: (id: SectionId, el: HTMLElement | null) => void;
  disabled: boolean;
}) {
  const t = useTranslations("catalog");
  const { control } = useFormContext<WarrantyCreateFormValues>();

  const scenarios: ReadonlyArray<{
    id: WarrantyAdjustmentScenario;
    title: string;
    description: string;
  }> = WARRANTY_ADJUSTMENT_SCENARIOS.map((id) => ({
    id,
    title: t(SCENARIO_I18N[id].titleKey),
    description: t(SCENARIO_I18N[id].descKey),
  }));

  const options: ReadonlyArray<{
    value: WarrantyAdjustmentHandling;
    label: string;
    tooltip: string;
    tooltipAria: string;
  }> = [
    {
      value: "writeOff",
      label: t("warrantyAdjustmentWriteOff"),
      tooltip: t("warrantyAdjustmentWriteOffDesc"),
      tooltipAria: t("warrantyAdjustmentWriteOffTooltipAria"),
    },
    {
      value: "returns",
      label: t("warrantyAdjustmentReturns"),
      tooltip: t("warrantyAdjustmentReturnsDesc"),
      tooltipAria: t("warrantyAdjustmentReturnsTooltipAria"),
    },
  ];

  return (
    <SectionCard id="adjustment" registerRef={registerRef}>
      <SectionHeading
        adornment={
          <InfoTooltip
            text={t("warrantyAdjustmentTooltip")}
            ariaLabel={t("warrantyAdjustmentTooltipAria")}
          />
        }
      >
        {t("warrantySectionAdjustment")}
      </SectionHeading>

      {/*
        Single-column stack so each scenario card has full width. The
        Write-off / Send-to-returns options inside still render in a 2-up grid.
      */}
      <div className="mt-4 flex flex-col gap-4">
        {scenarios.map((scenario) => {
          const headingId = `warranty-adjustment-${scenario.id}-heading`;
          return (
            <div
              key={scenario.id}
              role="group"
              aria-labelledby={headingId}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-navy-600 dark:bg-navy-900"
            >
              <div
                id={headingId}
                className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-700 dark:text-slate-200"
              >
                {scenario.title}
                <InfoTooltip
                  text={scenario.description}
                  ariaLabel={t("warrantyAdjustmentScenarioTooltipAria")}
                />
              </div>
              <Controller
                control={control}
                name={`adjustmentHandling.${scenario.id}` as const}
                render={({ field }) => (
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {options.map((option) => (
                      <RadioRow
                        key={option.value}
                        name={`warranty-adjustment-${scenario.id}`}
                        checked={field.value === option.value}
                        onChange={() => field.onChange(option.value)}
                        disabled={disabled}
                        label={option.label}
                        labelAdornment={
                          <InfoTooltip text={option.tooltip} ariaLabel={option.tooltipAria} />
                        }
                      />
                    ))}
                  </div>
                )}
              />
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

function capitalize<T extends string>(value: T): Capitalize<T> {
  return (value.charAt(0).toUpperCase() + value.slice(1)) as Capitalize<T>;
}

// ── react-hook-form coercion helpers ────────────────────────────────────────

function numberOrNull(value: unknown): number | null {
  if (value === "" || value == null) return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

function integerOrNaN(value: unknown): number {
  if (value === "" || value == null) return Number.NaN;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : Number.NaN;
}

// ── Modal shell (labor-style) ───────────────────────────────────────────────

const NAV_ITEMS: ReadonlyArray<{
  id: SectionId;
  icon: typeof Settings;
}> = [
  { id: "setup", icon: Settings },
  { id: "brandScope", icon: Tag },
  { id: "pricing", icon: DollarSign },
  { id: "planTerms", icon: FileText },
  { id: "adjustment", icon: Activity },
];

function getWarrantyPresetDefaults(preset: WarrantyCreatePresetType): WarrantyCreateFormValues {
  const base = getWarrantyCreateDefaultValues();
  if (preset === "part") {
    return { ...base, itemType: "part" };
  }
  if (preset === "tpp") {
    return {
      ...base,
      itemType: "tire",
      brandScope: "exclude",
      brandIds: ["big-o"],
      pricingKind: "percent",
    };
  }
  return base;
}

export function WarrantyCreateModal({
  open,
  onClose,
  companyId,
  shopId,
  editRow,
  presetType = "tire",
}: WarrantyCreateModalProps) {
  const t = useTranslations("catalog");
  const isEditMode = Boolean(editRow);
  const ready = companyId != null && shopId != null;

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({});
  const registerRef = useCallback((id: SectionId, el: HTMLElement | null) => {
    sectionRefs.current[id] = el;
  }, []);

  const [activeSection, setActiveSection] = useState<SectionId>("setup");

  // The schema accepts wider INPUT (number | "" | null | undefined) but
  // produces narrower OUTPUT (number | null) via .transform(). Pass both
  // generics to react-hook-form so the resolver, default values, and
  // handleSubmit callback all line up.
  const methods = useForm<WarrantyCreateFormValues, unknown, WarrantyCreateFormValues>({
    resolver: zodResolver(warrantyCreateFormSchema) as never,
    defaultValues: getWarrantyCreateDefaultValues(),
    mode: "onBlur",
  });

  const { handleSubmit, reset, formState } = methods;
  const { isSubmitting, isValid } = formState;

  useEffect(() => {
    if (!open) return;
    if (isEditMode && editRow) {
      reset(getWarrantyEditDefaultValues(editRow));
    } else {
      reset(getWarrantyPresetDefaults(presetType));
    }
    setActiveSection("setup");
    requestAnimationFrame(() => {
      if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
    });
  }, [open, isEditMode, editRow, presetType, reset]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !open) return;

    function update() {
      const threshold = container!.scrollTop + container!.clientHeight * 0.3;
      let best: SectionId = "setup";
      for (const id of SECTION_ORDER) {
        const element = sectionRefs.current[id];
        if (element && element.offsetTop <= threshold) best = id;
      }
      setActiveSection(best);
    }

    update();
    container.addEventListener("scroll", update, { passive: true });
    return () => container.removeEventListener("scroll", update);
  }, [open]);

  // Lock body scroll while open + close on Escape.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  const saveMutation = useMutation({
    mutationFn: async (values: WarrantyCreateFormValues) => {
      await new Promise((resolve) => setTimeout(resolve, 350));
      return values;
    },
    onSuccess: async () => {
      toast.success(isEditMode ? t("warrantyUpdateSuccess") : t("warrantyCreateSuccess"));
      onClose();
    },
    onError: () =>
      toast.error(isEditMode ? t("warrantyUpdateError") : t("warrantyCreateError")),
  });

  const onSubmit = handleSubmit((values) => {
    saveMutation.mutate(values);
  });

  const formDisabled = !ready || isSubmitting || saveMutation.isPending;

  function handleNavSelect(id: SectionId) {
    const element = sectionRefs.current[id];
    const container = scrollContainerRef.current;
    if (element && container) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setActiveSection(id);
  }

  if (!open || typeof document === "undefined") return null;

  const headerTitle =
    isEditMode && editRow?.title
      ? editRow.title
      : isEditMode
        ? t("warrantyModalTitleEdit")
        : t("warrantyModalTitleCreate");

  const showStatusChip = isEditMode && editRow != null;
  const statusActive = editRow?.isActive ?? true;
  const statusLabel = statusActive ? t("warrantyStatusActive") : t("warrantyStatusInactive");

  return createPortal(
    <FormProvider {...methods}>
      <div
        className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-3 dark:bg-black/70 md:p-6"
        role="presentation"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="warranty-modal-title"
          data-testid="warranty-create-modal"
          className="flex w-full max-w-[960px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-navy-600 dark:bg-navy-800"
          style={{ height: "min(85vh, 720px)" }}
          onMouseDown={(event) => event.stopPropagation()}
        >
          {/* Header */}
          <div className="relative z-10 flex h-[52px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)] dark:border-navy-700 dark:bg-navy-900">
            <div className="flex items-center gap-3">
              <div className="flex size-8 items-center justify-center rounded-lg bg-teal-50 dark:bg-teal-500/15">
                <Shield className="size-4 text-teal-700 dark:text-teal-300" strokeWidth={1.5} />
              </div>
              <span
                id="warranty-modal-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {headerTitle}
              </span>
              {showStatusChip ? (
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                    statusActive
                      ? "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300"
                      : "bg-slate-100 text-slate-600 dark:bg-navy-700 dark:text-slate-300",
                  )}
                >
                  {statusLabel}
                </span>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("close")}
              className="flex size-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_white,0_0_0_4px_#0E7169] dark:hover:bg-navy-700 dark:hover:text-slate-200"
            >
              <X className="size-4" strokeWidth={1.5} />
              <span className="sr-only">{t("close")}</span>
            </button>
          </div>

          {/* Body: sidebar + scroll content */}
          <div className="flex flex-1 overflow-hidden">
            <nav
              aria-label={t("warrantyNavAria")}
              className="flex w-[200px] shrink-0 flex-col border-r border-slate-200 bg-white py-4 dark:border-navy-700 dark:bg-navy-900"
            >
              <div className="flex flex-col gap-0.5 px-3">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavSelect(item.id)}
                      className={cn(
                        "relative flex items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] transition-colors duration-150",
                        isActive
                          ? "bg-teal-50 font-semibold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300"
                          : "font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-navy-800 dark:hover:text-slate-100",
                      )}
                    >
                      {isActive && (
                        <div className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-sm bg-teal-700 dark:bg-teal-300" />
                      )}
                      <Icon
                        className={cn(
                          "shrink-0",
                          isActive ? "text-teal-700 dark:text-teal-300" : "text-slate-400",
                        )}
                        size={16}
                        strokeWidth={1.5}
                      />
                      <span className="flex-1">{t(`warrantySection${capitalize(item.id)}`)}</span>
                      <ChevronRight
                        className={cn(
                          "ml-auto shrink-0",
                          isActive ? "text-teal-600 dark:text-teal-300" : "text-slate-400",
                        )}
                        size={14}
                        strokeWidth={1.5}
                      />
                    </button>
                  );
                })}
              </div>
            </nav>

            <form
              onSubmit={(event) => void onSubmit(event)}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto bg-slate-50 p-6 dark:bg-navy-950"
              >
                <div className="flex flex-col gap-6">
                  <SetupSection
                    registerRef={registerRef}
                    presetType={presetType}
                    disabled={formDisabled}
                  />
                  <BrandScopeSection registerRef={registerRef} disabled={formDisabled} />
                  <PricingSection registerRef={registerRef} disabled={formDisabled} />
                  <PlanTermsSection registerRef={registerRef} disabled={formDisabled} />
                  <AdjustmentSection registerRef={registerRef} disabled={formDisabled} />
                  {/* Spacer so the last section can scroll above the spy threshold and stay highlighted in the sidebar. */}
                  <div aria-hidden className="h-[60vh] shrink-0" />
                </div>
              </div>

              {/* Footer */}
              <div className="relative z-10 flex shrink-0 items-center justify-end gap-3 border-t border-slate-200 bg-white px-6 py-3.5 shadow-[0_-1px_3px_0_rgba(0,0,0,0.04)] dark:border-navy-700 dark:bg-navy-900">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isSubmitting}
                >
                  {t("cancel")}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  onClick={(event) => {
                    event.preventDefault();
                    void onSubmit();
                  }}
                  disabled={formDisabled || !isValid}
                  loading={isSubmitting || saveMutation.isPending}
                  data-testid="warranty-modal-submit"
                >
                  {isEditMode ? t("warrantySaveChanges") : t("warrantyCreate")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </FormProvider>,
    document.body,
  );
}
