'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Check } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { STATUS_CLASS } from '@/features/overview/DealershipOpsOverview';
import { CLAIM_TRACKING_STATES } from '@/lib/prototype/claimTrackingStates';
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
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="text-sm font-semibold text-pagination-text">Claim tracking states</h2>
              <p className="text-sm text-pagination-text-muted">Open a sample claim in each state.</p>
            </div>
            <div className="flex flex-col gap-2">
              {CLAIM_TRACKING_STATES.map((claim) => (
                <button
                  key={claim.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push(
                      appendSourceQueryParam(
                        `/${partner}/dashboard/claim-details`,
                        `claimNumber=${claim.id}`,
                        source,
                      ),
                    );
                  }}
                  className="border-claims-management-table-border flex items-center justify-between gap-3 rounded-lg border bg-white px-4 py-3 text-left hover:bg-muted"
                >
                  <Badge className={cn('px-2 py-0.5 text-xs font-medium', STATUS_CLASS[claim.status])}>{claim.status}</Badge>
                </button>
              ))}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
