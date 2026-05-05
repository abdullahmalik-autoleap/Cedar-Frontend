"use client";

import { useCallback, useEffect, useMemo, useRef, startTransition, useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { format, parseISO } from "date-fns";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { Appointment, AppointmentRequest, AppointmentRequestUpdateBody } from "@/features/calendar/types";

import { useAppointmentRequests } from "@/features/calendar/hooks/use-appointment-requests";
import {
  useAppointmentCreateInit,
  useUpdateAppointmentMutation,
} from "@/features/calendar/hooks/use-create-appointment";
import { useCalendar } from "@/features/calendar/hooks/use-calendar";
import {
  isCalendarAppointmentDragData,
  isCalendarDayColumnDropData,
  isCalendarWeekDayDropData,
} from "@/features/calendar/lib/calendar-dnd-data";
import {
  appointmentPrimaryTechKey,
  buildAppointmentMovePayload,
  isAppointmentMovePayloadComplete,
} from "@/features/calendar/lib/appointment-move-payload";
import { formatDateRange } from "@/features/calendar/lib/calendar-utils";
import { useLocation } from "@/shared/providers/location-provider";
import { AppointmentRequestsPanel } from "./appointment-requests-panel";
import { CalendarHeader } from "./calendar-header";
import { CreateAppointmentSlideover } from "./create-appointment-slideover";
import { DayViewRedesign } from "./day-view-redesign";
import { DeclineAppointmentRequestDialog } from "./decline-appointment-request-dialog";
import { MonthViewRedesign } from "./month-view-redesign";
import { WeekViewRedesign } from "./week-view-redesign";

interface CreateAppointmentSlotOverrides {
  date: Date;
  startTime: string;
  endTime: string;
  techId?: string;
}

interface OptimisticAppointmentMove {
  start: string;
  end: string;
  startDateTime: string;
  endDateTime: string;
  techs: Appointment["techs"];
}

export function CalendarScreen() {
  const t = useTranslations("calendar");
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    shops,
    selectedShopId,
    selectedCompanyId,
    companyScopeUsesShopIdFallback,
    switching,
    markLocationSwitchComplete,
    loading: locationLoading,
  } = useLocation();

  const [searchQuery, setSearchQuery] = useState("");
  const [showRequestsPanel, setShowRequestsPanel] = useState(true);
  const [requestTab, setRequestTab] = useState<"pending" | "declined">("pending");
  const [createAppointmentOpen, setCreateAppointmentOpen] = useState(false);
  const [slotOverrides, setSlotOverrides] = useState<CreateAppointmentSlotOverrides | null>(null);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [acceptingRequest, setAcceptingRequest] = useState<AppointmentRequest | null>(null);
  const [decliningRequest, setDecliningRequest] = useState<AppointmentRequest | null>(null);
  const [dismissPreviewSignal, setDismissPreviewSignal] = useState(0);
  const [optimisticMoves, setOptimisticMoves] = useState<
    Record<string, OptimisticAppointmentMove>
  >({});

  const {
    currentDate,
    setCurrentDate,
    view,
    setView,
    calendarState,
    calendarStateError,
    retryCalendarState,
    calendarStatePending,
    appointments,
    appointmentsLoading,
    activeTechs,
    selectedTechs,
    handleNavigate,
    handleToday,
    handleTechToggle,
  } = useCalendar({
    shopsCount: shops.length,
    selectedShopId,
    selectedCompanyId,
    companyScopeUsesShopIdFallback,
    locationLoading,
    switching,
    markLocationSwitchComplete,
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const createInitQuery = useAppointmentCreateInit(
    selectedCompanyId,
    selectedShopId,
    locationLoading
  );
  const updateAppointmentMoveMutation = useUpdateAppointmentMutation(
    selectedCompanyId,
    selectedShopId
  );

  const {
    appointmentRequests,
    requestsLoading,
    requestsError,
    refetchRequests,
    handleRequestSearchChange,
    handleRestoreRequest,
    pendingCount,
  } = useAppointmentRequests({
    selectedCompanyId,
    selectedShopId,
    locationLoading,
    requestTab,
  });

  const calendarMainReady =
    !locationLoading &&
    !(calendarStateError && !calendarState) &&
    calendarState != null &&
    !calendarStatePending;

  const appointmentDragEnabled =
    calendarMainReady && !appointmentsLoading && Boolean(createInitQuery.data);

  const appointmentsForView = useMemo(() => {
    return appointments.map((appointment) => {
      const move = optimisticMoves[appointment._id];
      if (!move) return appointment;
      return {
        ...appointment,
        start: move.start,
        end: move.end,
        startDateTime: move.startDateTime,
        endDateTime: move.endDateTime,
        techs: move.techs,
      };
    });
  }, [appointments, optimisticMoves]);

  const resolveTechDisplayName = useCallback(
    (techId: string | null | undefined, appointment: Appointment): string => {
      if (!techId) return t("unassigned");
      const tech = activeTechs.find((row) => row._id === techId);
      if (tech) return `${tech.firstName} ${tech.lastName.charAt(0)}.`.trim();
      return appointment.techs?.find((row) => row.techId === techId)?.techName?.trim() || "Technician";
    },
    [activeTechs, t]
  );

  const clearOptimisticMove = useCallback((appointmentId: string) => {
    setOptimisticMoves((prev) => {
      if (!prev[appointmentId]) return prev;
      const next = { ...prev };
      delete next[appointmentId];
      return next;
    });
  }, []);

  const handleAppointmentDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;

      const activeData = active.data.current;
      const overData = over.data.current;
      if (!isCalendarAppointmentDragData(activeData)) return;

      const appointment = activeData.appointment;
      const init = createInitQuery.data;
      if (!init) {
        toast.error(t("appointmentMoveError"));
        return;
      }

      if (isCalendarDayColumnDropData(overData)) {
        if (view !== "day") return;
        if (appointmentPrimaryTechKey(appointment) === overData.techKey) return;

        const techId = overData.techKey === "unassigned" ? null : overData.techKey;
        const techDisplayName = resolveTechDisplayName(techId, appointment);

        const payload = buildAppointmentMovePayload(appointment, init, {
          targetDate: currentDate,
          techId,
          techDisplayName,
          contacts: null,
        });
        if (
          !payload ||
          !isAppointmentMovePayloadComplete(payload, Boolean(appointment.vehicle?.vehicleId))
        ) {
          toast.error(t("appointmentMoveError"));
          return;
        }

        const optimisticMove: OptimisticAppointmentMove = {
          start: payload.start,
          end: payload.end,
          startDateTime: payload.startDateTime,
          endDateTime: payload.endDateTime,
          techs: payload.techs.map((techRow) => ({
            techId: techRow.techId,
            techName: techRow.name,
          })),
        };
        setOptimisticMoves((prev) => ({ ...prev, [appointment._id]: optimisticMove }));

        updateAppointmentMoveMutation.mutate(
          { appointmentId: appointment._id, body: payload },
          {
            onSuccess: () => toast.success(t("appointmentMoved")),
            onError: () => {
              clearOptimisticMove(appointment._id);
              toast.error(t("appointmentMoveError"));
            },
          }
        );
        return;
      }

      if (isCalendarWeekDayDropData(overData)) {
        if (view !== "week") return;

        const targetDate = new Date(overData.dateMs);
        const sourceDay = format(parseISO(appointment.startDateTime), "yyyy-MM-dd");
        const targetDay = format(targetDate, "yyyy-MM-dd");
        if (sourceDay === targetDay) return;

        const techId = appointment.techs[0]?.techId ?? null;
        const techDisplayName = resolveTechDisplayName(techId, appointment);

        const payload = buildAppointmentMovePayload(appointment, init, {
          targetDate,
          techId,
          techDisplayName,
          contacts: null,
        });
        if (
          !payload ||
          !isAppointmentMovePayloadComplete(payload, Boolean(appointment.vehicle?.vehicleId))
        ) {
          toast.error(t("appointmentMoveError"));
          return;
        }

        const optimisticMove: OptimisticAppointmentMove = {
          start: payload.start,
          end: payload.end,
          startDateTime: payload.startDateTime,
          endDateTime: payload.endDateTime,
          techs: payload.techs.map((techRow) => ({
            techId: techRow.techId,
            techName: techRow.name,
          })),
        };
        setOptimisticMoves((prev) => ({ ...prev, [appointment._id]: optimisticMove }));

        updateAppointmentMoveMutation.mutate(
          { appointmentId: appointment._id, body: payload },
          {
            onSuccess: () => toast.success(t("appointmentMoved")),
            onError: () => {
              clearOptimisticMove(appointment._id);
              toast.error(t("appointmentMoveError"));
            },
          }
        );
      }
    },
    [
      createInitQuery.data,
      currentDate,
      clearOptimisticMove,
      resolveTechDisplayName,
      t,
      updateAppointmentMoveMutation,
      view,
    ]
  );

  useEffect(() => {
    if (searchParams.get("newAppointment") !== "1") return;
    if (!calendarMainReady) return;

    startTransition(() => {
      setSlotOverrides(null);
      setCreateAppointmentOpen(true);
    });
    const next = new URLSearchParams(searchParams.toString());
    next.delete("newAppointment");
    const qs = next.toString();
    router.replace(qs ? `/calendar?${qs}` : "/calendar", { scroll: false });
  }, [calendarMainReady, router, searchParams]);

  // Stores a pending appointment ID from ?appointmentId= until appointments are loaded.
  const pendingOpenAppointmentIdRef = useRef<string | null>(null);

  useEffect(() => {
    const appointmentId = searchParams.get("appointmentId");
    if (!appointmentId) return;
    if (!calendarMainReady) return;

    startTransition(() => {
      setView("day");
      setCurrentDate(new Date());
    });

    pendingOpenAppointmentIdRef.current = appointmentId;

    const next = new URLSearchParams(searchParams.toString());
    next.delete("appointmentId");
    const qs = next.toString();
    router.replace(qs ? `/calendar?${qs}` : "/calendar", { scroll: false });
  }, [calendarMainReady, router, searchParams, setView, setCurrentDate]);

  useEffect(() => {
    const id = pendingOpenAppointmentIdRef.current;
    if (!id || appointmentsLoading) return;

    const appointment = appointments.find((a) => a._id === id);
    if (!appointment) return;

    pendingOpenAppointmentIdRef.current = null;
    setSlotOverrides(null);
    setAcceptingRequest(null);
    setEditingAppointment(appointment);
    setCreateAppointmentOpen(true);
  }, [appointments, appointmentsLoading]);

  const handleEmptySlotClick = (
    date: Date,
    startTime: string,
    endTime: string,
    techId?: string
  ) => {
    setSlotOverrides({ date, startTime, endTime, techId });
    setCreateAppointmentOpen(true);
  };

  const handleCreateAppointmentClose = () => {
    if (editingAppointment) {
      setDismissPreviewSignal((value) => value + 1);
    }
    setCreateAppointmentOpen(false);
    setSlotOverrides(null);
    setEditingAppointment(null);
    setAcceptingRequest(null);
  };

  const handleEditAppointmentOpen = (appointment: Appointment) => {
    setSlotOverrides(null);
    setAcceptingRequest(null);
    setEditingAppointment(appointment);
    setCreateAppointmentOpen(true);
  };

  const findRequestById = (id: string): AppointmentRequest | null => {
    for (const group of appointmentRequests) {
      const match = group.records.find((entry) => entry._id === id);
      if (match) return match;
    }
    return null;
  };

  const handleAcceptRequest = (id: string) => {
    const request = findRequestById(id);
    if (!request) return;
    setDecliningRequest(null);
    setEditingAppointment(null);
    setSlotOverrides(null);
    setAcceptingRequest(request);
    setCreateAppointmentOpen(true);
  };

  const handleDeclineRequest = (id: string) => {
    const request = findRequestById(id);
    if (!request) return;
    setDecliningRequest(request);
  };

  const handleDeclineConfirm = async (params: {
    declineReason: string;
    cancellationText: string;
    isEmail: boolean;
    isSms: boolean;
  }) => {
    if (!decliningRequest) return;
    const body: AppointmentRequestUpdateBody = {
      ...decliningRequest,
      status: "declined",
      declineReason: params.declineReason,
      cancellationText: params.cancellationText,
    };

    try {
      // Mock: no-op — API layer removed
      await refetchRequests();
      setDecliningRequest(null);
    } catch {
      toast.error(t("declineSaveError"));
    }
  };

  if (locationLoading) {
    return (
      <div className="flex h-[calc(100vh-3rem)] items-center justify-center md:h-screen">
        <div className="text-sm text-gray-500 dark:text-gray-400">{t("title")}...</div>
      </div>
    );
  }

  if (calendarStateError && !calendarState) {
    return (
      <div className="flex h-[calc(100vh-3rem)] flex-col items-center justify-center gap-4 px-4 md:h-screen">
        <p className="max-w-md text-center text-sm text-gray-600 dark:text-gray-400">
          {t("calendarLoadError")}
        </p>
        <button
          type="button"
          onClick={retryCalendarState}
          className="rounded-lg border border-teal-700 bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 dark:border-teal-500 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          {t("calendarRetry")}
        </button>
      </div>
    );
  }

  if (!calendarState || calendarStatePending) {
    return (
      <div className="flex h-[calc(100vh-3rem)] items-center justify-center md:h-screen">
        <div className="text-sm text-gray-500 dark:text-gray-400">{t("title")}...</div>
      </div>
    );
  }

  return (
    <div
      className="flex h-[calc(100vh-3rem)] overflow-hidden md:h-screen"
      data-testid="calendar-screen"
    >
      {showRequestsPanel && (
        <AppointmentRequestsPanel
          requests={appointmentRequests}
          requestTab={requestTab}
          loading={requestsLoading}
          error={requestsError}
          onTabChange={setRequestTab}
          onClose={() => setShowRequestsPanel(false)}
          onAccept={handleAcceptRequest}
          onDecline={handleDeclineRequest}
          onRestore={handleRestoreRequest}
          onRetry={refetchRequests}
          onSearchChange={handleRequestSearchChange}
        />
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        <CalendarHeader
          currentDate={currentDate}
          view={view}
          dateRangeLabel={formatDateRange(currentDate, view)}
          techs={calendarState.techs}
          selectedTechs={selectedTechs}
          searchQuery={searchQuery}
          showRequestsPanel={showRequestsPanel}
          pendingRequestCount={pendingCount}
          onViewChange={setView}
          onNavigate={handleNavigate}
          onToday={handleToday}
          onTechToggle={handleTechToggle}
          onSearchChange={setSearchQuery}
          onToggleRequests={() => setShowRequestsPanel((v) => !v)}
          onCreateAppointment={() => {
            setSlotOverrides(null);
            setEditingAppointment(null);
            setAcceptingRequest(null);
            setCreateAppointmentOpen(true);
          }}
        />

        <DndContext sensors={sensors} onDragEnd={handleAppointmentDragEnd}>
          <div className="flex-1 overflow-auto">
            {view === "week" && (
              <WeekViewRedesign
                currentDate={currentDate}
                appointments={appointmentsForView}
                techs={activeTechs}
                calendarSettings={calendarState.company.appsettings.caledarsettings}
                loading={appointmentsLoading}
                onDayClick={(date) => {
                  setCurrentDate(date);
                  setView("day");
                }}
                onEmptySlotClick={(date, startTime, endTime) =>
                  handleEmptySlotClick(date, startTime, endTime)
                }
                onAppointmentDoubleClick={handleEditAppointmentOpen}
                companyId={selectedCompanyId}
                shopId={selectedShopId}
                dismissPreviewSignal={dismissPreviewSignal}
                appointmentDragEnabled={appointmentDragEnabled}
              />
            )}
            {view === "day" && (
              <DayViewRedesign
                currentDate={currentDate}
                appointments={appointmentsForView}
                techs={activeTechs}
                calendarSettings={calendarState.company.appsettings.caledarsettings}
                loading={appointmentsLoading}
                onEmptySlotClick={(date, startTime, endTime, techId) =>
                  handleEmptySlotClick(date, startTime, endTime, techId)
                }
                onAppointmentDoubleClick={handleEditAppointmentOpen}
                companyId={selectedCompanyId}
                shopId={selectedShopId}
                dismissPreviewSignal={dismissPreviewSignal}
                appointmentDragEnabled={appointmentDragEnabled}
              />
            )}
            {view === "month" && (
              <MonthViewRedesign
                currentDate={currentDate}
                appointments={appointmentsForView}
                techs={activeTechs}
                calendarSettings={calendarState.company.appsettings.caledarsettings}
                loading={appointmentsLoading}
                onDateClick={(date) => {
                  setCurrentDate(date);
                  setView("day");
                }}
                onAppointmentDoubleClick={handleEditAppointmentOpen}
                companyId={selectedCompanyId}
                shopId={selectedShopId}
                dismissPreviewSignal={dismissPreviewSignal}
              />
            )}
          </div>
        </DndContext>
      </div>

      {createAppointmentOpen ? (
        <CreateAppointmentSlideover
          key={
            editingAppointment?._id ??
            acceptingRequest?._id ??
            format(slotOverrides?.date ?? currentDate, "yyyy-MM-dd")
          }
          onClose={handleCreateAppointmentClose}
          anchorDate={slotOverrides?.date ?? currentDate}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          locationLoading={locationLoading}
          defaultStartTime={slotOverrides?.startTime}
          defaultEndTime={slotOverrides?.endTime}
          defaultTechId={slotOverrides?.techId}
          initialAppointment={editingAppointment}
          initialAppointmentRequest={acceptingRequest}
        />
      ) : null}
      {decliningRequest ? (
        <DeclineAppointmentRequestDialog
          request={decliningRequest}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          onClose={() => setDecliningRequest(null)}
          onConfirm={handleDeclineConfirm}
        />
      ) : null}
    </div>
  );
}
