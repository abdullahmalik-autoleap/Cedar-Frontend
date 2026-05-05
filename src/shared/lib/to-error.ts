/**
 * Normalize unknown values into Error instances for UI boundaries.
 */
export function toError(value: unknown): Error | null {
  if (!value) return null;
  if (value instanceof Error) return value;
  return new Error(String(value));
}
