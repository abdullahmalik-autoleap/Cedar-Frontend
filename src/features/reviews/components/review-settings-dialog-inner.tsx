"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";

import type {
  ReviewConfigurationResponse,
  ReviewConfigurationUpdateBody,
} from "@/features/reviews/types";

import { useReviewTemplatesList, useUpdateReviewConfiguration } from "@/features/reviews/hooks/use-reviews";
import { reviewConfigurationToUpdateBody } from "@/features/reviews/lib/review-configuration-mappers";

// ── Types ────────────────────────────────────────────

interface ReviewSettingsDialogInnerProps {
  config: ReviewConfigurationResponse;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
}

// ── Helpers ─────────────────────────────────────────

function singlePrimaryReminder(
  reminders: ReviewConfigurationUpdateBody["reminders"],
  primaryIndex: number
): ReviewConfigurationUpdateBody["reminders"] {
  return reminders.map((r, i) => ({ ...r, primary: i === primaryIndex }));
}

function serializeReviewConfigForm(f: ReviewConfigurationUpdateBody): string {
  return JSON.stringify(f);
}

// ── Component ────────────────────────────────────────

export const ReviewSettingsDialogInner = ({
  config,
  onClose,
  companyId,
  shopId,
  locationLoading,
}: ReviewSettingsDialogInnerProps) => {
  const t = useTranslations("reviews");
  const { data: templatesList, isLoading: templatesLoading } = useReviewTemplatesList(
    companyId,
    shopId,
    locationLoading,
    true
  );
  const updateMutation = useUpdateReviewConfiguration(companyId, shopId);

  const [form, setForm] = useState<ReviewConfigurationUpdateBody>(() =>
    reviewConfigurationToUpdateBody(config)
  );
  const [committedSnapshot, setCommittedSnapshot] = useState(() =>
    serializeReviewConfigForm(reviewConfigurationToUpdateBody(config))
  );

  const isDirty = useMemo(
    () => serializeReviewConfigForm(form) !== committedSnapshot,
    [form, committedSnapshot]
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isDirty) return;
    try {
      await updateMutation.mutateAsync(form);
      setCommittedSnapshot(serializeReviewConfigForm(form));
      toast.success(t("settingsSaveSuccess"));
    } catch {
      // surfaced via updateMutation.isError
    }
  }

  const google = config.review?.googleReview;

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="space-y-4">
          <fieldset className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <legend className="px-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
              {t("settingsReviewBehavior")}
            </legend>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.review}
                onChange={(e) => setForm((f) => ({ ...f, review: e.target.checked }))}
              />
              {t("settingsFieldReview")}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.reviewReminder}
                onChange={(e) => setForm((f) => ({ ...f, reviewReminder: e.target.checked }))}
              />
              {t("settingsFieldReviewReminder")}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.autoleapRatingReview}
                onChange={(e) => setForm((f) => ({ ...f, autoleapRatingReview: e.target.checked }))}
              />
              {t("settingsFieldAutoleapRatingReview")}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.manualReviewRequest}
                onChange={(e) => setForm((f) => ({ ...f, manualReviewRequest: e.target.checked }))}
              />
              {t("settingsFieldManualReviewRequest")}
            </label>
            <div>
              <label htmlFor="min-rating" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t("settingsFieldMinRating")}
              </label>
              <input
                id="min-rating"
                type="number"
                min={1}
                max={5}
                value={form.minRating}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setForm((f) => ({
                    ...f,
                    minRating: Math.min(5, Math.max(1, Number.isFinite(n) ? n : 1)),
                  }));
                }}
                className="ml-2 w-16 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800"
              />
            </div>
          </fieldset>

          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("settingsGoogleLink")}</h3>
            <input
              type="text"
              value={form.GRL}
              onChange={(e) => setForm((f) => ({ ...f, GRL: e.target.value }))}
              className="mt-2 w-full rounded border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
              autoComplete="off"
            />
          </div>

          {(google?.appreciationNote != null && google.appreciationNote !== "") ||
          (google?.appreciationDialogNote != null && google.appreciationDialogNote !== "") ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900 dark:bg-amber-950/30">
              <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">{t("settingsDisplayOnlyNote")}</p>
              {google?.appreciationNote ? (
                <p className="mt-2 text-sm text-gray-800 dark:text-gray-200">
                  <span className="font-medium">{t("settingsAppreciationNote")}</span> {google.appreciationNote}
                </p>
              ) : null}
              {google?.appreciationDialogNote ? (
                <p className="mt-1 text-sm text-gray-800 dark:text-gray-200">
                  <span className="font-medium">{t("settingsAppreciationDialogNote")}</span>{" "}
                  {google.appreciationDialogNote}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("settingsReminders")}</h3>
            <ul className="mt-3 space-y-4">
              {form.reminders.map((r, i) => (
                <li key={i} className="rounded border border-gray-100 p-3 dark:border-gray-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-1 text-xs">
                      <input
                        type="radio"
                        name="reminder-primary"
                        checked={Boolean(r.primary)}
                        onChange={() =>
                          setForm((f) => ({
                            ...f,
                            reminders: singlePrimaryReminder(f.reminders, i),
                          }))
                        }
                      />
                      {t("settingsReminderPrimary")}
                    </label>
                    <label className="text-xs">
                      {t("settingsReminderDay")}
                      <input
                        type="number"
                        min={0}
                        value={r.day}
                        onChange={(e) => {
                          const day = Number(e.target.value);
                          setForm((f) => {
                            const next = [...f.reminders];
                            const row = next[i];
                            if (row) next[i] = { ...row, day: Number.isFinite(day) ? day : 0 };
                            return { ...f, reminders: next };
                          });
                        }}
                        className="ml-1 w-14 rounded border border-gray-300 px-1 dark:border-gray-600 dark:bg-gray-800"
                      />
                    </label>
                    <label className="text-xs">
                      {t("settingsReminderTime")}
                      <input
                        type="text"
                        value={r.time}
                        onChange={(e) => {
                          setForm((f) => {
                            const next = [...f.reminders];
                            const row = next[i];
                            if (row) next[i] = { ...row, time: e.target.value };
                            return { ...f, reminders: next };
                          });
                        }}
                        className="ml-1 w-24 rounded border border-gray-300 px-1 dark:border-gray-600 dark:bg-gray-800"
                      />
                    </label>
                  </div>
                  <label className="mt-2 block text-xs">
                    {t("settingsReminderMessage")}
                    <textarea
                      value={r.message}
                      onChange={(e) => {
                        setForm((f) => {
                          const next = [...f.reminders];
                          const row = next[i];
                          if (row) next[i] = { ...row, message: e.target.value };
                          return { ...f, reminders: next };
                        });
                      }}
                      rows={3}
                      className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800"
                    />
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("settingsTemplatesFromConfig")}</h3>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t("settingsTemplatesReadOnlyHint")}</p>
            <ul className="mt-2 space-y-2 text-sm">
              {config.template ? (
                <li>
                  <span className="font-medium">{config.template.type ?? "—"}</span>:{" "}
                  {config.template.name ?? config.template.subject ?? "—"}
                </li>
              ) : null}
              {config.reminderTemplate ? (
                <li>
                  <span className="font-medium">{config.reminderTemplate.type ?? "—"}</span>:{" "}
                  {config.reminderTemplate.name ?? config.reminderTemplate.subject ?? "—"}
                </li>
              ) : null}
              {config.googleReviewTemplate ? (
                <li>
                  <span className="font-medium">{config.googleReviewTemplate.type ?? "—"}</span>:{" "}
                  {config.googleReviewTemplate.name ?? config.googleReviewTemplate.subject ?? "—"}
                </li>
              ) : null}
            </ul>
          </div>

          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("settingsTemplatesCatalog")}</h3>
            {templatesLoading ? (
              <p className="mt-2 text-xs text-gray-500">{t("settingsTemplatesLoading")}</p>
            ) : templatesList?.length ? (
              <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-xs text-gray-700 dark:text-gray-300">
                {templatesList.map((tpl) => (
                  <li key={tpl._id}>
                    <span className="font-mono text-gray-600 dark:text-gray-400">{tpl.type ?? "—"}</span> —{" "}
                    {tpl.name ?? tpl.subject ?? tpl._id}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-gray-500">{t("settingsTemplatesEmpty")}</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-gray-200 bg-white px-6 py-3 dark:border-gray-700 dark:bg-gray-900">
        <p className="mr-auto min-h-[1.25rem] text-sm text-gray-600 dark:text-gray-400" role="status" aria-live="polite">
          {updateMutation.isError ? (
            <span className="text-red-700 dark:text-red-300">{t("settingsSaveError")}</span>
          ) : null}
        </p>
        <Button type="button" variant="white" size="sm" className="px-3" onClick={onClose}>
          {t("settingsClose")}
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={updateMutation.isPending}
          disabled={!isDirty}
        >
          {t("settingsSave")}
        </Button>
      </div>
    </form>
  );
};
