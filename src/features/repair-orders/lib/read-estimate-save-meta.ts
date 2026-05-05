/** Reads display fields from PUT /estimates/details/:id response envelope. */
export function readEstimateSaveMeta(raw: unknown): {
  code?: string;
  title?: string;
  workflowName?: string;
} {
  if (raw == null || typeof raw !== "object") {
    return {};
  }
  const o = raw as Record<string, unknown>;
  const code = typeof o.code === "string" ? o.code : undefined;
  const title = typeof o.title === "string" ? o.title : undefined;
  let workflowName: string | undefined;
  const wf = o.workFlowStatus;
  if (wf != null && typeof wf === "object" && "name" in wf && typeof (wf as { name: unknown }).name === "string") {
    workflowName = (wf as { name: string }).name;
  }
  return { code, title, workflowName };
}
