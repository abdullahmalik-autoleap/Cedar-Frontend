import { formatDistanceToNow } from "date-fns";

import type {
  CarfaxServiceCategory,
  DeferredServiceItem,
  MotorMaintenanceApplication,
  PriorRepairOrder,
  RoSummaryDataPoint,
  RoSummarySection,
} from "../../types";
import { RoSummaryDataSource, RoSummarySectionType, RoSummarySeverity } from "../../types";

// ── Text helpers ────────────────────────────────────────────────

function normalize(text: string | undefined | null): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function fuzzyMatchScore(a: string, b: string): number {
  const tokensA = new Set(normalize(a).split(" ").filter(Boolean));
  const tokensB = new Set(normalize(b).split(" ").filter(Boolean));
  if (tokensA.size === 0 || tokensB.size === 0) return 0;
  let shared = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) shared++;
  }
  return shared / Math.max(tokensA.size, tokensB.size);
}

const MATCH_THRESHOLD = 0.4;

/** Format a date as relative time ("~2 years ago"). Falls back to the raw string. */
function humanDate(dateStr: string | undefined | null): string {
  if (!dateStr) return "unknown date";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  try {
    return formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return dateStr;
  }
}

/** Build a human-readable interval string like "every 6 mo / 7,500 mi". */
function intervalLabel(months?: number, miles?: number): string {
  const parts: string[] = [];
  if (months) parts.push(`${months} mo`);
  if (miles) parts.push(`${miles.toLocaleString()} mi`);
  if (parts.length === 0) return "on schedule";
  return `every ${parts.join(" / ")}`;
}

// ── History entries ─────────────────────────────────────────────

interface HistoryEntry {
  title: string;
  date?: string;
  source: "carfax" | "autoleap";
  odometer?: string;
}

function buildHistoryEntries(
  carfaxCategories: CarfaxServiceCategory[],
  priorOrders: PriorRepairOrder[]
): HistoryEntry[] {
  const entries: HistoryEntry[] = [];

  for (const cat of carfaxCategories) {
    if (!cat.serviceName) continue;
    entries.push({
      title: cat.serviceName,
      date: cat.dateOfLastService,
      source: "carfax",
      odometer: cat.odometerOfLastService?.toString(),
    });
  }

  for (const order of priorOrders) {
    for (const svc of order.services ?? []) {
      const status = (svc.serviceStatus ?? "").toLowerCase();
      if (status.includes("defer") || status.includes("declin") || !svc.title) continue;
      entries.push({
        title: svc.title,
        date: svc.createdAt ?? order.createdAt,
        source: "autoleap",
      });
    }
  }

  return entries;
}

function isWithinMonths(dateStr: string | undefined, months: number): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return false;
  const cutoff = Date.now() - months * 30 * 24 * 60 * 60 * 1000;
  return d.getTime() >= cutoff;
}

function findBestMatch(
  itemName: string,
  history: HistoryEntry[]
): (HistoryEntry & { score: number }) | null {
  let best: (HistoryEntry & { score: number }) | null = null;
  for (const entry of history) {
    const score = fuzzyMatchScore(itemName, entry.title);
    if (score >= MATCH_THRESHOLD && (!best || score > best.score)) {
      best = { ...entry, score };
    }
  }
  return best;
}

// ── MOTOR maintenance analysis (with dedup + mileage) ───────────

interface DedupedApp {
  name: string;
  intervalMonths: number;
  intervalMiles: number;
}

function deduplicateApplications(applications: MotorMaintenanceApplication[]): DedupedApp[] {
  const map = new Map<string, DedupedApp>();
  for (const app of applications) {
    const name = app.Taxonomy?.LiteralName;
    if (!name) continue;
    const key = normalize(name);
    if (!key) continue;
    const firstItem = app.Items?.[0];
    const months = firstItem?.IntervalMonth ?? 0;
    const miles = firstItem?.IntervalMile ?? 0;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, { name, intervalMonths: months, intervalMiles: miles });
    } else {
      if (months > 0 && (existing.intervalMonths === 0 || months < existing.intervalMonths)) {
        existing.intervalMonths = months;
      }
      if (miles > 0 && (existing.intervalMiles === 0 || miles < existing.intervalMiles)) {
        existing.intervalMiles = miles;
      }
    }
  }
  return Array.from(map.values());
}

