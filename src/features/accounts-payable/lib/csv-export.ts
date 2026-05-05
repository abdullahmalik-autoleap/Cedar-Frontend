/**
 * Build RFC 4180–style CSV and trigger a browser download (no server round-trip).
 */

function escapeCsvCell(value: string): string {
  const needsQuotes = /[",\r\n]/.test(value);
  const doubled = value.replaceAll('"', '""');
  return needsQuotes ? `"${doubled}"` : doubled;
}

export function buildCsv(headers: string[], rows: string[][]): string {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  return `${lines.join("\r\n")}\r\n`;
}

export function downloadCsvFile(contents: string, filename: string): void {
  const blob = new Blob([contents], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  queueMicrotask(() => URL.revokeObjectURL(url));
}
