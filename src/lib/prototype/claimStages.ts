'use client';

import { create } from 'zustand';

import type { ClaimStatus, OngoingClaim } from '@/features/overview/DealershipOpsOverview';

const STORAGE_KEY = 'pp_claim_stages';

export type ClaimStage = Pick<OngoingClaim, 'status' | 'filter'> & {
  previousStatus: ClaimStatus;
};

type ClaimStageStore = {
  stages: Record<string, ClaimStage>;
  hydrate: () => void;
  setStage: (claimId: string, stage: ClaimStage) => void;
};

function readStages(): Record<string, ClaimStage> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ClaimStage>) : {};
  } catch {
    return {};
  }
}

export function stageAfterDealerAction(claim: OngoingClaim): ClaimStage | null {
  if (claim.filter === 'documents') {
    return {
      status: 'In review with ACKO',
      filter: 'in-review',
      previousStatus: claim.status,
    };
  }
  if (claim.filter === 'invoice-due' || claim.filter === 'partial') {
    return {
      status: 'Invoice in review',
      filter: 'invoice-review',
      previousStatus: claim.status,
    };
  }
  return null;
}

export const useClaimStageStore = create<ClaimStageStore>((set, get) => ({
  stages: {},
  hydrate: () => set({ stages: readStages() }),
  setStage: (claimId, stage) => {
    const stages = { ...get().stages, [claimId]: stage };
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stages));
    }
    set({ stages });
  },
}));