export function analyzeMaintenanceDue(
  applications: MotorMaintenanceApplication[],
  carfaxCategories: CarfaxServiceCategory[],
  priorOrders: PriorRepairOrder[],
  currentServiceTitles: string[]
): RoSummaryDataPoint[] {
  const history = buildHistoryEntries(carfaxCategories, priorOrders);
  const normalizedCurrent = currentServiceTitles.map(normalize);
  const deduped = deduplicateApplications(applications);
  const points: RoSummaryDataPoint[] = [];

  for (const app of deduped) {
    const isOnCurrentRO = normalizedCurrent.some(
      (ct) => fuzzyMatchScore(app.name, ct) >= MATCH_THRESHOLD
    );
    if (isOnCurrentRO) continue;

    const effectiveMonths = app.intervalMonths || 12;
    const intLabel = intervalLabel(app.intervalMonths, app.intervalMiles);
    const match = findBestMatch(app.name, history);

    if (match && isWithinMonths(match.date, effectiveMonths)) {
      const odo = match.odometer ? ` at ${match.odometer}` : "";
      const src = match.source === "carfax" ? "Carfax" : "AutoLeap";
      points.push({
        label: app.name,
        detail: `Done ${humanDate(match.date)}${odo} (${src}) — ${intLabel}`,
        source: RoSummaryDataSource.MOTOR,
        severity: RoSummarySeverity.INFO,
      });
    } else {
      const detail = match
        ? `Done ${humanDate(match.date)} — may be overdue (${intLabel})`
        : `No record found — ${intLabel}`;
      points.push({
        label: app.name,
        detail,
        source: RoSummaryDataSource.MOTOR,
        severity: match ? RoSummarySeverity.WARNING : RoSummarySeverity.ATTENTION,
      });
    }
  }

  return points.sort((a, b) => {
    const order = { attention: 0, warning: 1, info: 2 };
    return (order[a.severity ?? "info"] ?? 2) - (order[b.severity ?? "info"] ?? 2);
  });
}

// ── Upsell extraction ───────────────────────────────────────────

const MAX_UPSELL_ITEMS = 3;

/** Pick the top upsell opportunities: overdue with proof first, then no-record. */
export function extractUpsellOpportunities(
  maintenancePoints: RoSummaryDataPoint[]
): RoSummaryDataPoint[] {
  const warnings = maintenancePoints.filter((p) => p.severity === RoSummarySeverity.WARNING);
  const attentions = maintenancePoints.filter((p) => p.severity === RoSummarySeverity.ATTENTION);
  return [...warnings, ...attentions].slice(0, MAX_UPSELL_ITEMS);
}

// ── Deferred services (from dedicated API) ──────────────────────

export function buildDeferredPoints(
  deferredServices: DeferredServiceItem[],
  carfaxCategories: CarfaxServiceCategory[],
  priorOrders: PriorRepairOrder[]
): RoSummaryDataPoint[] {
  const history = buildHistoryEntries(carfaxCategories, priorOrders);

  return deferredServices
    .filter((svc) => {
      if (!svc.title) return false;
      const match = findBestMatch(svc.title, history);
      if (!match) return true;
      const deferDate = new Date(svc.serviceStatusUpdatedAt ?? svc.createdAt ?? "");
      const matchDate = new Date(match.date ?? "");
      return isNaN(matchDate.getTime()) || matchDate <= deferDate;
    })
    .map((svc): RoSummaryDataPoint => {
      const dateStr = svc.serviceStatusUpdatedAt ?? svc.createdAt;
      const total =
        typeof svc.serviceTotal === "number"
          ? svc.serviceTotal
          : (svc.serviceTotal?.total ?? svc.serviceTotal?.grandTotal ?? 0);
      const valuePart = total > 0 ? ` — $${total.toFixed(0)}` : "";
      return {
        label: svc.title ?? "Untitled service",
        detail: `Deferred ${humanDate(dateStr)}${valuePart}`,
        source: RoSummaryDataSource.AUTOLEAP,
        severity: RoSummarySeverity.WARNING,
      };
    });
}

// ── Recent history ──────────────────────────────────────────────

export function buildRecentHistoryPoints(
  priorOrders: PriorRepairOrder[],
  carfaxCategories: CarfaxServiceCategory[]
): RoSummaryDataPoint[] {
  const points: RoSummaryDataPoint[] = [];

  const recentOrders = priorOrders
    .filter((o) => o.createdAt && isWithinMonths(o.createdAt, 12))
    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
    .slice(0, 5);

  for (const order of recentOrders) {
    const titles = (order.services ?? [])
      .filter((s) => {
        const st = (s.serviceStatus ?? "").toLowerCase();
        return !st.includes("defer") && !st.includes("declin") && s.title;
      })
      .map((s) => s.title)
      .slice(0, 3);
    if (titles.length === 0) continue;
    points.push({
      label: `RO# ${order.code ?? "—"}`,
      detail: `${humanDate(order.createdAt)} — ${titles.join(", ")}`,
      source: RoSummaryDataSource.AUTOLEAP,
      severity: RoSummarySeverity.INFO,
    });
  }

  const recentCarfax = carfaxCategories
    .filter((c) => c.dateOfLastService)
    .sort(
      (a, b) =>
        new Date(b.dateOfLastService!).getTime() -
        new Date(a.dateOfLastService!).getTime()
    )
    .slice(0, 5);

  for (const cat of recentCarfax) {
    points.push({
      label: cat.serviceName,
      detail: `${humanDate(cat.dateOfLastService)}${cat.odometerOfLastService ? ` at ${cat.odometerOfLastService}` : ""}`,
      source: RoSummaryDataSource.CARFAX,
      severity: RoSummarySeverity.INFO,
    });
  }

  return points;
}

