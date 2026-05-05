export interface RequestScope {
  locationId: string;
  token: string;
  baseUrl?: string;
}

export async function autoleapRequest<T = unknown>(
  _path: string,
  _options?: {
    method?: string;
    body?: unknown;
    scope?: RequestScope;
    params?: Record<string, string | number | boolean | undefined>;
  }
): Promise<T> {
  throw new Error("autoleapRequest stub: not implemented");
}
