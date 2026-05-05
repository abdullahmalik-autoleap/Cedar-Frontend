import {
  MotorSpecificationDetailType,
  type MotorSpecificationDetailRaw,
} from "./motor-types";

export interface FormattedSpecificationField {
  label: string;
  lines: string[];
}

interface FluidSpecLike {
  name: string;
  specs: string;
}

const LEGACY_SPEC_VALUE_PATTERN =
  /\b\d+(?:\.\d+)?\s*(?:l|litre|litres|liter|liters|qt|qts|quart|quarts|pt|pts|pint|pints|gal|gals|gallon|gallons|oz|gm|g|kg|lb|lbs|cca|ah|v|volt|volts|amp|amps|a|ma|psi|bar|nm)\b|\b\d+(?:\.\d+)?\s*ft\/lb\b/i;

export interface FormattedSpecificationDetail {
  title: string;
  type: MotorSpecificationDetailType;
  category?: string;
  description?: string;
  subGroupName?: string;
  hero?: string;
  fluidAmount?: string;
  fields: FormattedSpecificationField[];
  notes: string[];
}

const DETAIL_META_KEYS = new Set([
  "applicationId",
  "displayName",
  "category",
  "description",
  "links",
  "subGroupName",
  "data",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRecordArray(value: unknown): value is Record<string, unknown>[] {
  return Array.isArray(value) && value.every(isRecord);
}

function isSpecificationDetail(value: unknown): value is MotorSpecificationDetailRaw {
  return isRecord(value) && (typeof value.displayName === "string" || isRecord(value.data));
}

function formatLabel(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function linesFromValue(value: unknown): string[] {
  if (value == null) return [];
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return [String(value)];
  }
  if (Array.isArray(value)) {
    return value.flatMap(linesFromValue);
  }
  if (isRecord(value)) {
    return Object.entries(value).flatMap(([key, inner]) => {
      const innerLines = linesFromValue(inner);
      if (innerLines.length === 0) return [];
      if (innerLines.length === 1) {
        return [`${formatLabel(key)}: ${innerLines[0]}`];
      }
      return innerLines.map((line, index) =>
        index === 0 ? `${formatLabel(key)}: ${line}` : line
      );
    });
  }
  return [];
}

function fluidAmountFromText(value: string): string | undefined {
  const match = value.match(LEGACY_SPEC_VALUE_PATTERN);
  return match?.[0]?.trim();
}

function normalizeFluidName(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(
      /\b(fluid|fluids|spec|specs|specification|specifications|system|capacity|oil|type)\b/g,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();
}

export function findVehicleFluidSpecMatch(
  title: string,
  fluidSpecs: FluidSpecLike[]
): FluidSpecLike | undefined {
  const normalizedTitle = normalizeFluidName(title);
  if (!normalizedTitle) return undefined;

  return fluidSpecs.find((fluidSpec) => {
    const normalizedName = normalizeFluidName(fluidSpec.name);
    return (
      normalizedName === normalizedTitle ||
      normalizedName.includes(normalizedTitle) ||
      normalizedTitle.includes(normalizedName)
    );
  });
}

export function shouldUseLegacySpecFallback(
  specType: MotorSpecificationDetailType,
  title: string
): boolean {
  if (specType === MotorSpecificationDetailType.FLUIDS) {
    return true;
  }

  const rawTitle = title.trim().toLowerCase();
  if (!rawTitle) {
    return false;
  }

  return [
    "capacity",
    "cold cranking",
    "cca",
    "torque",
    "lug nut",
    "battery",
  ].some((keyword) => rawTitle.includes(keyword));
}

export function fluidAmountFromSpecsText(specs: string): string | undefined {
  const segments = specs
    .split(",")
    .map((segment) => segment.trim())
    .filter((segment) => LEGACY_SPEC_VALUE_PATTERN.test(segment));

  if (segments.length === 0) return undefined;

  return [...new Set(segments)].join(", ");
}

function extractFluidAmount(dataRecords: Record<string, unknown>[]): string | undefined {
  const priorityKeys = [
    "liters",
    "liter",
    "litres",
    "litre",
    "quarts",
    "quart",
    "pints",
    "pint",
    "gallons",
    "gallon",
    "ounces",
    "ounce",
    "oz",
    "capacity",
    "systemCapacity",
    "fillCapacity",
    "refillCapacity",
    "quantity",
    "amount",
  ];

  for (const row of dataRecords) {
    for (const key of priorityKeys) {
      const amount = fluidAmountFromText(linesFromValue(row[key]).join(" "));
      if (amount) return amount;
    }

    for (const value of Object.values(row)) {
      const amount = fluidAmountFromText(linesFromValue(value).join(" "));
      if (amount) return amount;
    }
  }

  return undefined;
}

export function motorSpecificationTypeFromLink(
  link: string | undefined
): MotorSpecificationDetailType {
  return link?.includes("/Of/Specifications/")
    ? MotorSpecificationDetailType.SPECIFICATIONS
    : MotorSpecificationDetailType.FLUIDS;
}

export function extractSpecificationDetail(response: unknown): MotorSpecificationDetailRaw | null {
  if (isSpecificationDetail(response)) return response;
  if (Array.isArray(response)) return response.find(isSpecificationDetail) ?? null;
  if (!isRecord(response)) return null;

  const inner = response.response;
  if (isSpecificationDetail(inner)) return inner;
  if (Array.isArray(inner)) return inner.find(isSpecificationDetail) ?? null;

  return null;
}

export function formatSpecificationDetail(
  detail: MotorSpecificationDetailRaw,
  type: MotorSpecificationDetailType
): FormattedSpecificationDetail {
  const dataRecords = isRecord(detail.data)
    ? [detail.data]
    : isRecordArray(detail.data)
      ? detail.data
      : [];
  const firstData = dataRecords[0] ?? {};
  const notes = dataRecords.flatMap((row) => linesFromValue(row.notes));
  const fluidAmount =
    type === MotorSpecificationDetailType.FLUIDS
      ? extractFluidAmount(dataRecords)
      : undefined;
  const heroCandidates = [
    ...dataRecords.flatMap((row) =>
      typeof row.description === "string" && row.description.trim()
        ? [row.description]
        : []
    ),
    typeof detail.description === "string" ? detail.description : undefined,
  ].filter((value): value is string => Boolean(value?.trim()));
  const hero = heroCandidates[0];

  const fieldSource =
    dataRecords.length > 0
      ? Object.entries(
          dataRecords.reduce<Record<string, unknown[]>>((acc, row) => {
            for (const [key, value] of Object.entries(row)) {
              if (key === "description" || key === "notes") continue;
              acc[key] ??= [];
              acc[key].push(value);
            }
            return acc;
          }, {})
        )
      : Object.entries(detail).filter(([key]) => !DETAIL_META_KEYS.has(key));

  const fields = fieldSource
    .map(([key, value]) => ({
      label: formatLabel(key),
      lines: linesFromValue(value),
    }))
    .filter((field) => field.lines.length > 0);

  return {
    title:
      typeof detail.displayName === "string" && detail.displayName.trim()
        ? detail.displayName
        : "Specification",
    type,
    category:
      typeof detail.category === "string" && detail.category.trim()
        ? detail.category
        : undefined,
    description:
      typeof firstData.description === "string" && firstData.description.trim()
        ? firstData.description
        : typeof detail.description === "string" && detail.description.trim()
          ? detail.description
        : undefined,
    subGroupName:
      typeof detail.subGroupName === "string" && detail.subGroupName.trim()
        ? detail.subGroupName
        : undefined,
    hero: fluidAmount ?? hero,
    fluidAmount,
    fields,
    notes,
  };
}

export function specificationGroundingText(detail: FormattedSpecificationDetail): string {
  const sections = [
    detail.description,
    detail.hero,
    ...detail.fields.map((field) => `${field.label}: ${field.lines.join("; ")}`),
    detail.notes.length > 0 ? `Notes: ${detail.notes.join("; ")}` : undefined,
  ].filter((value): value is string => Boolean(value?.trim()));

  return sections.join("\n").slice(0, 12_000);
}
