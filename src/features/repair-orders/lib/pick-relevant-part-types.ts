import type { PartLookupMasterItem } from "./fetch-part-lookup-master";

export interface PickedPartLookupType {
  partTerminologyID: string;
  reason: string;
  confidence: number;
}

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .split(/\W+/)
    .filter((token) => token.length > 1);
}

export async function pickRelevantPartTypes(input: {
  concernCategory: string;
  concernNotes: string;
  vehicleHint?: string;
  rows: PartLookupMasterItem[];
  modelId?: string;
}): Promise<PickedPartLookupType[]> {
  if (input.rows.length === 0) return [];

  const concernTokens = new Set(tokenize(`${input.concernCategory} ${input.concernNotes}`));

  const scored = input.rows
    .map((row) => {
      const rowTokens = tokenize(`${row.name} ${row.nameSort ?? ""}`);
      const overlap = rowTokens.reduce((acc, token) => (concernTokens.has(token) ? acc + 1 : acc), 0);
      return { row, overlap };
    })
    .filter((entry) => entry.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap)
    .slice(0, 5);

  return scored.map(({ row, overlap }) => ({
    partTerminologyID: row.partTerminologyID,
    reason: "Matches keywords from the customer concern.",
    confidence: Math.min(0.95, 0.35 + overlap * 0.1),
  }));
}
