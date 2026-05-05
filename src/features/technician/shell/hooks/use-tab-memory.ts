/**
 * In-memory per-tab navigation state for the technician bottom nav.
 * Each tab prefix maps to the last pathname the user visited within that tab.
 * Dies on page refresh (intentional -- no persistence needed).
 */

const TAB_PREFIXES = ["/tech/jobs", "/tech/messages", "/tech/earnings", "/tech/account"] as const;

const memory = new Map<string, string>();

export function recordTabPath(pathname: string) {
  for (const prefix of TAB_PREFIXES) {
    if (pathname.startsWith(prefix)) {
      memory.set(prefix, pathname);
      return;
    }
  }
}

export function getTabPath(basePath: string): string {
  return memory.get(basePath) ?? basePath;
}
