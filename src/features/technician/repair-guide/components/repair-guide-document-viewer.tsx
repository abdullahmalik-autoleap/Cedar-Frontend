"use client"; // Client: renders Motor HTML / images / PDF blobs in a flyout pane

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ZoomIn, ZoomOut, FileText, ImageIcon } from "lucide-react";

import type {
  MotorBulletinDetailRaw,
  MotorWiringDocumentRaw,
} from "../lib/motor-types";

import { procedureHtmlForDisplay } from "../lib/repair-guide-transformers";

// ── Types ────────────────────────────────────────────

export type RepairGuideViewerMode =
  | {
      kind: "procedure";
      title: string;
      html: string;
      /** Stable id for merging async supplemental media (MOTOR application id). */
      procedureApplicationId?: string;
      /** Repair illustrations from procedure detail `documents` (Motor), same payload shape as wiring. */
      diagrams?: MotorWiringDocumentRaw[];
      /** Component location photos from MOTOR DaaS (related search). */
      componentLocations?: MotorWiringDocumentRaw[];
      /** Parts vector illustrations (SVG) from MOTOR DaaS (related search). */
      partIllustrations?: MotorWiringDocumentRaw[];
    }
  | { kind: "wiring"; documents: MotorWiringDocumentRaw[]; initialIndex?: number }
  | { kind: "bulletin"; bulletin: MotorBulletinDetailRaw };

interface RepairGuideDocumentViewerProps {
  mode: RepairGuideViewerMode | null;
}

// ── Component ────────────────────────────────────────

export function RepairGuideDocumentViewer({ mode }: RepairGuideDocumentViewerProps) {
  const t = useTranslations("repairGuide");

  if (!mode) {
    return (
      <div className="flex min-h-[200px] flex-1 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/80 p-6 text-center text-sm text-slate-700">
        {t("viewerEmpty")}
      </div>
    );
  }

  if (mode.kind === "procedure") {
    return (
      <ProcedureFrame
        title={mode.title}
        html={mode.html}
        diagrams={mode.diagrams}
        componentLocations={mode.componentLocations}
        partIllustrations={mode.partIllustrations}
      />
    );
  }

  if (mode.kind === "wiring") {
    return <WiringStrip documents={mode.documents} initialIndex={mode.initialIndex ?? 0} />;
  }

  if (mode.kind === "bulletin") {
    return <BulletinEmbed bulletin={mode.bulletin} />;
  }

  return null;
}

// ── Procedure ────────────────────────────────────────

function ProcedureFrame({
  title,
  html,
  diagrams,
  componentLocations,
  partIllustrations,
}: {
  title: string;
  html: string;
  diagrams?: MotorWiringDocumentRaw[];
  componentLocations?: MotorWiringDocumentRaw[];
  partIllustrations?: MotorWiringDocumentRaw[];
}) {
  const t = useTranslations("repairGuide");
  const safe = procedureHtmlForDisplay(html);
  const srcDoc = useMemo(
    () =>
      `<!DOCTYPE html><html><head><meta charset="utf-8"><style>` +
      `body{font-family:ui-sans-serif,system-ui,sans-serif;font-size:14px;line-height:1.5;color:#111;margin:12px;}` +
      `table{border-collapse:collapse;width:100%;} td,th{border:1px solid #ccc;padding:4px 6px;}` +
      `img{max-width:100%;height:auto;}` +
      `</style></head><body>${safe}</body></html>`,
    [safe]
  );
  const hasHtml = safe.trim().length > 0;
  const hasDiagrams = diagrams != null && diagrams.length > 0;
  const hasLocations = componentLocations != null && componentLocations.length > 0;
  const hasIllustrations = partIllustrations != null && partIllustrations.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {hasHtml ? (
        <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-slate-200">
          <div className="shrink-0 border-b border-slate-100 px-3 py-2">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <FileText className="h-3.5 w-3.5 text-teal-700" />
              <span className="truncate">{title}</span>
            </p>
          </div>
          <iframe
            title={title}
            sandbox=""
            className="min-h-[280px] w-full flex-1 rounded-b-[20px] bg-white"
            srcDoc={srcDoc}
          />
        </div>
      ) : null}
      {hasDiagrams ? (
        <div className={hasHtml ? "flex min-h-[260px] shrink-0 flex-col" : "flex min-h-0 flex-1 flex-col"}>
          <WiringStrip documents={diagrams} initialIndex={0} heading={t("procedureEmbeddedDiagrams")} />
        </div>
      ) : null}
      {hasLocations ? (
        <div className="flex min-h-[220px] shrink-0 flex-col">
          <WiringStrip
            documents={componentLocations}
            initialIndex={0}
            heading={t("procedureComponentLocations")}
          />
        </div>
      ) : null}
      {hasIllustrations ? (
        <div className="flex min-h-[220px] shrink-0 flex-col">
          <WiringStrip
            documents={partIllustrations}
            initialIndex={0}
            heading={t("procedurePartsIllustrations")}
          />
        </div>
      ) : null}
      {!hasHtml && !hasDiagrams && !hasLocations && !hasIllustrations ? (
        <div className="flex min-h-[200px] flex-1 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/80 p-6 text-center text-sm text-slate-700">
          {t("viewerEmpty")}
        </div>
      ) : null}
    </div>
  );
}

