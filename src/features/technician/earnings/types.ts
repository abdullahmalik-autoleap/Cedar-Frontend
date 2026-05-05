// ── Commissions ────────────────────────────────────────────────

export interface CommissionRecord {
  totalRecordsByDate: unknown[];
  recordsByDate: unknown[];
  totalSumAllDates: unknown[];
}

export interface CommissionResponse {
  commissionResponse: CommissionRecord[];
}
