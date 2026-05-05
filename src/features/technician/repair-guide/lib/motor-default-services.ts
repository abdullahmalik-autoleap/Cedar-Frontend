import type {
  MotorDefaultServiceSystemRaw,
  MotorDefaultServicesResponse,
  MotorGuideFilters,
} from "./motor-types";

import { scoreMatch } from "./repair-guide-transformers";

export type { MotorGuideFilters };

function toId(value: number | string | undefined): string | undefined {
  if (value === null || value === undefined) return undefined;
  const id = String(value).trim();
  return id.length > 0 ? id : undefined;
}

function normalizeServiceTitle(serviceTitle: string): string {
  return serviceTitle.replace(/\bservice\b/gi, "").trim();
}

export function resolveMotorGuideFilters(
  response: MotorDefaultServicesResponse | undefined,
  serviceTitle: string
): MotorGuideFilters | undefined {
  if (!response?.Systems?.length) return undefined;

  const normalizedTitle = normalizeServiceTitle(serviceTitle);
  if (normalizedTitle.length === 0) return undefined;

  let best:
    | {
        score: number;
        filters: MotorGuideFilters;
      }
    | undefined;

  for (const system of response.Systems as MotorDefaultServiceSystemRaw[]) {
    const systemId = toId(system.SystemID) ?? "1";
    for (const group of system.Groups ?? []) {
      for (const subGroup of group.SubGroups ?? []) {
        for (const taxonomy of subGroup.TaxonomyInfo ?? []) {
          const EN = toId(taxonomy.TaxonomyID);
          const SM = toId(subGroup.SubGroupID);
          if (!EN || !SM) continue;

          const score = scoreMatch(taxonomy.LiteralName ?? "", normalizedTitle);
          if (score <= 0) continue;

          const groupId = toId(group.GroupID);
          if (!best || score > best.score) {
            best = {
              score,
              filters: {
                EN,
                CO: systemId,
                SM,
                ...(groupId ? { GroupID: groupId } : {}),
              },
            };
          }
        }
      }
    }
  }

  return best?.filters;
}
