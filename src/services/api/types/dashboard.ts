export interface ProfitabilityMarginBlock {
  category: string;
  revenue: number;
  cost: number;
  margin: number;
  marginPercent: number;
  itemCount?: number;
}
