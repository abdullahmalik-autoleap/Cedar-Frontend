"use client";

import { useCallback, useMemo } from "react";

export interface PrintAgentPrinter {
  name: string;
  uid?: string;
  connection?: string;
}

export interface PrintTemplateInput {
  printer: string;
  template: string;
  data: Record<string, unknown>;
}

interface UsePrintAgentResult {
  printers: PrintAgentPrinter[];
  isLoading: boolean;
  isPrinting: boolean;
  error: string | null;
  connected: boolean;
  refreshPrinters: () => Promise<void>;
  printRaw: (input: { printer: string; data: string; address?: string }) => Promise<string>;
  printTemplate: (input: PrintTemplateInput) => Promise<string>;
}

export const usePrintAgent = (): UsePrintAgentResult => {
  const refreshPrinters = useCallback(async () => {
    // no-op mock
  }, []);

  const printTemplate = useCallback(async (_input: PrintTemplateInput) => {
    return "mock-job-id";
  }, []);

  const printRaw = useCallback(async (_input: { printer: string; data: string; address?: string }) => {
    return "mock-job-id";
  }, []);

  return useMemo(
    () => ({
      printers: [],
      isLoading: false,
      isPrinting: false,
      error: null,
      connected: false,
      refreshPrinters,
      printRaw,
      printTemplate,
    }),
    [printRaw, printTemplate, refreshPrinters]
  );
};
