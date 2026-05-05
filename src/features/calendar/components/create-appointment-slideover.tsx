"use client"; // Client: portal, form, queries

import type { MouseEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { format, parseISO } from "date-fns";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";

import {
  CreateCustomerSlideover,
  type CreateCustomerFormValues,
} from "@/features/customers";
import {
  CreateVehicleSlideover,
  type VehicleCreatePrefill,
} from "@/features/vehicles";
import type {
  Appointment,
  AppointmentCreatePayload,
  AppointmentRequest,
  AppointmentRequestUpdateBody,
  Customer,
  CreateCustomerResponse,
  CreateVehicleResponse,
  CustomerVehicleDetail,
} from "@/features/calendar/types";
import {
  useAppointmentCreateInit,
  useCreateAppointmentMutation,
  useUpdateAppointmentMutation,
} from "@/features/calendar/hooks/use-create-appointment";
import {
  getAppointmentCreateDefaultValues,
  mapAppointmentRequestToCustomerPrefill,
  mapAppointmentRequestToFormDefaults,
} from "@/features/calendar/lib/appointment-create-form-defaults";
import { mapAppointmentRequestToVehiclePrefill } from "@/features/calendar/lib/appointment-request-vehicle-prefill";
import {
  buildAppointmentConcernsPayload,
} from "@/features/calendar/lib/appointment-concerns-payload";
import {
  appointmentCreateFormSchema,
  type AppointmentCreateFormValues,
} from "@/features/calendar/lib/create-appointment-schema";
import { mapToAppointmentCreatePayload } from "@/features/calendar/lib/map-appointment-create-payload";

import { AppointmentCreateColorManager } from "./appointment-create-color-manager";
import { CreateAppointmentPanelFields } from "./create-appointment-panel-fields";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((element) => {
    if (element.hasAttribute("disabled")) return false;
    if (element.getAttribute("aria-hidden") === "true") return false;
    return true;
  });
}

interface CreateAppointmentSlideoverProps {
  onClose: () => void;
  anchorDate: Date;
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  defaultStartTime?: string;
  defaultEndTime?: string;
  defaultTechId?: string;
  initialAppointment?: Appointment | null;
  initialAppointmentRequest?: AppointmentRequest | null;
}

