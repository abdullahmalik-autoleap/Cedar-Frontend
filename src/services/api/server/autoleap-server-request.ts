export interface ServerAutoleapScope {
  locationId: string;
  companyId: string;
}

export async function serverAutoleapRequest<T = unknown>(
  _path: string,
  _options?: {
    method?: string;
    body?: unknown;
    scope?: ServerAutoleapScope;
    params?: Record<string, string | number | boolean | undefined>;
  }
): Promise<T> {
  throw new Error("serverAutoleapRequest stub: not implemented");
}
