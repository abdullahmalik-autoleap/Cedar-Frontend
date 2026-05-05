export interface NapaRoPart {
  key: string;
  partNumber: string;
  lineAbbreviation: string | null;
  supplierPartId: string | null;
  title: string;
  quantity: number;
  unitPrice: number;
  listPrice: number;
  corePrice: number | null;
  currency: string;
  storeId: string | null;
  storeName: string | null;
  onlineOrderId: string;
  orderItemId: string;
  poNumber: string | null;
  orderStatus: string;
}

export interface NapaOnlineOrdersResponse {
  parts: NapaRoPart[];
}