// ── LLM context builder ─────────────────────────────────────────

export function buildSummaryContext(opts: {
  vehicleDisplayName: string;
  vehicleYear?: number;
  currentMileage?: number;
  concerns: Array<{ notes: string; services?: Array<{ title: string }> }>;
  shopNotes?: string;
  currentServices: Array<{ title: string; status?: string }>;
  upsellPoints: RoSummaryDataPoint[];
  maintenanceDuePoints: RoSummaryDataPoint[];
  deferredPoints: RoSummaryDataPoint[];
  recentHistoryPoints: RoSummaryDataPoint[];
}): string {
  const lines: string[] = [];
  lines.push(`Vehicle: ${opts.vehicleDisplayName}`);
  if (opts.vehicleYear) lines.push(`Year: ${opts.vehicleYear}`);
  if (opts.currentMileage) lines.push(`Current mileage: ${opts.currentMileage}`);
  lines.push("");

  if (opts.concerns.length > 0) {
    lines.push("=== CUSTOMER CONCERNS ===");
    for (const c of opts.concerns) {
      lines.push(`- "${c.notes}"`);
      if (c.services?.length) {
        lines.push(`  Related services: ${c.services.map((s) => s.title).join(", ")}`);
      }
    }
    lines.push("");
  }

  if (opts.shopNotes) {
    lines.push("=== SHOP NOTES ===");
    lines.push(opts.shopNotes);
    lines.push("");
  }

  lines.push("=== CURRENT SERVICES ON THIS RO ===");
  for (const s of opts.currentServices) {
    lines.push(`- ${s.title} (${s.status ?? "new"})`);
  }
  lines.push("");

  if (opts.upsellPoints.length > 0) {
    lines.push("=== HEADS UP — ADDITIONAL WORK TO WATCH FOR ===");
    for (const p of opts.upsellPoints) {
      const tag = p.severity === "warning" ? "[OVERDUE]" : "[NO RECORD]";
      lines.push(`${tag} ${p.label}: ${p.detail}`);
    }
    lines.push("");
  }

  if (opts.deferredPoints.length > 0) {
    lines.push("=== PREVIOUSLY SKIPPED WORK ===");
    for (const p of opts.deferredPoints) {
      lines.push(`- ${p.label}: ${p.detail}`);
    }
    lines.push("");
  }

  if (opts.maintenanceDuePoints.length > 0) {
    lines.push(`=== FULL MAINTENANCE ANALYSIS (${opts.maintenanceDuePoints.length} items) ===`);
    for (const p of opts.maintenanceDuePoints.slice(0, 15)) {
      const tag = p.severity === "attention" ? "[NEEDS ATTENTION]" : p.severity === "warning" ? "[OVERDUE?]" : "[OK]";
      lines.push(`${tag} ${p.label}: ${p.detail}`);
    }
    if (opts.maintenanceDuePoints.length > 15) {
      lines.push(`... and ${opts.maintenanceDuePoints.length - 15} more items`);
    }
    lines.push("");
  }

  if (opts.recentHistoryPoints.length > 0) {
    lines.push("=== RECENT SERVICE HISTORY ===");
    for (const p of opts.recentHistoryPoints) {
      lines.push(`- [${p.source === "carfax" ? "Carfax" : "AutoLeap"}] ${p.label}: ${p.detail}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

// ── Code-driven sections (verbatim) ─────────────────────────────

export function buildCodeDrivenSections(
  concerns: Array<{ notes: string; services?: Array<{ title: string }> }>,
  shopNotes: string | undefined
): RoSummarySection[] {
  const sections: RoSummarySection[] = [];

  if (concerns.length > 0) {
    sections.push({
      type: RoSummarySectionType.CONCERNS,
      title: "Customer Concerns",
      narrative: "",
      dataPoints: concerns.map(
        (c): RoSummaryDataPoint => ({
          label: c.notes,
          detail: c.services?.length
            ? `Related: ${c.services.map((s) => s.title).join(", ")}`
            : "",
          source: RoSummaryDataSource.ORDER,
        })
      ),
    });
  }

  if (shopNotes?.trim()) {
    sections.push({
      type: RoSummarySectionType.SHOP_NOTES,
      title: "Shop Notes",
      narrative: "",
      dataPoints: [
        {
          label: shopNotes,
          detail: "",
          source: RoSummaryDataSource.ORDER,
        },
      ],
    });
  }

  return sections;
}
