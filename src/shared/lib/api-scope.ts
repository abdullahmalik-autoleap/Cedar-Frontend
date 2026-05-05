export interface RequestScope {
  companyId?: string;
  shopId?: string;
}

export function buildApiScope(
  companyId: string | null,
  shopId: string | null
): RequestScope {
  return {
    companyId: companyId ?? undefined,
    shopId: shopId ?? undefined,
  };
}