export function CreateAppointmentSlideover({
  onClose,
  anchorDate,
  companyId,
  shopId,
  locationLoading,
  defaultStartTime,
  defaultEndTime,
  defaultTechId,
  initialAppointment,
  initialAppointmentRequest,
}: CreateAppointmentSlideoverProps) {
  const t = useTranslations("calendar.createAppointment");
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusedElementRef = useRef<HTMLElement | null>(null);

  const [customerSearch, setCustomerSearch] = useState(() =>
    initialAppointmentRequest
      ? `${initialAppointmentRequest.customer.firstName} ${initialAppointmentRequest.customer.lastName}`.trim()
      : ""
  );
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(() =>
    mapAppointmentCustomerToCustomer(initialAppointment)
  );
  const [createCustomerOpen, setCreateCustomerOpen] = useState(false);
  const [createCustomerPrefill, setCreateCustomerPrefill] = useState<
    Partial<CreateCustomerFormValues> | undefined
  >(undefined);
  const [createVehicleOpen, setCreateVehicleOpen] = useState(false);
  const [createVehiclePrefill, setCreateVehiclePrefill] = useState<
    VehicleCreatePrefill | undefined
  >(undefined);
  const [vehicleOverride, setVehicleOverride] = useState<CustomerVehicleDetail | null>(null);

  const debouncedSearch = useDebouncedValue(customerSearch, 320);
  const searchReady = debouncedSearch.trim().length >= 2;

  const form = useForm<AppointmentCreateFormValues>({
    resolver: zodResolver(appointmentCreateFormSchema),
    defaultValues: getAppointmentCreateDefaultValues(undefined, anchorDate, {
      startTime: defaultStartTime,
      endTime: defaultEndTime,
      techId: defaultTechId,
    }),
  });

  const { data: init, isLoading: initLoading, error: initError } = useAppointmentCreateInit(
    companyId,
    shopId,
    locationLoading
  );

  const createMutation = useCreateAppointmentMutation(companyId, shopId);
  const updateMutation = useUpdateAppointmentMutation(companyId, shopId);

  const customersQuery = {
    data: { records: [] as Customer[] },
    isFetching: false,
    isError: false,
  };

  const customerId = useWatch({ control: form.control, name: "customerId" });
  const vehicleId = useWatch({ control: form.control, name: "vehicleId" });
  const title = useWatch({ control: form.control, name: "title" });
  const date = useWatch({ control: form.control, name: "date" });
  const startTime = useWatch({ control: form.control, name: "startTime" });
  const endTime = useWatch({ control: form.control, name: "endTime" });
  const techId = useWatch({ control: form.control, name: "techId" });
  const selectedColor = useWatch({ control: form.control, name: "color" });
  const isEditMode = initialAppointment != null;
  const concernsQuery = {
    data: [] as Array<{ notes?: string; index?: number }>,
    isLoading: false,
  };

  const vehiclesQuery = {
    data: { vehicles: [] as CustomerVehicleDetail[] },
    isFetching: false,
    isError: false,
  };

  const contactsQuery = {
    data: null as unknown,
    isFetching: false,
  };

  const vehicles = useMemo(
    () => vehiclesQuery.data?.vehicles ?? [],
    [vehiclesQuery.data?.vehicles]
  );
  const sortedConcerns = useMemo(
    () =>
      [...(concernsQuery.data ?? [])].sort(
        (a, b) => (a.index ?? 0) - (b.index ?? 0)
      ),
    [concernsQuery.data]
  );

  const selectedVehicle = useMemo(() => {
    if (!vehicleId) return null;
    if (vehicleOverride && vehicleOverride._id === vehicleId) {
      return vehicleOverride;
    }
    return vehicles.find((v) => v._id === vehicleId) ?? null;
  }, [vehicleId, vehicleOverride, vehicles]);
  const selectedTechLabel = useMemo(() => {
    const tech = init?.technicians.find((entry) => entry._id === techId);
    return [tech?.firstName, tech?.lastName].filter(Boolean).join(" ").trim();
  }, [init, techId]);

  const customerAligned =
    selectedCustomer != null &&
    customerId !== "" &&
    selectedCustomer._id === customerId;
  const selectedCustomerId = selectedCustomer?._id ?? "";

  useEffect(() => {
    if (!init) return;
    const appointmentDefaults = mapAppointmentToFormValues(initialAppointment, sortedConcerns);
    const requestDefaults = initialAppointmentRequest
      ? mapAppointmentRequestToFormDefaults(initialAppointmentRequest)
      : null;
    const baseDefaults = getAppointmentCreateDefaultValues(init, anchorDate, {
      startTime: defaultStartTime,
      endTime: defaultEndTime,
      techId: defaultTechId,
    });

    if (appointmentDefaults) {
      form.reset({ ...baseDefaults, ...appointmentDefaults });
      return;
    }
    if (requestDefaults) {
      form.reset({ ...baseDefaults, ...requestDefaults });
      return;
    }
    form.reset(baseDefaults);
  }, [
    init,
    anchorDate,
    defaultStartTime,
    defaultEndTime,
    defaultTechId,
    form,
    initialAppointment,
    initialAppointmentRequest,
    sortedConcerns,
  ]);

  useEffect(() => {
    if (vehicles.length !== 1) return;
    const only = vehicles[0];
    if (only && only._id && !form.getValues("vehicleId")) {
      form.setValue("vehicleId", only._id, {
        shouldValidate: form.formState.submitCount > 0,
      });
    }
  }, [vehicles, form, form.formState.submitCount]);

  useEffect(() => {
    const activeElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    previousFocusedElementRef.current = activeElement;

    const firstField = panelRef.current?.querySelector<HTMLInputElement>("#appt-customer-search");
    firstField?.focus();

    return () => {
      if (previousFocusedElementRef.current?.isConnected) {
        previousFocusedElementRef.current.focus();
      }
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (createCustomerOpen || createVehicleOpen) return;
        onClose();
        return;
      }

      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = getFocusableElements(panel);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      const activeElement =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;

      if (!activeElement || !panel.contains(activeElement)) {
        first.focus();
        e.preventDefault();
        return;
      }

      if (e.shiftKey && activeElement === first) {
        last.focus();
        e.preventDefault();
        return;
      }

      if (!e.shiftKey && activeElement === last) {
        first.focus();
        e.preventDefault();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [createCustomerOpen, createVehicleOpen, onClose]);

  const handleOverlayPointer = useCallback(
    (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    },
    [onClose]
  );

  const handlePickCustomer = useCallback(
    (c: Customer) => {
      setSelectedCustomer(c);
      setVehicleOverride(null);
      const shouldValidate = form.formState.submitCount > 0;
      form.setValue("customerId", c._id, { shouldValidate });
      form.setValue("title", "", { shouldValidate: false });
      form.setValue("vehicleId", "", { shouldValidate });
      setCustomerSearch("");
    },
    [form]
  );

  const handleClearCustomer = useCallback(() => {
    const shouldValidate = form.formState.submitCount > 0;
    setSelectedCustomer(null);
    setVehicleOverride(null);
    setCustomerSearch("");
    form.setValue("customerId", "", { shouldValidate, shouldDirty: true });
    form.setValue("vehicleId", "", { shouldValidate, shouldDirty: true });
  }, [form]);

  const handleOpenCreateCustomer = useCallback(
    (query: string) => {
      const requestPrefill = initialAppointmentRequest
        ? mapAppointmentRequestToCustomerPrefill(initialAppointmentRequest)
        : {};
      const nameParts = query.trim().split(/\s+/).filter(Boolean);
      const firstNameFromQuery = nameParts[0] ?? "";
      const lastNameFromQuery = nameParts.slice(1).join(" ");

      setCreateCustomerPrefill({
        ...requestPrefill,
        firstName: requestPrefill.firstName || firstNameFromQuery,
        lastName: requestPrefill.lastName || lastNameFromQuery,
      });
      setCreateCustomerOpen(true);
    },
    [initialAppointmentRequest]
  );

  const handleCustomerCreated = useCallback(
    (createdCustomer: CreateCustomerResponse) => {
      const appointmentCustomer: Customer = {
        _id: createdCustomer._id,
        firstName: createdCustomer.firstName,
        fullName:
          createdCustomer.fullName ||
          [createdCustomer.firstName, createdCustomer.lastName]
            .filter(Boolean)
            .join(" ")
            .trim(),
        isActive: createdCustomer.isActive ?? true,
        phone: createdCustomer.phone,
        email: createdCustomer.email,
        isFleetCustomer: createdCustomer.isFleetCustomer,
        companyName: createdCustomer.companyName,
        preferredLanguage: createdCustomer.preferredLanguage,
      };
      handlePickCustomer(appointmentCustomer);
      setCreateCustomerOpen(false);
      setCreateCustomerPrefill(undefined);
    },
    [handlePickCustomer]
  );

  const requestVehicleHint = useMemo(
    () => initialAppointmentRequest?.vehicle?.name?.trim() ?? "",
    [initialAppointmentRequest]
  );

  const handleOpenCreateVehicle = useCallback(() => {
    const prefill = initialAppointmentRequest
      ? mapAppointmentRequestToVehiclePrefill(initialAppointmentRequest)
      : undefined;
    setCreateVehiclePrefill(prefill);
    setCreateVehicleOpen(true);
  }, [initialAppointmentRequest]);

  const handleVehicleCreated = useCallback(
    async (createdVehicle: CreateVehicleResponse) => {
      const shouldValidate = form.formState.submitCount > 0;
      const nextVehicle = mapCreatedVehicleToCustomerVehicle(createdVehicle);
      setVehicleOverride(nextVehicle);
      form.setValue("vehicleId", createdVehicle._id, { shouldValidate, shouldDirty: true });
      setCreateVehicleOpen(false);
      setCreateVehiclePrefill(undefined);

    },
    [form]
  );

  const onSubmit = form.handleSubmit((values) => {
    if (!init || !selectedCustomer || !selectedVehicle || !customerAligned) return;
    if (selectedCustomer._id !== values.customerId) return;
    const tech = init.technicians.find((techRow) => techRow._id === values.techId);
    const techDisplayName =
      [tech?.firstName, tech?.lastName].filter(Boolean).join(" ").trim() || "Technician";
    const payload = mapToAppointmentCreatePayload(values, {
      customer: selectedCustomer,
      vehicle: selectedVehicle,
      init,
      techDisplayName,
      contacts: contactsQuery.data ?? null,
      appointmentRequest: initialAppointmentRequest
        ? {
            code: initialAppointmentRequest.code,
            appointmentRequestId: initialAppointmentRequest._id,
          }
        : undefined,
    });
    if (!isCreatePayloadComplete(payload)) {
      if (payload.title.trim().length === 0) {
        form.setError("title", { type: "manual", message: "titleRequired" });
      }
      if (payload.customer.customerId.trim().length === 0) {
        form.setError("customerId", { type: "manual", message: "customerRequired" });
      }
      if (payload.vehicle.vehicleId.trim().length === 0 || payload.vehicle.name.trim().length === 0) {
        form.setError("vehicleId", { type: "manual", message: "vehicleRequired" });
      }
      if (!payload.techs[0]?.techId || payload.techs[0].techId.trim().length === 0) {
        form.setError("techId", { type: "manual", message: "techRequired" });
      }
      toast.error(t("saveError"));
      return;
    }

    if (isEditMode && initialAppointment) {
      updateMutation.mutate(
        { appointmentId: initialAppointment._id, body: payload },
        {
          onSuccess: async () => {
            const currentConcernNotes = values.concerns
              .map((row) => row.notes.trim())
              .filter((note) => note.length > 0);

            // Mock: concerns save is a no-op

            onClose();
          },
        }
      );
      return;
    }

    createMutation.mutate(payload, {
      onSuccess: async (createdAppointment) => {
        const pendingTasks: Array<Promise<unknown>> = [];
        const concernRows = buildAppointmentConcernsPayload(
          values.concerns,
          createdAppointment._id
        );

        // Mock: concerns + request update are no-ops

        try {
          await Promise.all(pendingTasks);
        } catch {
          toast.error(t("saveError"));
          return;
        }
        onClose();
      },
    });
  });

  if (typeof document === "undefined") {
    return null;
  }

  const customers = customersQuery.data?.records ?? [];

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4 md:p-6"
      role="presentation"
      onMouseDown={handleOverlayPointer}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-appointment-title"
        className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-200 px-8 py-6 dark:border-gray-700">
          <div>
            <h2
              id="create-appointment-title"
              className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100"
            >
              {isEditMode ? t("editTitle") : t("title")}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-gray-500 dark:text-gray-400">
              {isEditMode ? t("editSubtitle") : t("subtitle")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-gray-500 transition-colors hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-800"
            aria-label={t("closeAria")}
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        {initLoading ? (
          <div className="px-8 py-12 text-sm text-gray-600 dark:text-gray-400">{t("initLoading")}</div>
        ) : initError ? (
          <div className="flex flex-1 flex-col gap-3 px-8 py-8">
            <p className="text-sm text-red-700 dark:text-red-300">{t("initError")}</p>
            <button
              type="button"
              onClick={onClose}
              className="self-start inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
            >
              {t("close")}
            </button>
          </div>
        ) : (
          <FormProvider {...form}>
            <form
              onSubmit={onSubmit}
              autoComplete="off"
              data-1p-ignore="true"
              data-lpignore="true"
              data-bwignore="true"
              data-form-type="other"
              className="flex flex-1 flex-col overflow-hidden"
            >
              <input type="hidden" {...form.register("color")} />
              <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px]">
                <CreateAppointmentPanelFields
                  init={init}
                  customerSearch={customerSearch}
                  onCustomerSearchChange={setCustomerSearch}
                  customers={customers}
                  customersFetching={customersQuery.isFetching}
                  customerSearchEnabled={searchReady}
                  onPickCustomer={handlePickCustomer}
                  onClearCustomer={handleClearCustomer}
                  selectedCustomer={customerAligned ? selectedCustomer : null}
                  vehicles={vehicles}
                  vehiclesFetching={vehiclesQuery.isFetching}
                  vehiclesError={vehiclesQuery.isError}
                  selectedVehicle={selectedVehicle}
                  onOpenCreateCustomer={handleOpenCreateCustomer}
                  onOpenCreateVehicle={handleOpenCreateVehicle}
                  requestVehicleHint={requestVehicleHint}
                />
                <aside className="hidden border-l border-gray-200 bg-slate-50/80 px-6 py-6 lg:flex lg:flex-col dark:border-gray-700 dark:bg-gray-950/70">
                  <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-700">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-400">
                      {t("title")}
                    </p>
                    <p className="mt-3 text-xl font-semibold text-gray-900 dark:text-gray-100">
                      {title?.trim() || (customerAligned ? selectedCustomer?.fullName : "") || t("draftFallback")}
                    </p>
                    <div className="mt-5 space-y-3 text-sm">
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t("customerLabel")}</p>
                        <p className="mt-1 text-gray-900 dark:text-gray-100">
                          {(customerAligned ? selectedCustomer?.fullName : "") || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t("vehicleLabel")}</p>
                        <p className="mt-1 text-gray-900 dark:text-gray-100">
                          {selectedVehicle?.vehicleName ?? selectedVehicle?.name ?? "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t("colorLabel")}</p>
                        <div className="mt-1">
                          <AppointmentCreateColorManager
                            init={init}
                            selectedColor={selectedColor ?? ""}
                            onSelectColor={(hex) =>
                              form.setValue("color", hex, {
                                shouldValidate: form.formState.submitCount > 0,
                                shouldDirty: true,
                              })
                            }
                          />
                        </div>
                        {form.formState.submitCount > 0 && form.formState.errors.color ? (
                          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                            {t("colorRequired")}
                          </p>
                        ) : null}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t("dateLabel")}</p>
                        <p className="mt-1 text-gray-900 dark:text-gray-100">
                          {date || "—"} {startTime ? `• ${startTime}${endTime ? ` - ${endTime}` : ""}` : ""}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t("techLabel")}</p>
                        <p className="mt-1 text-gray-900 dark:text-gray-100">{selectedTechLabel || "—"}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm ring-1 ring-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:ring-gray-700">
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {t("advancedToggle")}
                    </p>
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{t("advancedHint")}</p>
                    <div className="mt-4 space-y-3">
                      <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                        <input
                          type="checkbox"
                          {...form.register("isConfirmationOn")}
                          className="rounded border-gray-300 text-teal-700 focus:ring-teal-600"
                        />
                        {t("confirmationsOn")}
                      </label>
                      <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                        <input
                          type="checkbox"
                          {...form.register("isReminderOn")}
                          className="rounded border-gray-300 text-teal-700 focus:ring-teal-600"
                        />
                        {t("remindersOn")}
                      </label>
                      <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                        <input
                          type="checkbox"
                          {...form.register("isEmail")}
                          className="rounded border-gray-300 text-teal-700 focus:ring-teal-600"
                        />
                        {t("channelEmail")}
                      </label>
                      <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                        <input
                          type="checkbox"
                          {...form.register("isSMS")}
                          className="rounded border-gray-300 text-teal-700 focus:ring-teal-600"
                        />
                        {t("channelSms")}
                      </label>
                      <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                        <input
                          type="checkbox"
                          {...form.register("manualConfirm")}
                          className="rounded border-gray-300 text-teal-700 focus:ring-teal-600"
                        />
                        {t("manualConfirm")}
                      </label>
                    </div>
                  </div>
                </aside>
              </div>
              {createMutation.isError || updateMutation.isError ? (
                <div className="px-8 pb-2 text-sm text-red-700 dark:text-red-300">{t("saveError")}</div>
              ) : null}
              <div className="mt-auto flex shrink-0 items-center justify-end gap-2 border-t border-gray-200 bg-slate-50 px-8 py-4 dark:border-gray-700 dark:bg-gray-950">
                <Button type="button" variant="white" onClick={onClose}>
                  {t("cancel")}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={createMutation.isPending || updateMutation.isPending}
                  disabled={initLoading}
                >
                  {isEditMode ? t("submitEdit") : t("submit")}
                </Button>
              </div>
            </form>
          </FormProvider>
        )}
      </div>
      {createCustomerOpen ? (
        <CreateCustomerSlideover
          onClose={() => {
            setCreateCustomerOpen(false);
            setCreateCustomerPrefill(undefined);
          }}
          companyId={companyId}
          shopId={shopId}
          locationLoading={locationLoading}
          prefill={createCustomerPrefill}
          onCreated={handleCustomerCreated}
        />
      ) : null}
      {createVehicleOpen && selectedCustomer ? (
        <CreateVehicleSlideover
          onClose={() => {
            setCreateVehicleOpen(false);
            setCreateVehiclePrefill(undefined);
          }}
          companyId={companyId}
          shopId={shopId}
          customerId={selectedCustomer._id}
          customerName={selectedCustomer.fullName}
          locationLoading={locationLoading}
          defaultRegistrationStateCode={null}
          defaultRegistrationState={null}
          prefill={createVehiclePrefill}
          initialPhase={resolveVehicleStartPhase(createVehiclePrefill)}
          onCreated={(vehicle) => {
            void handleVehicleCreated(vehicle);
          }}
        />
      ) : null}
    </div>,
    document.body
  );
}

