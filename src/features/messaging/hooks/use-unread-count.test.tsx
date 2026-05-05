import { describe, expect, it } from "vitest";

import { useUnreadCount } from "./use-unread-count";

describe("useUnreadCount", () => {
  it("should return static zero unread count", () => {
    const result = useUnreadCount();
    expect(result.data.unreadCount).toBe(0);
    expect(result.data.records).toEqual([]);
    expect(result.isLoading).toBe(false);
  });
});
