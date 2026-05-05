// ── Tech List (for re-assignment context) ──────────────────────

export interface TechListEmployee {
  _id: string;
  firstName: string;
  lastName: string;
  initials: string;
  role: string;
  clockedIn: boolean;
  isInActive: boolean;
  isWorkAsTechEnabled: boolean;
  rate: number;
  flatRate: number;
  registrationNumber: string;
}
