'use client';

import { useState, type ReactNode } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CircleCheck, Copy } from 'lucide-react';
import { toast } from 'sonner';

import {
  CREATE_CLAIM_POLICY_SIDEBAR_CLASS,
  CreateClaimPolicySidebar,
} from '@/components/molecules/create-claim/CreateClaimPolicySidebar';
import { CreateClaimStepActions } from '@/components/organisms/create-claim/CreateClaimStepActions';
import {
  MATCHED_VEHICLE_DETAILS,
  claimVehicleDetails,
} from '@/components/organisms/create-claim/CreateClaimFindVehicleStep';
import { useDmsIntegrated } from '@/lib/prototype/dmsSimulation';
import { raisedClaimFromVehicle, useRaisedClaimsStore } from '@/lib/prototype/raisedClaims';
import {
  readingDocumentPreview,
  type ReadingsDraft,
} from '@/components/organisms/create-claim/CreateClaimReadingsDocumentsStep';
import type { WhatHappenedDraft } from '@/components/organisms/create-claim/CreateClaimWhatHappenedStep';
import { VoiceMessagePlayback } from '@/components/organisms/create-claim/CreateClaimVoiceMessage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

const CLAIM_REFERENCE = 'CLM-ATH-1233';

const NEXT_STEPS = [
  {
    title: 'Submitted',
    detail: 'The readings and documents from this visit are with Acko.',
    state: 'done',
  },
  {
    title: 'In review',
    detail: 'Acko checks them against the battery warranty on this policy.',
    state: 'current',
  },
  {
    title: 'Outcome',
    detail: 'The decision shows on Overview.',
    state: 'upcoming',
  },
] as const;

type CreateClaimReviewSubmitStepProps = {
  whatHappened: WhatHappenedDraft;
  readings: ReadingsDraft;
  failOnSubmit?: boolean;
  onSubmitFailed?: () => void;
  onBack: () => void;
  onSubmitted: () => void;
};

function displayValue(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : '—';
}

function ReviewSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-pagination-text">{title}</h2>
      <div className="border-claims-management-table-border rounded-lg border bg-white px-5 py-4">{children}</div>
    </section>
  );
}

function ReviewList({ rows }: { rows: { label: string; value: string; multiline?: boolean }[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {rows.map((row) => (
        <label key={row.label} className={cn('flex flex-col gap-1', row.multiline && 'sm:col-span-2')}>
          <span className="text-xs font-medium text-pagination-text-muted">{row.label}</span>
          {row.multiline ? (
            <Textarea
              readOnly
              value={displayValue(row.value)}
              rows={3}
              aria-readonly
              className="resize-none bg-muted text-sm text-pagination-text"
            />
          ) : (
            <Input
              readOnly
              value={displayValue(row.value)}
              aria-readonly
              className="bg-muted text-sm text-pagination-text"
            />
          )}
        </label>
      ))}
    </div>
  );
}

function detailValue(label: string) {
  return MATCHED_VEHICLE_DETAILS.find((row) => row.label === label)?.value ?? '';
}

function ClaimSent() {
  const router = useRouter();
  const { partner } = useParams<{ partner: string }>();
  const customer = detailValue('Name');
  const vehicle = detailValue('Vehicle');

  const copyClaimId = async () => {
    await navigator.clipboard.writeText(CLAIM_REFERENCE);
    toast.success('Claim ID copied');
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 py-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-green-50 text-green-700">
          <CircleCheck className="size-7" aria-hidden />
        </span>
        <div className="flex flex-col items-center gap-2">
          <h2 className="text-xl font-semibold text-pagination-text">Claim raised successfully!</h2>
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold tracking-wide text-pagination-text">{CLAIM_REFERENCE}</p>
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              onClick={copyClaimId}
              className="border-policy-search-border bg-white shadow-policy-search"
              aria-label={`Copy claim ID ${CLAIM_REFERENCE}`}
            >
              <Copy />
            </Button>
          </div>
          <p className="text-sm leading-5 text-pagination-text-muted">
            {customer}&apos;s {vehicle} battery warranty claim is in review.
          </p>
        </div>
      </div>

      <section className="border-claims-management-table-border flex flex-col gap-4 rounded-lg border bg-white px-5 py-4">
        <h3 className="text-sm font-semibold text-pagination-text">What happens next</h3>
        <ol className="flex flex-col">
          {NEXT_STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    'mt-1 size-2.5 shrink-0 rounded-full',
                    step.state === 'done' && 'bg-green-600',
                    step.state === 'current' && 'bg-labeled-select-accent',
                    step.state === 'upcoming' && 'border-pagination-border border bg-white',
                  )}
                />
                {index < NEXT_STEPS.length - 1 ? (
                  <span className="bg-claims-management-table-border mt-1 w-px flex-1" />
                ) : null}
              </div>
              <div className={cn('flex flex-col gap-1', index < NEXT_STEPS.length - 1 && 'pb-4')}>
                <p className="text-sm font-semibold text-pagination-text">{step.title}</p>
                <p className="text-sm leading-5 text-pagination-text-muted">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <p className="border-claims-management-table-border rounded-lg border bg-slate-50 px-4 py-3 text-sm leading-5 text-pagination-text">
        Nothing else is needed unless Acko asks. That request shows on Overview.
      </p>

      <div className="flex justify-center">
        <Button
          type="button"
          onClick={() => router.push(`/${partner}/dashboard/overview`)}
          className="bg-create-claim-button text-create-claim-button-text hover:bg-create-claim-button-hover shadow-create-claim-button h-12 px-4 text-sm font-medium"
        >
          Back to overview
        </Button>
      </div>
    </div>
  );
}