function resolveVehicleStartPhase(
  prefill: VehicleCreatePrefill | undefined
): "search" | "details" {
  if (!prefill) return "search";
  if (prefill.vin) return "search";
  if (prefill.year || prefill.make || prefill.model) return "details";
  return "search";
}

function mapCreatedVehicleToCustomerVehicle(
  vehicle: CreateVehicleResponse
): CustomerVehicleDetail {
  const tags = Array.isArray(vehicle.tags)
    ? vehicle.tags.map((tag) => ({
        _id: tag._id,
        name: tag.name,
        color: tag.color,
      }))
    : undefined;

  return {
    _id: vehicle._id,
    vehicleName: vehicle.vehicleName,
    name: vehicle.name,
    year: vehicle.year,
    make: vehicle.make,
    model: vehicle.model,
    VIN: vehicle.VIN,
    engine: vehicle.engine,
    transmission: vehicle.transmission,
    driveType: vehicle.driveType,
    licensePlateNo: vehicle.licensePlateNo,
    registrationState: vehicle.registrationState,
    registrationStateCode: vehicle.registrationStateCode,
    color: vehicle.color,
    tags,
    notes: vehicle.notes,
    ODM: vehicle.ODM,
    isActive: vehicle.isActive,
    createdAt: typeof vehicle.createdAt === "string" ? vehicle.createdAt : undefined,
    updatedAt: typeof vehicle.updatedAt === "string" ? vehicle.updatedAt : undefined,
  };
}

