"use client"; // Client: full form with controlled inputs and mutation

// This file intentionally exceeds 200 lines — the form has many interdependent
// fields (phone masking, city search, address, contacts) that cannot be split
// without introducing excessive prop-drilling or context overhead.

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { X, Plus, Trash2 } from "lucide-react";

import type { UseFormRegister, UseFormWatch, UseFormSetValue, FieldErrors } from "react-hook-form";

import { Button } from "@/shared/components/ui/button";
import type { CatalogSupplierRow, CityResult } from "@/features/catalog/lib/catalog-api-types";

import { SupplierCityInput } from "./supplier-city-input";
import { SupplierReferenceInput } from "./supplier-reference-input";

// ── Formatters ────────────────────────────────────────

/** Format raw digits to (XXX) XXX-XXXX. Returns partial formats while typing. */
function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 10);
  if (digits.length === 0) return "";
  if (digits.length <= 3) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

/** Strip formatted phone back to raw digits only (stored in form state). */
function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

// ── Validators ────────────────────────────────────────

/**
 * Requires http(s):// AND a hostname that contains at least one dot.
 * Rejects bare hosts like "https://test" (no TLD) which pass the URL spec
 * but are not real internet addresses.
 */
function isValidSupplierUrl(v: string): boolean {
  if (v === "") return true;
  try {
    const url = new URL(v);
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      url.hostname.includes(".")
    );
  } catch {
    return false;
  }
}

/**
 * US ZIP (5 digits, or ZIP+4 with dash) OR Canadian postal code (A1A 1A1 / A1A1A1).
 * Rejects random digit strings like "9876366".
 */
const ZIP_US = /^\d{5}(-\d{4})?$/;
const ZIP_CA = /^[A-Za-z]\d[A-Za-z][ ]?\d[A-Za-z]\d$/;

function isValidZip(v: string): boolean {
  if (v === "") return true;
  const s = v.trim();
  return ZIP_US.test(s) || ZIP_CA.test(s);
}

// ── Schema ───────────────────────────────────────────

const phoneSchema = z.object({
  contactType: z.enum(["mobile", "landline"]),
  label: z.string(),
  /** Stored as raw digits — max 10. Empty is OK (optional). */
  value: z
    .string()
    .refine((v) => v === "" || /^\d{10}$/.test(v), { message: "Phone must be 10 digits" }),
  isActive: z.boolean(),
  isPrimary: z.boolean(),
});

const emailSchema = z.object({
  contactType: z.literal("email"),
  label: z.string(),
  value: z
    .string()
    .refine(
      (v) => v === "" || z.string().email().safeParse(v).success,
      { message: "Enter a valid email address" }
    ),
  isActive: z.boolean(),
  isPrimary: z.boolean(),
});

const addressSchema = z.object({
  addLine1: z.string(),
  addLine2: z.string(),
  zip: z
    .string()
    .max(10, "Zip/postal code is too long")
    .refine(isValidZip, {
      message: "Enter a valid zip code",
    }),
  city: z.string().nullable(),
  state: z.string().nullable(),
  stateCode: z.string(),
  country: z.string(),
});

// Payment terms available across the app (matches supplier-spending-panel.tsx)
const PAYMENT_TERMS = [
  "Net 7",
  "Net 15",
  "Net 30",
  "Net 45",
  "Net 60",
  "Net 90",
  "Due on receipt",
  "COD",
] as const;

const supplierSchema = z.object({
  type: z.enum(["internal", "online", "sublet"]),
  name: z.string().min(1, "Supplier name is required"),
  supplierName: z.string(),
  accountNumber: z.string(),
  supplierId: z.string(),
  paymentTermName: z.string(),
  url: z
    .string()
    .refine(isValidSupplierUrl, {
      message: "Enter a valid URL",
    }),
  notes: z.string(),
  isActive: z.boolean(),
  wareHouseAddress: addressSchema,
  billingAddress: addressSchema,
  phones: z.array(phoneSchema),
  emails: z.array(emailSchema),
});

type SupplierFormValues = z.infer<typeof supplierSchema>;

// ── Types ────────────────────────────────────────────

interface SupplierCreateSlideoverProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  defaultType?: "internal" | "online" | "sublet";
  /** When provided the modal opens in edit mode pre-filled from this row. */
  editRow?: CatalogSupplierRow | null;
}

// ── Helpers ───────────────────────────────────────────

function getDefaultAddress() {
  return { addLine1: "", addLine2: "", zip: "", city: "", state: "", stateCode: "", country: "" };
}

function getDefaultValues(type: "internal" | "online" | "sublet" = "internal"): SupplierFormValues {
  return {
    type,
    name: "",
    supplierName: "",
    accountNumber: "",
    supplierId: "",
    paymentTermName: "",
    url: "",
    notes: "",
    isActive: true,
    wareHouseAddress: getDefaultAddress(),
    billingAddress: getDefaultAddress(),
    phones: [{ contactType: "mobile", label: "", value: "", isActive: true, isPrimary: true }],
    emails: [{ contactType: "email", label: "", value: "", isActive: true, isPrimary: true }],
  };
}

function mapAddress(addr?: CatalogSupplierRow["wareHouseAddress"]) {
  return {
    addLine1: addr?.addLine1 ?? "",
    addLine2: addr?.addLine2 ?? "",
    zip: addr?.zip ?? "",
    city: addr?.city ?? "",
    state: addr?.state ?? "",
    stateCode: addr?.stateCode ?? "",
    country: addr?.country ?? "",
  };
}

function getValuesFromRow(row: CatalogSupplierRow): SupplierFormValues {
  const contacts = row.contacts?.contactInfo ?? [];
  const phoneContacts = contacts.filter(
    (c) => c.contactType === "mobile" || c.contactType === "landline"
  );
  const emailContacts = contacts.filter((c) => c.contactType === "email");

  const phones =
    phoneContacts.length > 0
      ? phoneContacts.map((c) => ({
          contactType: (c.contactType === "landline" ? "landline" : "mobile") as "mobile" | "landline",
          label: c.label ?? "",
          value: c.value ?? "",
          isActive: c.isActive ?? true,
          isPrimary: c.isPrimary ?? false,
        }))
      : [{ contactType: "mobile" as const, label: "", value: "", isActive: true, isPrimary: true }];

  const emails =
    emailContacts.length > 0
      ? emailContacts.map((c) => ({
          contactType: "email" as const,
          label: c.label ?? "",
          value: c.value ?? "",
          isActive: c.isActive ?? true,
          isPrimary: c.isPrimary ?? false,
        }))
      : [{ contactType: "email" as const, label: "", value: "", isActive: true, isPrimary: true }];

  return {
    type: row.type === "online" ? "online" : row.type === "sublet" ? "sublet" : "internal",
    name: row.name ?? "",
    supplierName: row.supplierName ?? "",
    accountNumber: row.accountNumber ?? "",
    supplierId: row.supplierId ?? "",
    paymentTermName: row.accPayableTerm?.name ?? "",
    url: row.url ?? "",
    notes: row.notes ?? "",
    isActive: row.isActive ?? true,
    wareHouseAddress: mapAddress(row.wareHouseAddress),
    billingAddress: mapAddress(row.billingAddress),
    phones,
    emails,
  };
}

function SectionHeader({ title }: { title: string }) {
  return (
    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {title}
    </h3>
  );
}

function FieldLabel({
  htmlFor,
  children,
  required,
}: {
  htmlFor?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
    >
      {children}
      {required && <span className="ml-0.5 text-red-500">*</span>}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
      {message}
    </p>
  );
}

// ── Component ────────────────────────────────────────