export function CreateClaimReviewSubmitStep({
  whatHappened,
  readings,
  failOnSubmit = false,
  onSubmitFailed,
  onBack,
  onSubmitted,
}: CreateClaimReviewSubmitStepProps) {
  const dms = useDmsIntegrated();
  const addClaim = useRaisedClaimsStore((state) => state.addClaim);
  const vehicleDetails = claimVehicleDetails(dms);
  const [submitted, setSubmitted] = useState(false);
  const [previewFile, setPreviewFile] = useState<string | null>(null);
  const preview = previewFile ? readingDocumentPreview(previewFile) : null;

  if (submitted) {
    return (
      <div className="h-full min-h-0 overflow-y-auto">
        <ClaimSent />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] items-stretch gap-4 overflow-hidden lg:grid-cols-[minmax(0,1fr)_308px]">
        <div className="flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto overscroll-y-contain pb-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold text-pagination-text">Review and submit claim</h2>
            <p className="text-sm leading-5 text-pagination-text-muted">
              Check the claim before you submit it. Nothing on this page can be edited.
            </p>
          </div>

          <ReviewSection title="What happened">
            <ReviewList
              rows={[
                { label: 'What happened and when did you observe this?', value: whatHappened.observation, multiline: true },
                { label: 'When did it fail?', value: whatHappened.failedOn },
                { label: 'Closest failure match', value: whatHappened.closestMatch },
              ]}
            />
            {whatHappened.voiceMessage ? (
              <div className="mt-4">
                <VoiceMessagePlayback message={whatHappened.voiceMessage} />
              </div>
            ) : null}
          </ReviewSection>

          <ReviewSection title="Odometer, job card and BIN">
            <ReviewList
              rows={[
                { label: 'Odometer (km)', value: readings.odometerKm },
                { label: 'Job card number', value: readings.jobCardNumber },
                { label: 'Battery identification number (BIN)', value: readings.bin },
              ]}
            />
          </ReviewSection>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-pagination-text">Documents</h2>
            {readings.documents.length > 0 ? (
              <ul className="border-claims-management-table-border overflow-hidden rounded-lg border bg-white">
                {readings.documents.map((document) => (
                  <li
                    key={document.title}
                    className="border-claims-management-table-border flex items-center justify-between gap-3 border-b px-4 py-3 last:border-b-0"
                  >
                    <p className="min-w-0 truncate text-sm font-semibold text-pagination-text">{document.title}</p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setPreviewFile(document.title)}
                      className="h-9 shrink-0 px-4 text-sm font-medium"
                    >
                      Preview
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-pagination-text-muted">No documents attached.</p>
            )}
          </section>
        </div>

        <CreateClaimPolicySidebar
          rows={vehicleDetails}
          divided={false}
          aria-label="Claimant information"
          className={cn(
            CREATE_CLAIM_POLICY_SIDEBAR_CLASS.replace(' lg:w-width-280', ''),
            'h-full min-h-0 w-full max-h-full self-stretch overflow-y-auto py-2 lg:static lg:h-full lg:w-full lg:max-w-[308px] lg:max-h-full',
          )}
        />
      </div>
      <CreateClaimStepActions>
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            className="border-policy-search-border h-12 bg-white px-4 text-sm font-medium shadow-policy-search"
          >
            Back
          </Button>
          <Button
            type="button"
            onClick={() => {
              if (failOnSubmit) {
                onSubmitFailed?.();
                return;
              }
              addClaim(raisedClaimFromVehicle(detailValue('Name'), detailValue('Vehicle')));
              setSubmitted(true);
              onSubmitted();
            }}
            className="bg-create-claim-button text-create-claim-button-text hover:bg-create-claim-button-hover shadow-create-claim-button h-12 px-4 text-sm font-medium"
          >
            Submit claim
          </Button>
        </CreateClaimStepActions>

      <Dialog open={preview != null} onOpenChange={(open) => !open && setPreviewFile(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{preview?.title}</DialogTitle>
            <DialogDescription>{previewFile}</DialogDescription>
          </DialogHeader>
          {preview ? (
            <div className="border-pagination-border mx-auto flex w-full max-w-sm flex-col gap-3 rounded-md border bg-slate-50 p-5 shadow-xs">
              <p className="text-xs text-pagination-text-muted">{preview.page}</p>
              <div className="rounded-md bg-violet-100 px-3 py-2 text-sm text-pagination-text ring-2 ring-violet-400">
                <p>{preview.highlight}</p>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
