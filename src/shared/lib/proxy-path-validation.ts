interface ProxyPathValidationResult {
  ok: boolean;
  reason?: string;
}

function hasEncodedPathSeparator(value: string): boolean {
  return /%2f|%5c/i.test(value);
}

function hasNullByte(value: string): boolean {
  return /%00|\u0000/i.test(value);
}

export function validateProxyPathSegments(pathSegments: string[]): ProxyPathValidationResult {
  if (pathSegments.length === 0) {
    return { ok: false, reason: "Path segments are required." };
  }

  for (const segment of pathSegments) {
    if (!segment || segment === "." || segment === "..") {
      return { ok: false, reason: "Invalid path segment." };
    }

    if (segment.includes("/") || segment.includes("\\") || hasEncodedPathSeparator(segment)) {
      return { ok: false, reason: "Path separators are not allowed in a segment." };
    }

    if (hasNullByte(segment)) {
      return { ok: false, reason: "Null bytes are not allowed in a path segment." };
    }

    let decoded = segment;
    try {
      decoded = decodeURIComponent(segment);
    } catch {
      return { ok: false, reason: "Malformed path segment encoding." };
    }

    if (
      decoded === "." ||
      decoded === ".." ||
      decoded.includes("/") ||
      decoded.includes("\\") ||
      decoded.includes("\u0000")
    ) {
      return { ok: false, reason: "Invalid decoded path segment." };
    }
  }

  return { ok: true };
}
