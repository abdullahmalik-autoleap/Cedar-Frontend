"use client";

interface WorkboardTech {
  _id: string;
  name: string;
}

interface WorkboardEnhancedTag {
  _id: string;
  name: string;
  color: string;
}

interface WorkflowColumn {
  _id: string;
  name: string;
  order: number;
}

interface UseReferenceDataResult {
  techs: WorkboardTech[];
  tags: WorkboardEnhancedTag[];
  workflows: WorkflowColumn[];
  isLoading: boolean;
}

const MOCK_TECHS: WorkboardTech[] = [
  { _id: "tech-1", name: "Mike Johnson" },
  { _id: "tech-2", name: "Sarah Williams" },
  { _id: "tech-3", name: "David Chen" },
];

const MOCK_TAGS: WorkboardEnhancedTag[] = [
  { _id: "tag-1", name: "Urgent", color: "#ef4444" },
  { _id: "tag-2", name: "Waiting Parts", color: "#f59e0b" },
  { _id: "tag-3", name: "In Progress", color: "#3b82f6" },
];

const MOCK_WORKFLOWS: WorkflowColumn[] = [
  { _id: "wf-1", name: "New", order: 0 },
  { _id: "wf-2", name: "In Progress", order: 1 },
  { _id: "wf-3", name: "Completed", order: 2 },
  { _id: "wf-4", name: "Invoiced", order: 3 },
];

export function useReferenceData(
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
): UseReferenceDataResult {
  return {
    techs: MOCK_TECHS,
    tags: MOCK_TAGS,
    workflows: MOCK_WORKFLOWS,
    isLoading: false,
  };
}
