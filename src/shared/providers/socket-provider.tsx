"use client";

import { createContext, useContext, type ReactNode } from "react";

type SocketStatus = "disconnected" | "connecting" | "connected" | "error";

interface SocketContextValue {
  socket: null;
  status: SocketStatus;
}

const SocketContext = createContext<SocketContextValue>({
  socket: null,
  status: "disconnected",
});

export function useSocket(): SocketContextValue {
  return useContext(SocketContext);
}

export function SocketProvider({ children }: { children: ReactNode }) {
  return (
    <SocketContext.Provider value={{ socket: null, status: "disconnected" }}>
      {children}
    </SocketContext.Provider>
  );
}