function isCreatePayloadComplete(payload: AppointmentCreatePayload): boolean {
  return (
    payload.title.trim().length > 0 &&
    payload.customer.customerId.trim().length > 0 &&
    payload.vehicle.vehicleId.trim().length > 0 &&
    payload.vehicle.name.trim().length > 0 &&
    Boolean(payload.techs[0]?.techId?.trim())
  );
}

function mapAppointmentToFormValues(
  appointment: Appointment | null | undefined,
  concerns: Array<{ notes?: string }> | undefined
): Partial<AppointmentCreateFormValues> | null {
  if (!appointment) return null;
  const start = parseISO(appointment.startDateTime);
  const end = parseISO(appointment.endDateTime);
  const concernRows = (concerns ?? [])
    .map((concern) => concern.notes?.trim() ?? "")
    .filter((notes) => notes.length > 0)
    .map((notes) => ({ notes }));

  const base: Partial<AppointmentCreateFormValues> = {
    title: appointment.title,
    color: appointment.color,
    notes: appointment.notes ?? appointment.description ?? "",
    customerId: appointment.customer.customerId,
    vehicleId: appointment.vehicle?.vehicleId ?? "",
    techId: appointment.techs[0]?.techId ?? "",
    date: format(start, "yyyy-MM-dd"),
    startTime: format(start, "HH:mm"),
    endTime: format(end, "HH:mm"),
    concerns: concernRows.length > 0 ? concernRows : [{ notes: "" }],
  };

  if (typeof appointment.isConfirmationOn === "boolean") {
    base.isConfirmationOn = appointment.isConfirmationOn;
  }
  if (typeof appointment.isReminderOn === "boolean") {
    base.isReminderOn = appointment.isReminderOn;
  }
  if (typeof appointment.isSMS === "boolean") {
    base.isSMS = appointment.isSMS;
  }
  if (typeof appointment.isEmail === "boolean") {
    base.isEmail = appointment.isEmail;
  }
  if (typeof appointment.manualConfirm === "boolean") {
    base.manualConfirm = appointment.manualConfirm;
  }

  return base;
}

function mapAppointmentCustomerToCustomer(
  appointment: Appointment | null | undefined
): Customer | null {
  if (!appointment) return null;

  return {
    _id: appointment.customer.customerId,
    fullName: appointment.customer.fullName,
    isActive: true,
    email: appointment.customer.email,
    phone: appointment.customer.phone,
    companyName: appointment.customer.companyName,
    isFleetCustomer: appointment.customer.isFleetCustomer,
    preferredLanguage: "en",
    contactId: appointment.customer.customerId,
  };
}
