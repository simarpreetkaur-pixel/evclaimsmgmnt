'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

import { RegionFailure } from '@/components/molecules/SituationState';
import { useDmsSimulationStore } from '@/lib/prototype/dmsSimulation';

import { CreateClaimFindVehicleStep } from '@/components/organisms/create-claim/CreateClaimFindVehicleStep';
import {
  CreateClaimReadingsDocumentsStep,
  type ReadingsDraft,
} from '@/components/organisms/create-claim/CreateClaimReadingsDocumentsStep';
import { CreateClaimReviewSubmitStep } from '@/components/organisms/create-claim/CreateClaimReviewSubmitStep';
import { CreateClaimStepper } from '@/components/organisms/create-claim/CreateClaimStepper';
import {
  CreateClaimWhatHappenedStep,
  type WhatHappenedDraft,
} from '@/components/organisms/create-claim/CreateClaimWhatHappenedStep';
import { cn } from '@/lib/utils';

const PROTOTYPE_CLAIM_STEPS = [
  { id: 'find-vehicle', ordinal: 1, label: 'Find vehicle' },
  { id: 'what-happened', ordinal: 2, label: 'What happened' },
  { id: 'readings-and-documents', ordinal: 3, label: 'Readings and documents' },
  { id: 'review-and-submit', ordinal: 4, label: 'Review and submit claim' },
] as const;

type PrototypeClaimStepId = (typeof PROTOTYPE_CLAIM_STEPS)[number]['id'];

const SAMPLE_WHAT_HAPPENED: WhatHappenedDraft = {
  observation: 'Range fell below 50 km after a full charge. The workshop photographed the BMS screen.',
  failedOn: '14/11/2026',
  closestMatch: 'State of health degradation',
  voiceMessage: null,
};

const SAMPLE_READINGS: ReadingsDraft = {
  odometerKm: '40319',
  jobCardNumber: 'RJC4B07542502466077',
  bin: 'ATH-BIN-450X-1233',
  stateOfHealth: '95%',
  cellImbalance: '0%',
  serviceHistory: [],
  documents: [
    { title: 'Battery images', fileName: 'battery-image.jpg' },
    { title: 'Ather claim document', fileName: 'ather-claim-document.pdf' },
  ],
};

export function CreateClaimPrototypeFlow() {
  const caseId = useSearchParams().get('case');
  const setDmsMode = useDmsSimulationStore((state) => state.setMode);
  const [step, setStep] = useState<PrototypeClaimStepId>('find-vehicle');
  const [vehicleFound, setVehicleFound] = useState(false);
  const [whatHappened, setWhatHappened] = useState<WhatHappenedDraft | null>(null);
  const [readings, setReadings] = useState<ReadingsDraft | null>(null);
  const [claimSent, setClaimSent] = useState(false);
  const [submitBlocked, setSubmitBlocked] = useState(false);
  const handleMatchedChange = useCallback((matched: boolean) => {
    if (
      caseId === 'error-submit-claim' ||
      caseId === 'error-document-upload' ||
      caseId === 'error-voice-recording' ||
      caseId === 'edge-voice-recorded'
    ) {
      return;
    }
    setVehicleFound(matched);
  }, [caseId]);

  useEffect(() => {
    if (caseId === 'error-submit-claim') {
      setVehicleFound(true);
      setWhatHappened(SAMPLE_WHAT_HAPPENED);
      setReadings(SAMPLE_READINGS);
      setStep('review-and-submit');
      return;
    }
    if (caseId === 'error-document-upload') {
      setVehicleFound(true);
      setWhatHappened(SAMPLE_WHAT_HAPPENED);
      setStep('readings-and-documents');
      return;
    }
    if (caseId === 'error-voice-recording' || caseId === 'edge-voice-recorded') {
      setVehicleFound(true);
      setStep('what-happened');
      return;
    }
    if (caseId === 'edge-dms-failed') {
      setDmsMode('none');
    }
  }, [caseId, setDmsMode]);

  useEffect(() => {
    if (!vehicleFound && step !== 'find-vehicle') {
      setStep('find-vehicle');
    }
  }, [step, vehicleFound]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      {claimSent || submitBlocked ? null : (
      <CreateClaimStepper
        currentStepIndex={PROTOTYPE_CLAIM_STEPS.findIndex((item) => item.id === step)}
        steps={PROTOTYPE_CLAIM_STEPS}
        onStepClick={(stepId) => {
          if (stepId === 'find-vehicle') {
            setStep('find-vehicle');
          }
          if (stepId === 'what-happened' && vehicleFound) {
            setStep('what-happened');
          }
          if (stepId === 'readings-and-documents' && vehicleFound) {
            setStep('readings-and-documents');
          }
          if (stepId === 'review-and-submit' && readings && whatHappened) {
            setStep('review-and-submit');
          }
        }}
      />
      )}
      {submitBlocked ? (
        <div className="border-claims-management-table-border flex min-h-0 flex-1 items-center justify-center rounded-lg border bg-white">
          <RegionFailure
            title="Claim didn’t submit"
            description="The claim didn’t submit because of an error. Nothing was sent to ACKO, so it is not in review."
            onRetry={() => setSubmitBlocked(false)}
          />
        </div>
      ) : (
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className={cn(step === 'find-vehicle' ? 'min-h-0 flex-1 overflow-auto' : 'hidden')}>
          <CreateClaimFindVehicleStep
            onMatchedChange={handleMatchedChange}
            onContinue={() => setStep('what-happened')}
          />
        </div>
        <div className={cn(step === 'what-happened' ? 'flex min-h-0 flex-1 flex-col overflow-hidden' : 'hidden')}>
          <CreateClaimWhatHappenedStep
            onBack={() => setStep('find-vehicle')}
            onContinue={(draft) => {
              setWhatHappened(draft);
              setStep('readings-and-documents');
            }}
          />
        </div>
        <div
          className={cn(
            step === 'readings-and-documents' ? 'flex min-h-0 flex-1 flex-col overflow-hidden' : 'hidden',
          )}
        >
          <CreateClaimReadingsDocumentsStep
            onBack={() => setStep('what-happened')}
            onContinue={(draft) => {
              setReadings(draft);
              setStep('review-and-submit');
            }}
          />
        </div>
        {step === 'review-and-submit' && whatHappened && readings ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <CreateClaimReviewSubmitStep
              whatHappened={whatHappened}
              readings={readings}
              failOnSubmit={caseId === 'error-submit-claim'}
              onSubmitFailed={() => setSubmitBlocked(true)}
              onBack={() => setStep('readings-and-documents')}
              onSubmitted={() => setClaimSent(true)}
            />
          </div>
        ) : null}
      </div>
      )}
    </div>
  );
}
