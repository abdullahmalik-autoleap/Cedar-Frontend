"use client"; // Client: service work action buttons

import { useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { AppButton } from "@/shared/components/ui/app-button";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { getAutoleapUserErrorMessage } from "@/shared/lib/autoleap-user-error-message";

import { usePendingServiceStart } from "../../shell/hooks/use-pending-service-start";
import { useTechIdentity } from "../../shared/hooks/use-tech-identity";
import {
  MileageRequiredError,
  ServiceWorkAction,
  useServiceWorkMutation,
} from "../hooks/use-service-timer";
import { getEffectiveTechStatus } from "../lib/effective-tech-status";
import type { ServiceOwnership } from "../lib/service-ownership";
import type { MileageRequiredResponse, TechJobService } from "../../types";

// ── Types ────────────────────────────────────────────

interface ServiceTimerProps {
  service: TechJobService;
  estimateId: string;
  ownership?: ServiceOwnership;
  onBeforeComplete?: () => boolean;
  onActionSuccess?: (action: ServiceWorkAction) => void;
  onMileageRequired?: (data: MileageRequiredResponse, retryAction: () => void) => void;
}

// ── Component ────────────────────────────────────────

const START_LIKE_ACTIONS = new Set<ServiceWorkAction>([
  ServiceWorkAction.START,
  ServiceWorkAction.RESUME,
  ServiceWorkAction.RESTART,
]);

export const ServiceTimer = ({
  service,
  estimateId,
  ownership,
  onBeforeComplete,
  onActionSuccess,
  onMileageRequired,
}: ServiceTimerProps) => {
  const t = useTranslations("techJobDetail");
  const { techId } = useTechIdentity();
  const mutation = useServiceWorkMutation(estimateId);
  const pending = mutation.isPending;
  const { requestServiceStart } = usePendingServiceStart();
  const mutateActionRef = useRef<((action: ServiceWorkAction, opts?: { forceStart?: boolean }) => void) | null>(null);

  const effectiveStatus = getEffectiveTechStatus(service, techId);
  const isUnassigned = ownership === "unassigned";

  const mutateAction = useCallback(
    (action: ServiceWorkAction, opts?: { forceStart?: boolean }) => {
      if (action === ServiceWorkAction.COMPLETE && onBeforeComplete?.()) {
        return;
      }
      mutation.mutate(
        {
          action,
          title: service.title,
          workId: service._id,
          forceStart: opts?.forceStart,
        },
        {
          onSuccess: () => onActionSuccess?.(action),
          onError: (e) => {
            if (e instanceof MileageRequiredError) {
              onMileageRequired?.(e.data, () => mutateActionRef.current?.(action));
              return;
            }
            toast.error(getAutoleapUserErrorMessage(e, t("serviceWorkError")));
          },
        },
      );
    },
    [mutation, service.title, service._id, t, onBeforeComplete, onActionSuccess, onMileageRequired],
  );
  mutateActionRef.current = mutateAction;

  const handleAction = useCallback(
    (action: ServiceWorkAction) => {
      if (START_LIKE_ACTIONS.has(action)) {
        requestServiceStart(service.title, service._id, (opts) => mutateAction(action, opts));
      } else {
        mutateAction(action);
      }
    },
    [mutateAction, requestServiceStart, service.title, service._id],
  );

  if (isUnassigned) {
    return (
      <p className={cn(textStyle.caption, "text-slate-500")}>
        {t("notYetAssigned")}
      </p>
    );
  }

  if (effectiveStatus === "complete" || effectiveStatus === "completed") {
    return (
      <AppButton
        text={t("restartService")}
        buttonStyle="secondary"
        buttonType="outlined"
        expand
        onPress={pending ? undefined : () => handleAction(ServiceWorkAction.RESTART)}
      />
    );
  }

  if (effectiveStatus === "new") {
    return (
      <AppButton
        text={t("startTimer")}
        buttonStyle="secondary"
        buttonType="outlined"
        expand
        onPress={pending ? undefined : () => handleAction(ServiceWorkAction.START)}
      />
    );
  }

  if (effectiveStatus === "inprogress") {
    return (
      <div className="flex gap-2">
        <div className="flex-1">
          <AppButton
            text={t("pauseService")}
            buttonStyle="secondary"
            buttonType="ghost"
            expand
            onPress={pending ? undefined : () => handleAction(ServiceWorkAction.PAUSE)}
          />
        </div>
        <div className="flex-1">
          <AppButton
            text={t("markComplete")}
            buttonStyle="secondary"
            buttonType="outlined"
            expand
            onPress={pending ? undefined : () => handleAction(ServiceWorkAction.COMPLETE)}
          />
        </div>
      </div>
    );
  }

  if (effectiveStatus === "pause") {
    return (
      <AppButton
        text={t("resumeService")}
        buttonStyle="secondary"
        buttonType="outlined"
        expand
        onPress={pending ? undefined : () => handleAction(ServiceWorkAction.RESUME)}
      />
    );
  }

  return null;
};
