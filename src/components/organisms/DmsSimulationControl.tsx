'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Check, ChevronDown } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { STATUS_CLASS, type OngoingClaim } from '@/features/overview/DealershipOpsOverview';
import {
  CLAIM_TRACKING_STATES,
  EDGE_CASES,
  ERROR_CASES,
  type PrototypeStory,
} from '@/lib/prototype/claimTrackingStates';
import { prototypeCaseDestination } from '@/lib/prototype/caseRoutes';
import { useClaimStageStore } from '@/lib/prototype/claimStages';
import { DMS_SIMULATION_OPTIONS, useDmsSimulationStore } from '@/lib/prototype/dmsSimulation';
import { useDataSource } from '@/lib/hooks/useDataSourceUrlState';
import { appendSourceQueryParam } from '@/lib/utils/dataSource.utils';
import { cn } from '@/lib/utils';

export function DmsSimulationControl() {
  const mode = useDmsSimulationStore((state) => state.mode);
  const setMode = useDmsSimulationStore((state) => state.setMode);
  const hydrate = useDmsSimulationStore((state) => state.hydrate);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { partner } = useParams<{ partner: string }>();
  const source = useDataSource();
  const setStage = useClaimStageStore((state) => state.setStage);
  const openStory = (storyId: string) => {
    const destination = prototypeCaseDestination(storyId);
    if (destination.dms) setMode(destination.dms);
    if (destination.invoiceInReview) {
      setStage('CLM-10483', {
        status: 'Invoice in review',
        filter: 'invoice-review',
        previousStatus: 'Approved · invoice due',
      });
    }
    setOpen(false);
    router.push(
      appendSourceQueryParam(`/${partner}/dashboard/${destination.path}`, destination.query, source),
    );
  };

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)} className="w-full">
        Simulate
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Simulate</SheetTitle>
            <SheetDescription>Choose how this dealership raises a claim.</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-2">
            {DMS_SIMULATION_OPTIONS.map((option) => {
              const selected = option.mode === mode;
              return (
                <button
                  key={option.mode}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setMode(option.mode);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left',
                    selected
                      ? 'border-create-claim-button bg-create-claim-button/5'
                      : 'border-claims-management-table-border bg-white hover:bg-muted',
                  )}
                >
                  <span className="text-sm font-semibold text-pagination-text">{option.title}</span>
                  {selected ? <Check className="text-create-claim-button size-4 shrink-0" aria-hidden /> : null}
                </button>
              );
            })}
          </div>
          <SimulationGroup
            title="Claim tracking states"
            description="Open a sample claim in each state."
            claims={CLAIM_TRACKING_STATES}
            onOpenClaim={(claimId) => {
              setOpen(false);
              router.push(
                appendSourceQueryParam(`/${partner}/dashboard/claim-details`, `claimNumber=${claimId}`, source),
              );
            }}
          />
          <StoryGroup
            title="Error cases"
            description="The dealership tried to do something and it failed."
            stories={ERROR_CASES}
            onOpen={openStory}
          />
          <StoryGroup
            title="Edge cases"
            description="The dealership did something valid, and the situation is unusual."
            stories={EDGE_CASES}
            onOpen={openStory}
          />
          <StoryGroup
            title="Access view (Do not refer)"
            description="Brainstorm view for ACKO user & dealership onboarding."
            stories={[
              {
                id: 'access-sandbox',
                title: 'Onboard user & assign dealership',
                story:
                  'Assign an email ID to a dealership, create a new dealership if missing, and pick partners and products/covers.',
              },
            ]}
            onOpen={() => {
              setOpen(false);
              router.push(
                appendSourceQueryParam(`/${partner}/dashboard/access-sandbox`, '', source),
              );
            }}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}

function SimulationGroup({
  title,
  description,
  claims,
  emptyLabel,
  onOpenClaim,
}: {
  title: string;
  description: string;
  claims: OngoingClaim[];
  emptyLabel?: string;
  onOpenClaim: (claimId: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const panelId = title.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((current) => !current)}
        className="flex w-full items-start justify-between gap-3 rounded-md text-left"
      >
        <span className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-pagination-text">{title}</span>
          <span className="text-sm text-pagination-text-muted">{description}</span>
        </span>
        <ChevronDown className={cn('mt-0.5 size-4 shrink-0 text-pagination-text transition-transform', expanded && 'rotate-180')} aria-hidden />
      </button>
      {expanded ? (
        <div id={panelId} className="flex flex-col gap-2">
          {claims.length === 0 ? (
            <p className="text-pagination-text-muted text-sm">{emptyLabel}</p>
          ) : (
            claims.map((claim) => (
              <button
                key={claim.id}
                type="button"
                onClick={() => onOpenClaim(claim.id)}
                className="border-claims-management-table-border flex items-center justify-between gap-3 rounded-lg border bg-white px-4 py-3 text-left hover:bg-muted"
              >
                <Badge className={cn('px-2 py-0.5 text-xs font-medium', STATUS_CLASS[claim.status])}>{claim.status}</Badge>
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}

function StoryGroup({
  title,
  description,
  stories,
  onOpen,
}: {
  title: string;
  description: string;
  stories: PrototypeStory[];
  onOpen: (storyId: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const panelId = title.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((current) => !current)}
        className="flex w-full items-start justify-between gap-3 rounded-md text-left"
      >
        <span className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-pagination-text">{title}</span>
          <span className="text-sm text-pagination-text-muted">{description}</span>
        </span>
        <ChevronDown className={cn('mt-0.5 size-4 shrink-0 text-pagination-text transition-transform', expanded && 'rotate-180')} aria-hidden />
      </button>
      {expanded ? (
        <div id={panelId} className="flex flex-col gap-2">
          {stories.map((story) => (
            <button
              key={story.id}
              type="button"
              onClick={() => onOpen(story.id)}
              className="border-claims-management-table-border flex flex-col gap-1 rounded-lg border bg-white px-4 py-3 text-left hover:bg-muted"
            >
              <span className="text-sm font-semibold text-pagination-text">{story.title}</span>
              <span className="text-sm text-pagination-text-muted">{story.story}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
