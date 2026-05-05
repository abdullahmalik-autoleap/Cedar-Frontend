"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type FilterFieldType = "string" | "string[]" | "boolean";

export interface UrlFilterFieldSchema {
  key: string;
  label: string;
  type: FilterFieldType;
  defaultValue: string | string[] | boolean;
  urlParam?: string;
  toPillValue?: (value: string | string[] | boolean) => string | null;
}

export interface UrlFilterPill {
  key: string;
  label: string;
  value: string;
}

interface UseUrlFiltersResult<TFilters> {
  filters: TFilters;
  setFilter: (key: string, value: unknown) => void;
  toggleArrayItem: (key: string, item: string) => void;
  removeFilter: (key: string) => void;
  clearAll: () => void;
  activeCount: number;
  activePills: UrlFilterPill[];
}

function paramForKey(schema: UrlFilterFieldSchema): string {
  return schema.urlParam ?? `f.${schema.key}`;
}

function defaultToString(value: string | string[] | boolean): string {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return value;
}

function isDefaultValue(
  value: string | string[] | boolean,
  defaultValue: string | string[] | boolean
): boolean {
  if (Array.isArray(value) && Array.isArray(defaultValue)) {
    if (value.length !== defaultValue.length) return false;
    return value.every((entry, idx) => entry === defaultValue[idx]);
  }

  return value === defaultValue;
}

export function useUrlFilters<TFilters extends object>(
  schemas: UrlFilterFieldSchema[]
): UseUrlFiltersResult<TFilters> {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchString = searchParams.toString();

  const byKey = useMemo(() => {
    const map = new Map<string, UrlFilterFieldSchema>();
    for (const schema of schemas) {
      map.set(schema.key, schema);
    }
    return map;
  }, [schemas]);

  const filters = useMemo(() => {
    const next: Record<string, unknown> = {};

    for (const schema of schemas) {
      const param = paramForKey(schema);

      if (schema.type === "string[]") {
        const values = searchParams.getAll(param);
        next[schema.key] = values.length > 0 ? values : schema.defaultValue;
        continue;
      }

      if (schema.type === "boolean") {
        const raw = searchParams.get(param);
        if (raw == null) {
          next[schema.key] = schema.defaultValue;
          continue;
        }
        next[schema.key] = raw === "true";
        continue;
      }

      const raw = searchParams.get(param);
      next[schema.key] = raw ?? schema.defaultValue;
    }

    return next as TFilters;
  }, [schemas, searchParams, searchString]);

  const writeParams = useCallback(
    (key: string, value: unknown) => {
      const schema = byKey.get(key);
      if (!schema) return;

      const params = new URLSearchParams(searchString);
      const param = paramForKey(schema);
      params.delete(param);

      if (schema.type === "string[]") {
        const entries = Array.isArray(value) ? (value as string[]) : [];
        if (!isDefaultValue(entries, schema.defaultValue)) {
          for (const entry of entries) {
            params.append(param, entry);
          }
        }
      } else if (schema.type === "boolean") {
        const boolValue = Boolean(value);
        if (!isDefaultValue(boolValue, schema.defaultValue)) {
          params.set(param, String(boolValue));
        }
      } else {
        const stringValue = typeof value === "string" ? value : "";
        if (!isDefaultValue(stringValue, schema.defaultValue)) {
          params.set(param, stringValue);
        }
      }

      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [byKey, pathname, router, searchString]
  );

  const setFilter = useCallback((key: string, value: unknown) => {
    writeParams(key, value);
  }, [writeParams]);

  const toggleArrayItem = useCallback(
    (key: string, item: string) => {
      const current = (filters as Record<string, unknown>)[key];
      if (!Array.isArray(current)) return;
      const hasItem = current.includes(item);
      const next = hasItem ? current.filter((entry) => entry !== item) : [...current, item];
      writeParams(key, next);
    },
    [filters, writeParams]
  );

  const removeFilter = useCallback(
    (key: string) => {
      const schema = byKey.get(key);
      if (!schema) return;
      writeParams(key, schema.defaultValue);
    },
    [byKey, writeParams]
  );

  const clearAll = useCallback(() => {
    const params = new URLSearchParams(searchString);

    for (const schema of schemas) {
      params.delete(paramForKey(schema));
    }

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [pathname, router, schemas, searchString]);

  const activePills = useMemo(() => {
    const pills: UrlFilterPill[] = [];

    for (const schema of schemas) {
      const value = (filters as Record<string, unknown>)[schema.key] as string | string[] | boolean;
      if (isDefaultValue(value, schema.defaultValue)) continue;

      const display = schema.toPillValue?.(value) ?? defaultToString(value);
      if (!display) continue;

      pills.push({
        key: schema.key,
        label: schema.label,
        value: display,
      });
    }

    return pills;
  }, [filters, schemas]);

  return {
    filters,
    setFilter,
    toggleArrayItem,
    removeFilter,
    clearAll,
    activeCount: activePills.length,
    activePills,
  };
}