export const SupplierCreateSlideover = ({
  open,
  onClose,
  companyId,
  shopId,
  defaultType = "internal",
  editRow,
}: SupplierCreateSlideoverProps) => {
  const t = useTranslations("catalog");
  const nameId = useId();
  const isEditMode = !!editRow;

  // Internal supplier reference — kept outside RHF because it's a full object
  const [internalSupplierRef, setInternalSupplierRef] = useState<CatalogSupplierRow | null>(
    () => (editRow?.internalSupplierReference as CatalogSupplierRow | null | undefined) ?? null
  );

  const inputClass =
    "w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-teal-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-200";

  const inputErrorClass =
    "w-full rounded-md border border-red-500 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-red-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500 dark:bg-[#2D3B52] dark:text-slate-200";

  const form = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues: editRow ? getValuesFromRow(editRow) : getDefaultValues(defaultType),
    mode: "onChange",
  });

  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = form;

  const typeValue = watch("type");
  const isActiveValue = watch("isActive");

  const { fields: phoneFields, append: appendPhone, remove: removePhone } = useFieldArray({ control, name: "phones" });
  const { fields: emailFields, append: appendEmail, remove: removeEmail } = useFieldArray({ control, name: "emails" });

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape" && open) onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  function handleCitySelect(addressField: "wareHouseAddress" | "billingAddress", city: CityResult) {
    setValue(`${addressField}.city`, city.city, { shouldDirty: true, shouldValidate: true });
    setValue(`${addressField}.state`, city.state, { shouldDirty: true });
    setValue(`${addressField}.stateCode`, city.stateCode, { shouldDirty: true });
    setValue(`${addressField}.country`, city.country, { shouldDirty: true });
  }

  const mutation = { mutate: (() => {}) as (...args: unknown[]) => void, mutateAsync: (async () => ({})) as (...args: unknown[]) => Promise<unknown>, isPending: false, isError: false, error: null, reset: () => {} };

  const onSubmit = handleSubmit((values) => mutation.mutate(values));
  const loading = mutation.isPending;
  const disabled = loading;

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-3 dark:bg-black/70 md:p-6"
      role="presentation"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Panel */}
      <div
        role="dialog"
        aria-modal
        aria-labelledby="supplier-modal-title"
        className="flex w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-[#243044] dark:bg-[#111827]"
        style={{ maxHeight: "calc(100vh - 48px)" }}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-[#243044]">
          <h2 id="supplier-modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {isEditMode
              ? t("supplierEditTitle")
              : typeValue === "sublet"
                ? t("supplierCreateSubletTitle")
                : t("supplierCreateTitle")}
          </h2>
          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={isActiveValue}
                onClick={() => setValue("isActive", !isActiveValue, { shouldDirty: true })}
                disabled={disabled}
                className={[
                  "relative inline-flex h-5 w-9 flex-shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2",
                  isActiveValue ? "bg-teal-600" : "bg-slate-300 dark:bg-slate-600",
                  disabled ? "cursor-not-allowed opacity-50" : "",
                ].join(" ")}
              >
                <span className={["pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition-transform", isActiveValue ? "translate-x-4" : "translate-x-0"].join(" ")} />
              </button>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{t("supplierActiveLabel")}</span>
            </label>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("supplierClose")}
              className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1A2234] dark:hover:text-slate-200"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Type tabs — hidden for sublet (type is fixed) */}
        {typeValue !== "sublet" && (
          <div className="shrink-0 border-b border-slate-200 px-6 pt-4 dark:border-[#243044]">
            <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">{t("supplierTypeLabel")}</p>
            <div className="flex overflow-hidden rounded-full border border-slate-200 bg-slate-50 p-1 dark:border-[#243044] dark:bg-[#1A2234]">
              {(["internal", "online"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setValue("type", tab, { shouldDirty: true })}
                  className={[
                    "flex-1 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                    typeValue === tab
                      ? "bg-white text-teal-700 shadow-sm dark:bg-[#111827] dark:text-teal-400"
                      : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200",
                  ].join(" ")}
                >
                  {tab === "internal" ? t("supplierTypeInternal") : t("supplierTypeOnline")}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Scrollable body */}
        <form onSubmit={(e) => void onSubmit(e)} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">

            {/* ── Basic info ───────────────────────────── */}
            <div>
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <FieldLabel htmlFor={nameId} required>{t("supplierNameLabel")}</FieldLabel>
                  <input
                    id={nameId}
                    {...register("name")}
                    disabled={disabled}
                    placeholder={t("supplierNamePlaceholder")}
                    className={errors.name ? inputErrorClass : inputClass}
                    aria-invalid={!!errors.name}
                  />
                  <FieldError message={errors.name?.message} />
                </div>
                <div>
                  <FieldLabel>{t("supplierDisplayNameLabel")}</FieldLabel>
                  <input
                    {...register("supplierName")}
                    disabled={disabled}
                    placeholder={t("supplierDisplayNamePlaceholder")}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Internal supplier reference — sublet only */}
              {typeValue === "sublet" && (
                <div className="mt-4 grid grid-cols-3 gap-4">
                  <div className="col-span-2">
                    <FieldLabel>{t("supplierInternalReferenceLabel")}</FieldLabel>
                    <SupplierReferenceInput
                      companyId={companyId}
                      shopId={shopId}
                      value={internalSupplierRef}
                      onChange={setInternalSupplierRef}
                      disabled={disabled}
                      placeholder={t("supplierInternalReferencePlaceholder")}
                    />
                  </div>
                </div>
              )}

              <div className="mt-4 grid grid-cols-3 gap-4">
                <div>
                  <FieldLabel>{t("supplierPaymentTermLabel")}</FieldLabel>
                  <select
                    {...register("paymentTermName")}
                    disabled={disabled}
                    className={inputClass}
                    aria-label={t("supplierPaymentTermLabel")}
                  >
                    <option value="">{t("supplierPaymentTermPlaceholder")}</option>
                    {PAYMENT_TERMS.map((term) => (
                      <option key={term} value={term}>{term}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <FieldLabel>{t("supplierIdLabel")}</FieldLabel>
                  <input
                    {...register("supplierId")}
                    disabled={disabled}
                    placeholder={t("supplierIdPlaceholder")}
                    className={inputClass}
                  />
                </div>
                <div>
                  <FieldLabel>{t("supplierAccountNumberLabel")}</FieldLabel>
                  <input
                    {...register("accountNumber")}
                    disabled={disabled}
                    placeholder={t("supplierAccountNumberPlaceholder")}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* URL — validated */}
              <div className="mt-4">
                <FieldLabel>{t("supplierUrlLabel")}</FieldLabel>
                <input
                  {...register("url")}
                  disabled={disabled}
                  placeholder={t("supplierUrlPlaceholder")}
                  className={errors.url ? inputErrorClass : inputClass}
                  aria-invalid={!!errors.url}
                />
                <FieldError message={errors.url?.message} />
              </div>
            </div>

            {/* ── Points of contact ──────────────────── */}
            <div>
              <SectionHeader title={t("supplierContactsSection")} />

              {/* Phones — auto-masked to (XXX) XXX-XXXX */}
              {phoneFields.map((field, idx) => (
                <div key={field.id} className="mb-3 grid grid-cols-[140px_1fr_1fr_auto_auto] items-end gap-3">
                  <div>
                    {idx === 0 && <FieldLabel>{t("supplierContactType")}</FieldLabel>}
                    <Controller
                      control={control}
                      name={`phones.${idx}.contactType`}
                      render={({ field: f }) => (
                        <select {...f} disabled={disabled} className={inputClass} aria-label={t("supplierContactType")}>
                          <option value="mobile">{t("supplierPhoneMobile")}</option>
                          <option value="landline">{t("supplierPhoneLandline")}</option>
                        </select>
                      )}
                    />
                  </div>

                  {/* Masked phone input — display formatted, store raw digits */}
                  <div>
                    {idx === 0 && <FieldLabel>{t("supplierPhoneLabel")}</FieldLabel>}
                    <Controller
                      control={control}
                      name={`phones.${idx}.value`}
                      render={({ field: f }) => (
                        <input
                          type="tel"
                          inputMode="numeric"
                          value={formatPhone(f.value)}
                          disabled={disabled}
                          placeholder={t("supplierPhonePlaceholder")}
                          aria-invalid={!!errors.phones?.[idx]?.value}
                          className={errors.phones?.[idx]?.value ? inputErrorClass : inputClass}
                          onChange={(e) => {
                            f.onChange(digitsOnly(e.target.value));
                          }}
                          onBlur={f.onBlur}
                          maxLength={14} // (XXX) XXX-XXXX = 14 chars
                        />
                      )}
                    />
                    <FieldError message={errors.phones?.[idx]?.value?.message} />
                  </div>

                  <div>
                    {idx === 0 && <FieldLabel>{t("supplierContactLabelField")}</FieldLabel>}
                    <input
                      {...register(`phones.${idx}.label`)}
                      disabled={disabled}
                      placeholder={t("supplierContactLabelPlaceholder")}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-col items-center">
                    {idx === 0 && (
                      <span className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {t("supplierContactPrimary")}
                      </span>
                    )}
                    <Controller
                      control={control}
                      name={`phones.${idx}.isPrimary`}
                      render={({ field: f }) => (
                        <input
                          type="radio"
                          name="phonePrimary"
                          checked={f.value}
                          onChange={() => {
                            phoneFields.forEach((_, i) => setValue(`phones.${i}.isPrimary`, i === idx));
                          }}
                          className="h-4 w-4 accent-teal-600"
                          aria-label={t("supplierContactPrimary")}
                        />
                      )}
                    />
                  </div>

                  <div className="flex flex-col items-center">
                    {idx === 0 && <span className="mb-1 text-xs">&nbsp;</span>}
                    <button
                      type="button"
                      onClick={() => removePhone(idx)}
                      disabled={disabled || phoneFields.length === 1}
                      aria-label={t("supplierRemoveContact")}
                      className="rounded p-1 text-slate-400 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                disabled={disabled}
                onClick={() => appendPhone({ contactType: "mobile", label: "", value: "", isActive: true, isPrimary: false })}
                className="mb-4 flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline disabled:opacity-50 dark:text-teal-400"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                {t("supplierAddPhone")}
              </button>

              {/* Emails — validated */}
              {emailFields.map((field, idx) => (
                <div key={field.id} className="mb-3 grid grid-cols-[1fr_1fr_auto_auto] items-end gap-3">
                  <div>
                    {idx === 0 && <FieldLabel>{t("supplierEmailLabel")}</FieldLabel>}
                    <input
                      {...register(`emails.${idx}.value`)}
                      type="email"
                      disabled={disabled}
                      placeholder={t("supplierEmailPlaceholder")}
                      aria-invalid={!!errors.emails?.[idx]?.value}
                      className={errors.emails?.[idx]?.value ? inputErrorClass : inputClass}
                    />
                    <FieldError message={errors.emails?.[idx]?.value?.message} />
                  </div>
                  <div>
                    {idx === 0 && <FieldLabel>{t("supplierContactLabelField")}</FieldLabel>}
                    <input
                      {...register(`emails.${idx}.label`)}
                      disabled={disabled}
                      placeholder={t("supplierContactLabelPlaceholder")}
                      className={inputClass}
                    />
                  </div>
                  <div className="flex flex-col items-center">
                    {idx === 0 && (
                      <span className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {t("supplierContactPrimary")}
                      </span>
                    )}
                    <Controller
                      control={control}
                      name={`emails.${idx}.isPrimary`}
                      render={({ field: f }) => (
                        <input
                          type="radio"
                          name="emailPrimary"
                          checked={f.value}
                          onChange={() => {
                            emailFields.forEach((_, i) => setValue(`emails.${i}.isPrimary`, i === idx));
                          }}
                          className="h-4 w-4 accent-teal-600"
                          aria-label={t("supplierContactPrimary")}
                        />
                      )}
                    />
                  </div>
                  <div className="flex flex-col items-center">
                    {idx === 0 && <span className="mb-1 text-xs">&nbsp;</span>}
                    <button
                      type="button"
                      onClick={() => removeEmail(idx)}
                      disabled={disabled || emailFields.length === 1}
                      aria-label={t("supplierRemoveContact")}
                      className="rounded p-1 text-slate-400 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                disabled={disabled}
                onClick={() => appendEmail({ contactType: "email", label: "", value: "", isActive: true, isPrimary: false })}
                className="flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline disabled:opacity-50 dark:text-teal-400"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                {t("supplierAddEmail")}
              </button>
            </div>

            {/* ── Warehouse address ──────────────────── */}
            <AddressSection
              sectionTitle={t("supplierWarehouseSection")}
              addressLabel={t("supplierAddressLine1")}
              addressPlaceholder={t("supplierAddressPlaceholder")}
              zipLabel={t("supplierAddressZip")}
              zipPlaceholder={t("supplierZipPlaceholder")}
              cityPlaceholder={t("supplierCityPlaceholder")}
              prefix="wareHouseAddress"
              register={register}
              watch={watch}
              setValue={setValue}
              errors={errors}
              disabled={disabled}
              inputClass={inputClass}
              inputErrorClass={inputErrorClass}
              onCitySelect={(city) => handleCitySelect("wareHouseAddress", city)}
            />

            {/* ── Billing address ────────────────────── */}
            <AddressSection
              sectionTitle={t("supplierBillingSection")}
              addressLabel={t("supplierAddressLine1")}
              addressPlaceholder={t("supplierAddressPlaceholder")}
              zipLabel={t("supplierAddressZip")}
              zipPlaceholder={t("supplierZipPlaceholder")}
              cityPlaceholder={t("supplierCityPlaceholder")}
              prefix="billingAddress"
              register={register}
              watch={watch}
              setValue={setValue}
              errors={errors}
              disabled={disabled}
              inputClass={inputClass}
              inputErrorClass={inputErrorClass}
              onCitySelect={(city) => handleCitySelect("billingAddress", city)}
            />

            {/* ── Pinned notes ───────────────────────── */}
            <div>
              <FieldLabel>{t("supplierNotesLabel")}</FieldLabel>
              <textarea
                {...register("notes")}
                disabled={disabled}
                rows={3}
                placeholder={t("supplierNotesPlaceholder")}
                className={`${inputClass} resize-y`}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex shrink-0 items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-[#243044]">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              {t("supplierCancel")}
            </Button>
            <Button type="submit" variant="primary" disabled={loading}>
              {loading
                ? t("supplierSaving")
                : isEditMode
                  ? t("supplierUpdate")
                  : t("supplierSave")}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

// ── AddressSection sub-component ─────────────────────
// Extracted to keep the main component's JSX readable; lives in this file
// because it is tightly coupled to SupplierFormValues via the generic register/watch props.

interface AddressSectionProps {
  sectionTitle: string;
  addressLabel: string;
  addressPlaceholder: string;
  zipLabel: string;
  zipPlaceholder: string;
  cityPlaceholder: string;
  prefix: "wareHouseAddress" | "billingAddress";
  register: UseFormRegister<SupplierFormValues>;
  watch: UseFormWatch<SupplierFormValues>;
  setValue: UseFormSetValue<SupplierFormValues>;
  errors: FieldErrors<SupplierFormValues>;
  disabled: boolean;
  inputClass: string;
  inputErrorClass: string;
  onCitySelect: (city: CityResult) => void;
}

function AddressSection({
  sectionTitle,
  addressLabel,
  addressPlaceholder,
  zipLabel,
  zipPlaceholder,
  cityPlaceholder,
  prefix,
  register,
  watch,
  errors,
  disabled,
  inputClass,
  inputErrorClass,
  onCitySelect,
}: AddressSectionProps) {
  const addrErrors = errors[prefix];
  const cityValue = watch(`${prefix}.city`);

  return (
    <div>
      <SectionHeader title={sectionTitle} />
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-3">
          <FieldLabel>{addressLabel}</FieldLabel>
          <input
            {...register(`${prefix}.addLine1`)}
            disabled={disabled}
            placeholder={addressPlaceholder}
            className={inputClass}
          />
        </div>

        {/* Zip — US 5-digit or Canadian A1A 1A1 */}
        <div>
          <FieldLabel>{zipLabel}</FieldLabel>
          <input
            {...register(`${prefix}.zip`)}
            disabled={disabled}
            placeholder={zipPlaceholder}
            maxLength={10}
            aria-invalid={!!addrErrors?.zip}
            className={addrErrors?.zip ? inputErrorClass : inputClass}
          />
          <FieldError message={addrErrors?.zip?.message} />
        </div>

        {/* City — searchable via API */}
        <div className="col-span-2">
          <FieldLabel>{cityPlaceholder}</FieldLabel>
          <SupplierCityInput
            value={cityValue ?? ""}
            onChange={onCitySelect}
            disabled={disabled}
            placeholder={cityPlaceholder}
            hasError={!!addrErrors?.city}
          />
          <FieldError message={addrErrors?.city?.message} />
        </div>
      </div>
    </div>
  );
}