// ── Wiring ───────────────────────────────────────────

function dataUrlFromMotor(raw: string | undefined, format?: string): string | null {
  if (!raw || raw.length === 0) return null;
  if (raw.startsWith("data:")) return raw;
  const trimmed = raw.trimStart();
  const asSvg =
    format === "image/svg+xml" ||
    format === "image/svg" ||
    trimmed.startsWith("<svg") ||
    trimmed.startsWith("<?xml");
  if (asSvg) {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(raw)}`;
  }
  const mime =
    format === "image/jpg" || format === "image/jpeg"
      ? "image/jpeg"
      : format === "application/pdf"
        ? "application/pdf"
        : "image/jpeg";
  return `data:${mime};base64,${raw}`;
}

function WiringStrip({
  documents,
  initialIndex,
  heading,
}: {
  documents: MotorWiringDocumentRaw[];
  initialIndex: number;
  /** Section title (e.g. localized "Component locations"); falls back to active caption. */
  heading?: string;
}) {
  const t = useTranslations("repairGuide");
  const [idx, setIdx] = useState(() =>
    Math.min(Math.max(0, initialIndex), Math.max(0, documents.length - 1))
  );
  const [zoom, setZoom] = useState(1);
  const doc = documents[idx];
  const format = typeof doc?.format === "string" ? doc.format : undefined;
  const src = dataUrlFromMotor(
    typeof doc?.document === "string" ? doc.document : undefined,
    format
  );
  const isPdf = format === "application/pdf";

  if (documents.length === 0) {
    return (
      <div className="flex min-h-[200px] flex-1 items-center justify-center text-sm text-slate-700">
        {t("wiringNone")}
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-slate-200">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-3 py-2">
        <p className="flex min-w-0 items-center gap-2 text-xs font-semibold text-slate-700">
          <ImageIcon className="h-3.5 w-3.5 shrink-0 text-teal-700" />
          <span className="truncate">
            {heading ?? doc?.caption ?? t("wiringDiagram")}
          </span>
        </p>
        {isPdf ? null : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
              className="rounded p-1 text-slate-700 hover:bg-slate-50"
              aria-label={t("zoomOutAria")}
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
              className="rounded p-1 text-slate-700 hover:bg-slate-50"
              aria-label={t("zoomInAria")}
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-auto bg-slate-50 p-3">
        {src ? (
          isPdf ? (
            <object
              data={src}
              type="application/pdf"
              className="mx-auto min-h-[360px] w-full max-w-full rounded bg-white"
              aria-label={
                typeof doc?.caption === "string" && doc.caption.length > 0
                  ? doc.caption
                  : t("wiringPdfAria")
              }
            >
              <a
                href={src}
                download="wiring-diagram.pdf"
                className="block p-4 text-center text-sm text-teal-700"
              >
                {t("wiringPdfDownload")}
              </a>
            </object>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- Motor returns base64 images
            <img
              src={src}
              alt={typeof doc?.caption === "string" ? doc.caption : ""}
              className="mx-auto h-auto max-w-full origin-top transition-transform"
              style={{ transform: `scale(${zoom})` }}
            />
          )
        ) : (
          <p className="text-center text-sm text-slate-700">{t("wiringLoadError")}</p>
        )}
      </div>
      {documents.length > 1 ? (
        <div className="flex shrink-0 justify-center gap-2 border-t border-slate-100 py-2">
          <button
            type="button"
            disabled={idx <= 0}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            className="text-xs font-medium text-teal-700 disabled:opacity-40"
          >
            {t("prevDiagram")}
          </button>
          <span className="text-xs text-slate-700">
            {idx + 1} / {documents.length}
          </span>
          <button
            type="button"
            disabled={idx >= documents.length - 1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setIdx((i) => Math.min(documents.length - 1, i + 1))}
            className="text-xs font-medium text-teal-700 disabled:opacity-40"
          >
            {t("nextDiagram")}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function BulletinEmbed({ bulletin }: { bulletin: MotorBulletinDetailRaw }) {
  const t = useTranslations("repairGuide");
  const src = useMemo(() => {
    const raw = typeof bulletin.document === "string" ? bulletin.document : "";
    return dataUrlFromMotor(raw, "application/pdf");
  }, [bulletin.document]);
  const name = typeof bulletin.name === "string" ? bulletin.name : "bulletin.pdf";

  if (!src) {
    return (
      <div className="flex min-h-[200px] flex-1 items-center justify-center text-sm text-slate-700">
        {t("bulletinLoadError")}
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-slate-200">
      <div className="shrink-0 border-b border-slate-100 px-3 py-2">
        <p className="truncate text-xs font-semibold text-slate-700">
          {typeof bulletin.name === "string" ? bulletin.name : t("technicalBulletin")}
        </p>
      </div>
      <object
        data={src}
        type="application/pdf"
        className="min-h-[400px] w-full flex-1 rounded-b-[20px] bg-slate-50"
        aria-label={t("bulletinPdfAria")}
      >
        <a
          href={src}
          download={name}
          className="block p-4 text-sm text-teal-700"
        >
          {t("bulletinDownload")}
        </a>
      </object>
    </div>
  );
}
