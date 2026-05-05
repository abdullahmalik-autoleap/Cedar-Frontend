import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMessagingSocket } from "./use-messaging-socket";

describe("useMessagingSocket", () => {
  it("should be a no-op without errors", () => {
    expect(() => renderHook(() => useMessagingSocket())).not.toThrow();
  });
});
