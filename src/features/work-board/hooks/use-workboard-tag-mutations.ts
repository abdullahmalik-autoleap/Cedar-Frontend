import { useCallback, useState } from "react";

import type {
  CreateEnhancedTagBody,
  WorkboardEnhancedTag,
  WorkboardFilters,
  WorkboardOrderCard,
} from "../types";

interface ApplyTagParams {
  card: WorkboardOrderCard;
  tag: WorkboardEnhancedTag;
}

interface CreateAndApplyParams {
  card: WorkboardOrderCard;
  body: CreateEnhancedTagBody;
}

interface ToggleFavoriteParams {
  tag: WorkboardEnhancedTag;
  isFavorite: boolean;
}

interface UpdateTagParams {
  tagId: string;
  body: Partial<CreateEnhancedTagBody> & { isFavorite?: boolean };
}

interface NoOpMutation<TParams> {
  mutate: (params: TParams) => void;
  mutateAsync: (params: TParams) => Promise<void>;
  isPending: boolean;
}

function useNoOpMutation<TParams>(): NoOpMutation<TParams> {
  const [isPending] = useState(false);
  const mutate = useCallback((_params: TParams) => {}, []);
  const mutateAsync = useCallback(async (_params: TParams) => {}, []);
  return { mutate, mutateAsync, isPending };
}

export function useWorkboardTagMutations(_filters?: WorkboardFilters) {
  const applyTag = useNoOpMutation<ApplyTagParams>();
  const createAndApplyTag = useNoOpMutation<CreateAndApplyParams>();
  const toggleFavorite = useNoOpMutation<ToggleFavoriteParams>();
  const updateTag = useNoOpMutation<UpdateTagParams>();

  return { applyTag, createAndApplyTag, toggleFavorite, updateTag };
}
