'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { User } from 'lucide-react';

import Breadcrumbs from '@/components/molecules/Breadcrumbs';
import {
  CREATE_CLAIM_POLICY_SIDEBAR_CLASS,
  CreateClaimPolicySidebar,
} from '@/components/molecules/create-claim/CreateClaimPolicySidebar';
import { PAGE_LAYOUT_CLASS, PAGE_TITLE_CLASS } from '@/components/molecules/PageHeading';
import { AttentionNotice, RegionFailure } from '@/components/molecules/SituationState';
import SegmentedTabs from '@/components/molecules/SegmentedTabs';
import UploadRequiredBanner from '@/components/molecules/UploadRequiredBanner';
import { readingDocumentPreview } from '@/components/organisms/create-claim/CreateClaimReadingsDocumentsStep';
import UploadDocumentsDialog from '@/components/organisms/UploadDocumentsDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { stageAfterDealerAction, useClaimStageStore } from '@/lib/prototype/claimStages';
import { useClaimNotifications, useClaimNotificationStore } from '@/lib/prototype/claimNotifications';
import { PROTOTYPE_DEALERSHIPS } from '@/lib/prototype/dealerships';
import { PROTOTYPE_MODE } from '@/lib/prototype/session';
import { getHeaderDealershipName, useHeaderConfigStore } from '@/lib/store/headerConfig.store';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import {
  ONGOING_CLAIMS,
  STATUS_CLASS,
  type ClaimStatus,
  type OngoingClaim,
} from '@/features/overview/DealershipOpsOverview';
import {
  CLOSED_CLAIMS,
  OPEN_CLAIMS,
  QUERY_ACTIONS,
  UPLOAD_ACTIONS,
} from '@/features/overview/overviewContent';
import { CLAIM_TRACKING_STATES, TRACKING_STAGE_ONLY } from '@/lib/prototype/claimTrackingStates';
import { useRaisedClaimsStore } from '@/lib/prototype/raisedClaims';
import type {
  ClaimDocumentRow,
  UploadDocumentsRow,
} from '@/lib/types/claims-management/claimDetails';
import { cn, formatEnum } from '@/lib/utils';

type DocumentSeed = {
  id: string;
  label: string;
  date: string;
  note: string;
  status: ClaimDocumentRow['status'];
};

const ATTENTION_CLAIMS: OngoingClaim[] = [
  {
    id: 'CLM-10490',
    customer: 'Rahul Menon',
    vehicle: 'Ather 450X',
    registration: 'KA03AB2190',
    raisedOn: '16 Nov',
    status: 'ACKO needs documents',
    filter: 'documents',
  },
  {
    id: 'CLM-10476',
    customer: 'Sneha Reddy',
    vehicle: 'Ather Rizta',
    registration: 'TS09PQ2281',
    raisedOn: '15 Nov',
    status: 'ACKO needs documents',
    filter: 'documents',
  },
  {
    id: 'CLM-10455',
    customer: 'Anita Rao',
    vehicle: 'Ather 450X',
    registration: 'KA05CD4412',
    raisedOn: '12 Nov',
    status: 'Approved · invoice due',
    filter: 'invoice-due',
  },
];

function requestedDocument(
  id: string,
  type: string,
  comment: string,
  isAdditional = false,
): UploadDocumentsRow {
  return {
    id,
    groupId: id,
    type,
    comment,
    isAdditional,
    isUploaded: false,
    note: '',
    taskId: 'prototype',
    machineInstanceId: 'prototype',
    state: 'REQUESTED',
  };
}

type ClaimStory = {
  phone: string;
  vin: string;
  policy: string;
  failedOn: string;
  closestMatch: string;
  odometer: string;
  jobCard: string;
  bin: string;
  stateOfHealth: string;
  cellImbalance: string;
  observation: string;
  documents: DocumentSeed[];
  request?: {
    title: string;
    description: string;
    actionLabel: string;
    dialogTitle: string;
    followUp: DocumentSeed;
  };
  uploadRows?: UploadDocumentsRow[];
  handlerNote?: { body: string; date: string };
};

const STORIES: Record<string, ClaimStory> = {
  'CLM-2026-0812': {
    phone: '98450 22190',
    vin: 'MD626AM12R1A0812',
    policy: 'ATH-BAT-0812',
    failedOn: '24 Sep 2026',
    closestMatch: 'State of health degradation',
    odometer: '18,420 km',
    jobCard: 'RJC4B075426090812',
    bin: 'ATH-BIN-450X-0812',
    stateOfHealth: '91%',
    cellImbalance: '1.8%',
    observation: 'Range dropped after a full charge and the battery warning stayed on.',
    documents: [
      {
        id: 'battery-images',
        label: 'Battery images',
        date: '26 Sep 2026',
        note: 'Pack and connector photos from the job card.',
        status: 'Under evaluation',
      },
      {
        id: 'service-history',
        label: 'Service history',
        date: '26 Sep 2026',
        note: 'The file stops at the 10,000 km service. The failure was at 18,420 km.',
        status: 'Rejected',
      },
      {
        id: 'claim-document',
        label: 'Ather claim document',
        date: '26 Sep 2026',
        note: 'Dealership claim form.',
        status: 'Under evaluation',
      },
    ],
    request: {
      title: 'Documents requested',
      description:
        'The service history stops before the failure, and there is no photo of the battery warning.',
      actionLabel: 'Attach document',
      dialogTitle: 'Upload the missing records',
      followUp: {
        id: 'service-history-full',
        label: 'Service history',
        date: 'Today',
        note: 'Service history through the failure visit.',
        status: 'Under evaluation',
      },
    },
    uploadRows: [
      requestedDocument(
        'service-history',
        'service_history',
        'The service history stops at the 10,000 km visit. The failure was at 18,420 km on 24 Sep. Upload the history through that visit.',
      ),
      requestedDocument(
        'dashboard-warning',
        'dashboard_warning_photo',
        'The claim says the battery warning stayed on after a full charge. Acko has no photo of that lamp. Upload a photo of the dashboard from this visit.',
        true,
      ),
    ],
  },
  'CLM-2026-0819': {
    phone: '99001 77810',
    vin: 'MD626AM12R1A0819',
    policy: 'ATH-BAT-0819',
    failedOn: '5 Oct 2026',
    closestMatch: 'Cell imbalance',
    odometer: '22,110 km',
    jobCard: 'RJC4B075426100819',
    bin: 'ATH-BIN-RIZTA-0819',
    stateOfHealth: '93%',
    cellImbalance: '2.4%',
    observation: 'The scooter cut out on a hill. Cell imbalance was high at the workshop.',
    documents: [
      {
        id: 'battery-images',
        label: 'Battery images',
        date: '7 Oct 2026',
        note: 'Under-seat pack photos.',
        status: 'Under evaluation',
      },
      {
        id: 'job-card',
        label: 'Job card',
        date: '7 Oct 2026',
        note: 'Job card RJC4B075426100819, readable.',
        status: 'Under evaluation',
      },
    ],
    request: {
      title: 'Acko needs a document',
      description: 'Acko needs the per-cell voltage log from the day the scooter cut out.',
      actionLabel: 'Attach document',
      dialogTitle: 'Upload the cell voltage log',
      followUp: {
        id: 'cell-log',
        label: 'Cell voltage log',
        date: 'Today',
        note: 'Per-cell voltages from the hill cut-out.',
        status: 'Under evaluation',
      },
    },
    uploadRows: [
      requestedDocument(
        'cell-log',
        'cell_voltage_log',
        'The claim only records a cell imbalance of 2.4%. The Rizta cut out on a hill on 5 Oct. Upload the per-cell voltage log from that visit.',
        true,
      ),
    ],
  },
  'CLM-2026-0866': {
    phone: '98860 19021',
    vin: 'MD626AM12R1A0866',
    policy: 'ATH-BAT-0866',
    failedOn: '11 Oct 2026',
    closestMatch: 'Cell failure',
    odometer: '31,540 km',
    jobCard: 'RJC4B075426100866',
    bin: 'ATH-BIN-450X-0866',
    stateOfHealth: '88%',
    cellImbalance: '3.1%',
    observation: 'One cell group failed at the 30,000 km service.',
    documents: [
      {
        id: 'battery-images',
        label: 'Battery images',
        date: '14 Oct 2026',
        note: 'Failed module photos.',
        status: 'Approved',
      },
      {
        id: 'service-history',
        label: 'Service history',
        date: '14 Oct 2026',
        note: 'Accepted with the claim.',
        status: 'Approved',
      },
      {
        id: 'claim-document',
        label: 'Ather claim document',
        date: '14 Oct 2026',
        note: 'Approved for battery replacement.',
        status: 'Approved',
      },
    ],
    request: {
      title: 'Invoice due',
      description: 'Only the failed cell group was replaced. Upload the GST invoice for that module.',
      actionLabel: 'Attach invoice',
      dialogTitle: 'Upload the module invoice',
      followUp: {
        id: 'module-invoice',
        label: 'Module invoice',
        date: 'Today',
        note: 'GST invoice for the replacement cell group.',
        status: 'Under evaluation',
      },
    },
    uploadRows: [
      requestedDocument(
        'module-invoice',
        'replacement_module_invoice',
        'Only the failed cell group was replaced on KA 03 EV 9021, not the whole pack. Upload the GST invoice for that module, dated on or after 14 Oct, with the new module number.',
        true,
      ),
    ],
  },
  'CLM-10490': {
    phone: '98450 11233',
    vin: 'MD626AM12R1A1233',
    policy: 'ATH-BAT-1233',
    failedOn: '14 Nov 2026',
    closestMatch: 'State of health degradation',
    odometer: '40,319 km',
    jobCard: 'RJC4B07542502466077',
    bin: 'ATH-BIN-450X-1233',
    stateOfHealth: '95%',
    cellImbalance: '0%',
    observation: 'Range fell below 50 km after a full charge. The workshop photographed the BMS screen instead of exporting the log.',
    documents: [
      {
        id: 'service-history',
        label: 'Service history',
        date: '16 Nov 2026',
        note: 'Uploaded by the dealership.',
        status: 'Under evaluation',
      },
      {
        id: 'claim-document',
        label: 'Ather claim document',
        date: '16 Nov 2026',
        note: 'Uploaded by the dealership.',
        status: 'Under evaluation',
      },
      {
        id: 'diagnostic',
        label: 'Diagnostic report',
        date: '16 Nov 2026',
        note: 'Photo of a laptop screen. The BMS log cannot be read.',
        status: 'Rejected',
      },
    ],
    request: {
      title: 'Action Required: Update your claim documents',
      description:
        'Our team requires 2 additional documents to proceed. Additionally, the Diagnostic Report that was previously submitted was rejected and requires a re-upload.',
      actionLabel: 'Upload documents',
      dialogTitle: 'Upload additional document',
      followUp: {
        id: 'diagnostic-clear',
        label: 'Diagnostic report',
        date: 'Today',
        note: 'BMS log uploaded by the dealership.',
        status: 'Under evaluation',
      },
    },
    uploadRows: [
      requestedDocument(
        'bms-log',
        'bms_log',
        'The diagnostic file is a photo of the laptop screen. Upload the BMS log exported from the Ather tool.',
        true,
      ),
      requestedDocument(
        'dashboard-photo',
        'dashboard_warning_photo',
        'The claim says the battery warning stayed on after a full charge. Upload a photo of that warning from this visit.',
        true,
      ),
      requestedDocument(
        'diagnostic',
        'diagnostic_report',
        'The document has a cost mismatch and some parts of the document are non-readable. Request to reupload.',
      ),
    ],
  },
  'CLM-10476': {
    phone: '99001 22810',
    vin: 'MD626AM12R1A0476',
    policy: 'ATH-BAT-0476',
    failedOn: '13 Nov 2026',
    closestMatch: 'Cell imbalance',
    odometer: '22,110 km',
    jobCard: 'RJC4B075426110476',
    bin: 'ATH-BIN-RIZTA-0476',
    stateOfHealth: '93%',
    cellImbalance: '2.4%',
    observation: 'The pack would not take a charge. The only job card from that visit is too dark to read.',
    documents: [
      {
        id: 'battery-images',
        label: 'Battery images',
        date: '15 Nov 2026',
        note: 'Uploaded by the dealership.',
        status: 'Under evaluation',
      },
      {
        id: 'job-card',
        label: 'Job card',
        date: '15 Nov 2026',
        note: 'Photo of RJC4B075426110476 is too dark to read the odometer.',
        status: 'Rejected',
      },
    ],
    request: {
      title: 'ACKO needs documents',
      description: 'The job card photo is too dark to read the odometer and the complaint.',
      actionLabel: 'Attach document',
      dialogTitle: 'Upload a clearer job card',
      followUp: {
        id: 'job-card-clear',
        label: 'Job card',
        date: 'Today',
        note: 'Clearer job card photo uploaded by the dealership.',
        status: 'Under evaluation',
      },
    },
    uploadRows: [
      requestedDocument(
        'job-card',
        'job_card',
        'The photo of job card RJC4B075426110476 is too dark. The odometer and the customer complaint cannot be read. Upload a clearer photo, or the PDF from the job card system.',
      ),
    ],
  },
  'CLM-10455': {
    phone: '98802 44120',
    vin: 'MD626AM12R1A0455',
    policy: 'ATH-BAT-0455',
    failedOn: '8 Nov 2026',
    closestMatch: 'Cell failure',
    odometer: '36,200 km',
    jobCard: 'RJC4B075426110455',
    bin: 'ATH-BIN-450X-0455',
    stateOfHealth: '86%',
    cellImbalance: '3.4%',
    observation: 'A cell group failed and Acko approved the battery replacement.',
    documents: [
      {
        id: 'battery-images',
        label: 'Battery images',
        date: '12 Nov 2026',
        note: 'Approved with the claim.',
        status: 'Approved',
      },
      {
        id: 'claim-document',
        label: 'Ather claim document',
        date: '12 Nov 2026',
        note: 'Approved with the claim.',
        status: 'Approved',
      },
    ],
    request: {
      title: 'Approved · invoice due',
      description:
        'The pack replacement on KA05CD4412 was approved on 12 Nov. Upload the tax invoice for the new pack.',
      actionLabel: 'Attach invoice',
      dialogTitle: 'Upload the pack invoice',
      followUp: {
        id: 'invoice',
        label: 'Purchase invoice',
        date: 'Today',
        note: 'Tax invoice for the replacement pack.',
        status: 'Under evaluation',
      },
    },
    uploadRows: [
      requestedDocument(
        'invoice',
        'purchase_invoice',
        'The battery replacement for KA05CD4412 was approved on 12 Nov. Upload the tax invoice for the new pack. It should show BIN ATH-BIN-450X-0455 and claim CLM-10455.',
        true,
      ),
    ],
  },
};

const FALLBACK_DOCUMENTS: DocumentSeed[] = [
  {
    id: 'battery-images',
    label: 'Battery images',
    date: 'Raised with the claim',
    note: 'Uploaded by the dealership.',
    status: 'Under evaluation',
  },
  {
    id: 'service-history',
    label: 'Service history',
    date: 'Raised with the claim',
    note: 'Uploaded by the dealership.',
    status: 'Under evaluation',
  },
  {
    id: 'claim-document',
    label: 'Ather claim document',
    date: 'Raised with the claim',
    note: 'Uploaded by the dealership.',
    status: 'Under evaluation',
  },
  {
    id: 'invoice',
    label: 'Purchase invoice',
    date: 'Raised with the claim',
    note: 'Uploaded by the dealership.',
    status: 'Under evaluation',
  },
];

const OVERVIEW_STATUS: Record<string, Pick<OngoingClaim, 'status' | 'filter'>> = {
  'In review with ACKO': { status: 'In review with ACKO', filter: 'in-review' },
  'With ACKO': { status: 'In review with ACKO', filter: 'in-review' },
  'Need additional documents': { status: 'ACKO needs documents', filter: 'documents' },
  'ACKO needs documents': { status: 'ACKO needs documents', filter: 'documents' },
  'Documents requested': { status: 'ACKO needs documents', filter: 'documents' },
  'Claim approved · Invoice due': { status: 'Approved · invoice due', filter: 'invoice-due' },
  'Approved · invoice due': { status: 'Approved · invoice due', filter: 'invoice-due' },
  'Invoice in review': { status: 'Invoice in review', filter: 'invoice-review' },
  'Upload invoice': { status: 'Approved · invoice due', filter: 'invoice-due' },
  'Invoice due': { status: 'Approved · invoice due', filter: 'invoice-due' },
  'Payment pending': { status: 'Payment pending', filter: 'payment-pending' },
  'Invoice approved': { status: 'Payment pending', filter: 'payment-pending' },
  'Waiting for payment': { status: 'Payment pending', filter: 'payment-pending' },
  'Payment on the way': { status: 'Payment pending', filter: 'payment-pending' },
  'Payment overdue': { status: 'Payment pending', filter: 'payment-pending' },
  'Payment complete': { status: 'Payment complete', filter: 'paid' },
  Paid: { status: 'Payment complete', filter: 'paid' },
  Closed: { status: 'Closed', filter: 'closed' },
  'Closed · reopenable': { status: 'Closed', filter: 'closed' },
  'Claim rejected': { status: 'Claim rejected', filter: 'rejected' },
  'Not covered': { status: 'Claim rejected', filter: 'rejected' },
  'Not approved': { status: 'Claim rejected', filter: 'rejected' },
  Rejected: { status: 'Claim rejected', filter: 'rejected' },
  'Partially approved': { status: 'Partially Approved · invoice due', filter: 'partial' },
  'Partly approved': { status: 'Partially Approved · invoice due', filter: 'partial' },
  'Partially Approved · invoice due': { status: 'Partially Approved · invoice due', filter: 'partial' },
  'Query raised': { status: 'Partially Approved · invoice due', filter: 'partial' },
};

function splitVehicleLine(line: string) {
  const parts = line.split(' · ').filter((part) => !part.startsWith('CLM-'));
  return {
    vehicle: parts[0] ?? '',
    registration: parts[1] ?? '',
  };
}

function overviewClaim(claimNumber: string): OngoingClaim | undefined {
  const row = [...OPEN_CLAIMS, ...CLOSED_CLAIMS].find((item) => item.id === claimNumber);
  if (row) {
    const vehicle = splitVehicleLine(row.vehicle);
    const mapped = OVERVIEW_STATUS[row.status];
    if (!mapped) return undefined;
    return {
      id: row.id,
      customer: row.customer,
      vehicle: vehicle.vehicle,
      registration: vehicle.registration,
      raisedOn: row.raised,
      status: mapped.status,
      filter: mapped.filter,
    };
  }

  const action = [...UPLOAD_ACTIONS, ...QUERY_ACTIONS].find((item) => item.id === claimNumber);
  if (!action) return undefined;
  const vehicle = splitVehicleLine(action.vehicle);
  const mapped = OVERVIEW_STATUS[action.badge];
  if (!mapped) return undefined;
  return {
    id: action.id,
    customer: action.customer,
    vehicle: vehicle.vehicle,
    registration: vehicle.registration,
    raisedOn: action.raisedOn,
    status: mapped.status,
    filter: mapped.filter,
  };
}

function overviewStory(claim: OngoingClaim): ClaimStory | null {
  const row = [...OPEN_CLAIMS, ...CLOSED_CLAIMS].find((item) => item.id === claim.id);
  const action = [...UPLOAD_ACTIONS, ...QUERY_ACTIONS].find((item) => item.id === claim.id);
  if (!row && !action) return null;

  const suffix = claim.id.replace(/\D/g, '').slice(-4);
  const detail = action?.detail ?? row?.next ?? '';
  const when = row?.next ?? claim.raisedOn;
  const needsUpload = claim.filter === 'documents' || claim.filter === 'invoice-due' || claim.filter === 'partial';
  const decided =
    claim.filter === 'closed' ||
    claim.filter === 'rejected' ||
    claim.filter === 'payment-pending' ||
    claim.filter === 'paid';

  return {
    phone: `98${suffix} 1200`,
    vin: `MD626AM12R1A${suffix}`,
    policy: `ATH-BAT-${suffix}`,
    failedOn: claim.raisedOn,
    closestMatch:
      claim.status === 'Not approved' || claim.status === 'Not covered' || claim.status === 'Claim rejected'
        ? 'BMS fault'
        : claim.filter === 'partial' || claim.status === 'Partially Approved · invoice due'
          ? 'Cell failure'
          : 'BMS fault',
    odometer: '27,600 km',
    jobCard: `RJC4B0754${suffix}`,
    bin: `ATH-BIN-${suffix}`,
    stateOfHealth: '90%',
    cellImbalance: '1.4%',
    observation: detail || 'The battery warning came on during regular use.',
    documents: FALLBACK_DOCUMENTS.map((document) => ({
      ...document,
      status: decided ? 'Approved' : 'Under evaluation',
      date: claim.raisedOn,
    })),
    request: needsUpload
      ? {
          title: claim.status,
          description: detail,
          actionLabel: claim.filter === 'documents' ? 'Attach document' : 'Attach invoice',
          dialogTitle: claim.filter === 'documents' ? 'Upload the requested document' : 'Upload the invoice',
          followUp: {
            id: claim.filter === 'documents' ? 'requested-document' : 'invoice',
            label: claim.filter === 'documents' ? (row?.next ?? 'Requested document') : 'Purchase invoice',
            date: 'Today',
            note: detail,
            status: 'Under evaluation',
          },
        }
      : undefined,
    handlerNote:
      claim.status === 'Not approved' ||
      claim.status === 'Not covered' ||
      claim.status === 'Claim rejected' ||
      claim.status === 'Partly approved' ||
      claim.status === 'Partially approved' ||
      claim.status === 'Query raised'
        ? {
            body: `${(detail && detail !== when ? `${detail} ${when}` : detail || when).replace(/\.+$/, '')}.`,
            date: claim.raisedOn,
          }
        : claim.status === 'Payment overdue'
          ? { body: `The payout has not arrived. ${when}.`, date: claim.raisedOn }
          : undefined,
  };
}

function storyFor(claim: OngoingClaim): ClaimStory {
  const known = STORIES[claim.id];
  if (known) return known;

  const fromOverview = overviewStory(claim);
  if (fromOverview) return fromOverview;

  const closed = claim.filter === 'closed' || claim.filter === 'paid' || claim.filter === 'rejected';
  return {
    phone: '98000 00000',
    vin: `MD626AM12R1A${claim.id.slice(-4)}`,
    policy: `ATH-BAT-${claim.id.slice(-4)}`,
    failedOn: claim.raisedOn,
    closestMatch: claim.status === 'Rejected' || claim.status === 'Claim rejected' ? 'Physical damage' : 'BMS fault',
    odometer: '27,600 km',
    jobCard: `RJC4B0754${claim.id.slice(-4)}`,
    bin: `ATH-BIN-${claim.id.slice(-4)}`,
    stateOfHealth: '90%',
    cellImbalance: '1.2%',
    observation:
      claim.status === 'Paid' || claim.status === 'Payment complete'
        ? 'The battery pack was replaced and Acko paid the invoice.'
        : claim.status === 'Rejected' || claim.status === 'Claim rejected'
          ? 'The casing was physically damaged. That is outside the battery warranty.'
          : claim.status === 'Payment pending'
            ? 'The invoice is with Acko. The payout has not been made yet.'
            : claim.filter === 'partial'
              ? 'ACKO can pay the failed cells. The customer pays the casing and labour outside that cover.'
              : claim.filter === 'documents'
                ? 'The diagnostic file is a photo of the screen. The BMS log cannot be read.'
                : 'The battery warning came on during regular use.',
    documents: FALLBACK_DOCUMENTS.map((document) => ({
      ...document,
      status: closed ? 'Approved' : 'Under evaluation',
      date: claim.raisedOn,
    })),
    request:
      claim.filter === 'documents' || claim.filter === 'invoice-due' || claim.filter === 'partial'
        ? {
            title: claim.status,
            description:
              claim.filter === 'documents'
                ? 'The diagnostic report is unreadable. Upload the BMS log, not a photo of the screen.'
                : claim.filter === 'partial'
                  ? 'ACKO will pay the failed cells. Upload a split invoice. The customer pays the rest.'
                  : 'The battery replacement was approved. Upload the tax invoice so ACKO can pay.',
            actionLabel: claim.filter === 'documents' ? 'Attach document' : 'Attach invoice',
            dialogTitle: claim.filter === 'documents' ? 'Upload the requested document' : 'Upload the invoice',
            followUp: {
              id: claim.filter === 'documents' ? 'requested-document' : 'invoice',
              label: claim.filter === 'documents' ? 'Diagnostic report' : 'Purchase invoice',
              date: 'Today',
              note: 'Uploaded by the dealership.',
              status: 'Under evaluation',
            },
          }
        : undefined,
    uploadRows:
      claim.filter === 'documents'
        ? [
            requestedDocument(
              'bms-log',
              'bms_log',
              'The diagnostic file is a photo of the laptop screen. Upload the BMS log exported from the Ather tool.',
              true,
            ),
            requestedDocument(
              'dashboard-photo',
              'dashboard_warning_photo',
              'The claim says the battery warning stayed on after a full charge. Upload a photo of that warning from this visit.',
              true,
            ),
            requestedDocument(
              'diagnostic',
              'diagnostic_report',
              'The document has a cost mismatch and some parts of the document are non-readable. Request to reupload.',
            ),
          ]
        : undefined,
    handlerNote:
      claim.status === 'Rejected' || claim.status === 'Claim rejected'
        ? {
            body: 'The casing was physically damaged. That sits outside the battery warranty.',
            date: claim.raisedOn,
          }
        : undefined,
  };
}

type ClaimMessage = {
  id: string;
  from: 'dealership' | 'acko';
  author: string;
  body: string;
  at: string;
};

const CLAIM_MESSAGE_STORAGE_KEY = 'pp_claim_messages_v2';
const ACKO_READ_STORAGE_KEY = 'pp_acko_messages_read';

function readAckoMessageKeys(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(ACKO_READ_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function readClaimMessages(): Record<string, ClaimMessage[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(CLAIM_MESSAGE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ClaimMessage[]>) : {};
  } catch {
    return {};
  }
}

function messageTime(date = new Date()): string {
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function activityWhen(at: string): string {
  if (/\d:\d{2}|am|pm/i.test(at)) return at;
  const seed = [...at].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const hour = 9 + (seed % 8);
  const minute = (seed * 7) % 60;
  const time = new Date(2026, 10, 1, hour, minute).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${at}, ${time}`;
}

function clockOn(day: string, hour: number, minute: number): string {
  const time = new Date(2026, 10, 1, hour, minute).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${day.replace(/,.*$/, '').trim()}, ${time}`;
}

function claimConversation(claim: OngoingClaim, story: ClaimStory): Array<Pick<NoteStep, 'id' | 'from' | 'body' | 'at'>> {
  if (TRACKING_STAGE_ONLY.has(claim.id)) return [];
  const jobCard = story.jobCard;
  if (claim.filter === 'documents') {
    return [
      {
        id: 'ask-documents',
        from: 'dealership',
        body: `The file on job card ${jobCard} is the only diagnostic we could pull. Do you need the BMS log exported from the Ather tool, or is a clearer photo of the same screen enough?`,
        at: clockOn(claim.raisedOn, 10, 20),
      },
      {
        id: 'reply-documents',
        from: 'acko',
        body: `A new photo will not work. ${story.request?.description ?? 'Upload the BMS log, not a photo of the screen.'} The other documents already on this claim are fine.`,
        at: clockOn(claim.raisedOn, 11, 45),
      },
    ];
  }
  if (claim.filter === 'invoice-due' || claim.filter === 'invoice-review') {
    return [
      {
        id: 'ask-invoice',
        from: 'dealership',
        body: 'The repair is done and the customer is waiting to collect the vehicle. Should the GST invoice be in the dealership’s name, and do you need the battery cost split from labour?',
        at: clockOn(claim.raisedOn, 11, 5),
      },
      {
        id: 'reply-invoice',
        from: 'acko',
        body: 'Upload a tax invoice in the dealership’s name. Include this claim ID, the battery part cost, labour, and the GST breakup. A proforma, or an invoice in the customer’s name, cannot be paid.',
        at: clockOn(claim.raisedOn, 12, 50),
      },
    ];
  }
  if (claim.filter === 'payment-pending') {
    return [
      {
        id: 'ask-payment',
        from: 'dealership',
        body: 'The tax invoice is uploaded. Can you confirm it is accepted, and which account the payout will reach?',
        at: clockOn(claim.raisedOn, 9, 50),
      },
      {
        id: 'reply-payment',
        from: 'acko',
        body: 'The invoice is accepted. Payment is pending with finance and will be sent to the dealership account on this claim. It usually shows in 2 working days. Please do not upload the invoice again.',
        at: clockOn(claim.raisedOn, 11, 5),
      },
    ];
  }
  if (claim.filter === 'paid') {
    return [
      {
        id: 'ask-paid',
        from: 'dealership',
        body: 'The customer has collected the vehicle. Has the payout for this claim been released? It is not on today’s statement.',
        at: clockOn(claim.raisedOn, 10, 10),
      },
      {
        id: 'reply-paid',
        from: 'acko',
        body: 'Payment is complete. The amount was sent to the dealership account with this claim ID as the reference. If it is not on today’s statement, it will be on the next working day’s statement.',
        at: clockOn(claim.raisedOn, 11, 40),
      },
    ];
  }
  if (claim.filter === 'rejected') {
    return [
      {
        id: 'ask-rejected',
        from: 'dealership',
        body: `${claim.customer} believes the battery warning is covered. Can you confirm which part of this repair the policy does not pay?`,
        at: clockOn(claim.raisedOn, 10, 0),
      },
      {
        id: 'reply-rejected',
        from: 'acko',
        body: 'The casing is physically damaged. The battery warranty covers cell failure, not impact or outside damage, so this claim is rejected. The customer needs to pay for the casing repair.',
        at: clockOn(claim.raisedOn, 12, 0),
      },
    ];
  }
  if (claim.filter === 'closed') {
    return [
      {
        id: 'ask-closed',
        from: 'dealership',
        body: 'We have had no update on this claim. Should we tell the customer it is still open?',
        at: clockOn(claim.raisedOn, 9, 30),
      },
      {
        id: 'reply-closed',
        from: 'acko',
        body: 'There has been no activity for 30 days, so this claim is closed. If the customer returns with the documents we asked for, send a new note and we will reopen the review.',
        at: clockOn(claim.raisedOn, 11, 15),
      },
    ];
  }
  if (claim.filter === 'partial' || claim.status === 'Partially Approved · invoice due' || claim.status === 'Partially approved' || claim.status === 'Partly approved') {
    return [
      {
        id: 'ask-partial',
        from: 'dealership',
        body: `Please confirm the split on ${claim.customer}’s repair. Which lines will ACKO pay, and which lines should we bill the customer?`,
        at: clockOn(claim.raisedOn, 10, 25),
      },
      {
        id: 'reply-partial',
        from: 'acko',
        body: 'This claim is partially approved because the battery warranty covers the failed cells only. The casing and labour outside that cover are not included, so the customer pays those. Send a split invoice with the two amounts on separate lines.',
        at: clockOn(claim.raisedOn, 11, 55),
      },
    ];
  }
  return [
    {
      id: 'ask-review',
      from: 'dealership',
      body: `${claim.customer} is waiting at the workshop. The battery warning came on during regular use. Do you need anything else before the review starts?`,
      at: clockOn(claim.raisedOn, 10, 15),
    },
    {
      id: 'reply-review',
      from: 'acko',
      body: `Nothing else is needed. Job card ${jobCard} and the documents already sent are in review. We will write here only if a file is missing. Expect a decision within 2 working days.`,
      at: clockOn(claim.raisedOn, 11, 40),
    },
  ];
}

type NoteStep = {
  id: string;
  from: 'acko' | 'dealership';
  author: string;
  body: string;
  at: string;
};

type ActivityTone = 'info' | 'success' | 'warning' | 'neutral' | 'danger';

type ActivityFile = {
  id: string;
  label: string;
};

type ActivityEntry = {
  id: string;
  kind: 'status' | 'request' | 'submission' | 'note';
  actor: string;
  at: string;
  badge: string;
  tone: ActivityTone;
  body?: string;
  detail?: string;
  fromStatus?: string;
  toStatus?: string;
  files?: ActivityFile[];
  uploadLabel?: string;
};

const ACKO_TEAM = 'ACKO Claims Team';

function statusChange(
  id: string,
  at: string,
  body: string,
  fromStatus: string | undefined,
  toStatus: string,
): ActivityEntry {
  return {
    id,
    kind: 'status',
    actor: ACKO_TEAM,
    at,
    badge: 'Status changed',
    tone: 'success',
    body,
    fromStatus,
    toStatus,
  };
}

function claimActivity(
  claim: OngoingClaim,
  story: ClaimStory,
  requestSent: boolean,
  submittedDocs: DocumentSeed[],
  notes: NoteStep[],
  dealershipName: string,
  previousStatus?: ClaimStatus,
): ActivityEntry[] {
  const entries: ActivityEntry[] = [
    statusChange(
      'in-review',
      claim.raisedOn,
      'This claim is in review with ACKO.',
      undefined,
      'In review with ACKO',
    ),
  ];

  if (claim.filter === 'documents') {
    entries.push({
      id: 'documents-requested',
      kind: 'request',
      actor: ACKO_TEAM,
      at: claim.raisedOn,
      badge: 'ACKO needs documents',
      tone: 'danger',
      body: story.request?.description,
      detail: 'Requested from Dealership',
      uploadLabel: requestSent ? undefined : (story.request?.actionLabel ?? 'Upload documents'),
    });
    if (requestSent) {
      entries.push({
        id: 'documents-submitted',
        kind: 'submission',
        actor: dealershipName,
        at: 'Today',
        badge: 'Documents submitted',
        tone: 'success',
        body: 'Uploaded the requested documents.',
        files: submittedDocs.map((document) => ({ id: document.id, label: document.label })),
      });
    }
  }

  if (claim.filter === 'invoice-due' || claim.filter === 'payment-pending' || claim.filter === 'paid') {
    entries.push({
      ...statusChange(
        'approved',
        claim.raisedOn,
        story.request?.description ?? 'ACKO approved the claim. Upload the invoice for payment.',
        'In review with ACKO',
        'Approved · invoice due',
      ),
      uploadLabel:
        claim.filter === 'invoice-due' && !requestSent
          ? (story.request?.actionLabel ?? 'Upload documents')
          : undefined,
    });
    if (claim.filter === 'invoice-due' && requestSent) {
      entries.push({
        id: 'invoice-submitted',
        kind: 'submission',
        actor: dealershipName,
        at: 'Today',
        badge: 'Documents submitted',
        tone: 'success',
        body: 'Uploaded the invoice.',
        files: submittedDocs.map((document) => ({ id: document.id, label: document.label })),
      });
      entries.push(
        statusChange(
          'invoice-review',
          'Today',
          'The invoice is with ACKO.',
          'Approved · invoice due',
          'Invoice in review',
        ),
      );
    }
  }

  if (claim.filter === 'invoice-review') {
    entries.push(
      statusChange(
        'invoice-review',
        'Today',
        'The invoice is in review with ACKO.',
        previousStatus ?? 'Approved · invoice due',
        'Invoice in review',
      ),
    );
  }

  if (claim.filter === 'payment-pending') {
    entries.push(
      statusChange(
        'payment',
        story.handlerNote?.date ?? claim.raisedOn,
        story.handlerNote?.body ?? 'The invoice is with ACKO. Payment has not been made yet.',
        'Approved · invoice due',
        'Payment pending',
      ),
    );
  }

  if (claim.filter === 'paid') {
    entries.push(
      statusChange('payment', claim.raisedOn, 'The invoice was accepted.', 'Approved · invoice due', 'Payment pending'),
    );
    entries.push(statusChange('paid', claim.raisedOn, 'ACKO paid this claim.', 'Payment pending', 'Payment complete'));
  }

  if (claim.filter === 'partial') {
    entries.push({
      ...statusChange(
        'partial',
        claim.raisedOn,
        'ACKO will pay the failed cells. The customer pays the casing and any labour outside that cover. Upload a split invoice.',
        'In review with ACKO',
        'Partially Approved · invoice due',
      ),
      uploadLabel: requestSent ? undefined : (story.request?.actionLabel ?? 'Attach invoice'),
    });
  }

  if (claim.filter === 'rejected') {
    entries.push(
      statusChange(
        'decision',
        story.handlerNote?.date ?? claim.raisedOn,
        story.handlerNote?.body ?? story.observation,
        'In review with ACKO',
        'Claim rejected',
      ),
    );
  }

  if (claim.filter === 'closed') {
    entries.push(
      statusChange('closed', claim.raisedOn, 'No activity for 30 days.', 'In review with ACKO', 'Closed'),
    );
  }

  if (
    claim.filter === 'in-review' &&
    claim.status !== 'In review with ACKO' &&
    claim.status !== 'With ACKO'
  ) {
    entries.push(
      statusChange(
        'update',
        story.handlerNote?.date ?? claim.raisedOn,
        story.handlerNote?.body ?? 'ACKO can cover part of this claim. The customer pays the rest.',
        'In review with ACKO',
        'Partially Approved · invoice due',
      ),
    );
  }

  if (previousStatus && previousStatus !== claim.status && claim.filter === 'in-review') {
    entries.push(
      statusChange(
        'documents-back-in-review',
        'Today',
        'The requested documents are with ACKO.',
        previousStatus,
        'In review with ACKO',
      ),
    );
  }

  for (const note of notes) {
    entries.push({
      id: note.id,
      kind: 'note',
      actor: note.from === 'acko' ? ACKO_TEAM : note.author,
      at: note.at,
      badge: 'Note added',
      tone: 'neutral',
      body: note.body,
    });
  }

  return entries;
}

const ACTIVITY_MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

function activityTimestamp(at: string): number {
  if (/^today\b/i.test(at.trim())) return Date.now();
  const match = at.match(/(\d{1,2})\s+([A-Za-z]{3,})/);
  if (!match) return 0;
  const month = ACTIVITY_MONTHS.indexOf(match[2].slice(0, 3).toLowerCase());
  if (month < 0) return 0;
  const now = new Date();
  const date = new Date(now.getFullYear(), month, Number(match[1]));
  if (date.getTime() > now.getTime() + 86400000) date.setFullYear(now.getFullYear() - 1);
  const time = at.match(/(\d{1,2}):(\d{2})\s*(am|pm)/i);
  if (time) {
    let hour = Number(time[1]) % 12;
    if (time[3].toLowerCase() === 'pm') hour += 12;
    date.setHours(hour, Number(time[2]));
  }
  return date.getTime();
}

function lastActivityLabel(at: string): string {
  if (/^today\b/i.test(at.trim())) return 'Last status update today';
  const match = at.match(/(\d{1,2})\s+([A-Za-z]{3,})/);
  if (!match) return 'Last status update today';
  const month = ACTIVITY_MONTHS.indexOf(match[2].slice(0, 3).toLowerCase());
  if (month < 0) return 'Last status update today';
  const today = new Date();
  const date = new Date(today.getFullYear(), month, Number(match[1]));
  if (date.getTime() > today.getTime()) date.setFullYear(today.getFullYear() - 1);
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const startDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((startToday - startDate) / 86400000);
  if (days <= 0) return 'Last status update today';
  if (days === 1) return 'Last status update 1 day ago';
  return `Last status update ${days} days ago`;
}

function timelineTitle(entry: ActivityEntry): string {
  if (entry.toStatus) return entry.toStatus;
  if (entry.kind === 'submission') return 'Documents uploaded by dealer';
  return entry.badge;
}

function StatusTimeline({ entries }: { entries: ActivityEntry[] }) {
  const events = entries.filter((entry) => entry.kind !== 'note').reverse();
  if (events.length === 0) {
    return <p className="text-sm text-pagination-text-muted">No status updates yet.</p>;
  }

  return (
    <ol className="relative flex flex-col">
      <span className="bg-claims-management-table-border absolute top-3 bottom-3 left-[3px] w-px" aria-hidden />
      {events.map((entry) => (
        <li key={entry.id} className="relative flex gap-3 py-2">
          <span className="bg-endorse-policy-badge-success-text relative z-10 mt-1.5 size-2 shrink-0 rounded-full" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-pagination-text">{timelineTitle(entry)}</p>
            {entry.body ? (
              <p className="text-sm leading-5 text-pagination-text-muted">{entry.body}</p>
            ) : null}
            <p className="text-sm leading-5 text-pagination-text-muted">{activityWhen(entry.at)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function CommunicationLog({
  entries,
  highlightedId,
}: {
  entries: ActivityEntry[];
  highlightedId?: string | null;
}) {
  const notes = entries.filter((entry) => entry.kind === 'note');

  useEffect(() => {
    if (!highlightedId) return;
    document.querySelector(`[data-note-id="${CSS.escape(highlightedId)}"]`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }, [highlightedId]);

  if (notes.length === 0) {
    return <p className="text-sm text-pagination-text-muted">No notes yet. Write to ACKO to send the first one.</p>;
  }

  return (
    <ol className="flex flex-col">
      {notes.map((entry) => {
        const fromAcko = entry.actor === ACKO_TEAM;
        return (
          <li
            key={entry.id}
            data-note-id={entry.id}
            className={cn(
              'border-claims-management-table-border flex items-start gap-3 border-b px-2 py-3 last:border-b-0',
              highlightedId === entry.id && 'animate-acko-reply rounded-lg',
            )}
          >
            <span className="bg-create-claim-button/10 flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-md">
              {fromAcko ? (
                <img src="/images/acko-mark.svg" alt="" className="h-[14px] w-[18px]" />
              ) : (
                <User className="text-create-claim-button size-3.5" strokeWidth={1.75} />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-pagination-text">{fromAcko ? 'ACKO claims team' : entry.actor}</p>
              {entry.body ? <p className="text-sm leading-5 text-pagination-text">{entry.body}</p> : null}
            </div>
            <time className="shrink-0 text-sm text-pagination-text-muted">{activityWhen(entry.at)}</time>
          </li>
        );
      })}
    </ol>
  );
}

function toDocumentRow(seed: DocumentSeed, uploadedBy: string): ClaimDocumentRow {
  return {
    id: seed.id,
    label: seed.label,
    uploadedBy,
    date: seed.date,
    note: seed.note,
    status: seed.status,
    actions: [{ type: 'view' }, { type: 'download' }],
    document: { data: [] },
  };
}

function documentRequestCopy(rows: UploadDocumentsRow[]) {
  const additional = rows.filter((row) => row.isAdditional);
  const reupload = rows.filter((row) => !row.isAdditional);
  if (additional.length === 0 && reupload.length === 0) return null;

  const additionalText =
    additional.length > 0
      ? `Our team requires ${additional.length} additional ${additional.length === 1 ? 'document' : 'documents'} to proceed.`
      : '';
  const names = reupload.map((row) => formatEnum(row.type)).join(', ');
  const reuploadText = names
    ? `the ${names} that ${reupload.length === 1 ? 'was' : 'were'} previously submitted ${reupload.length === 1 ? 'was' : 'were'} rejected and ${reupload.length === 1 ? 'requires' : 'require'} a re-upload.`
    : '';

  return {
    title: 'Action Required: Update your claim documents',
    description: [additionalText, reuploadText && (additionalText ? `Additionally, ${reuploadText}` : `${reuploadText.charAt(0).toUpperCase()}${reuploadText.slice(1)}`)]
      .filter(Boolean)
      .join(' '),
    actionLabel: 'Upload documents',
  };
}

function rowsFromStory(story: ClaimStory): UploadDocumentsRow[] {
  if (story.uploadRows) {
    return story.uploadRows.map((row) => ({ ...row }));
  }
  if (!story.request) return [];
  const invoice = story.request.followUp.label.toLowerCase().includes('invoice');
  return [
    requestedDocument(
      story.request.followUp.id,
      story.request.followUp.label.toLowerCase().replace(/\s+/g, '_'),
      story.request.description,
      invoice,
    ),
  ];
}

function LockedClaimField({
  label,
  value,
  multiline = false,
}: {
  label: string;
  value: string;
  multiline?: boolean;
}) {
  return (
    <label className={cn('flex flex-col gap-1', multiline && 'sm:col-span-2')}>
      <span className="text-xs font-medium text-pagination-text-muted">{label}</span>
      {multiline ? (
        <Textarea
          readOnly
          value={value}
          rows={3}
          aria-readonly
          className="resize-none bg-muted text-sm text-pagination-text"
        />
      ) : (
        <Input readOnly value={value} aria-readonly className="bg-muted text-sm text-pagination-text" />
      )}
    </label>
  );
}

export default function DealershipClaimDetail() {
  const { partner } = useParams<{ partner: string }>();
  const selectedDealershipId = useHeaderConfigStore((state) => state.selectedDealershipId);
  const searchParams = useSearchParams();
  const caseId = searchParams.get('case');
  const [caseRetried, setCaseRetried] = useState(false);

  useEffect(() => {
    setCaseRetried(false);
  }, [caseId]);
  const claimNumber = searchParams.get('claimNumber')?.trim() ?? '';
  const raisedClaims = useRaisedClaimsStore((state) => state.claims);
  const hydrateRaisedClaims = useRaisedClaimsStore((state) => state.hydrate);
  const stages = useClaimStageStore((state) => state.stages);
  const hydrateStages = useClaimStageStore((state) => state.hydrate);
  const setStage = useClaimStageStore((state) => state.setStage);
  const claim = useMemo(() => {
    const base =
      raisedClaims.find((item) => item.id === claimNumber) ??
      ONGOING_CLAIMS.find((item) => item.id === claimNumber) ??
      ATTENTION_CLAIMS.find((item) => item.id === claimNumber) ??
      CLAIM_TRACKING_STATES.find((item) => item.id === claimNumber) ??
      overviewClaim(claimNumber);
    if (!base) return base;
    const stage = stages[base.id];
    if (!stage) return base;
    return { ...base, status: stage.status, filter: stage.filter };
  }, [claimNumber, raisedClaims, stages]);
  const [tab, setTab] = useState('claim-information');
  const [readAckoKeys, setReadAckoKeys] = useState<string[]>([]);
  const notifications = useClaimNotifications();
  const markNotificationRead = useClaimNotificationStore((state) => state.markRead);
  const [raiseOpen, setRaiseOpen] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const pendingUploadRowId = useRef<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadRows, setUploadRows] = useState<UploadDocumentsRow[]>([]);
  const [submittedDocs, setSubmittedDocs] = useState<DocumentSeed[]>([]);
  const [claimsReady, setClaimsReady] = useState(false);
  const [messagesReady, setMessagesReady] = useState(false);
  const [threads, setThreads] = useState<Record<string, ClaimMessage[]>>({});
  const [note, setNote] = useState('');
  const [previewDocument, setPreviewDocument] = useState<string | null>(null);

  useEffect(() => {
    hydrateRaisedClaims();
    hydrateStages();
    setClaimsReady(true);
  }, [hydrateRaisedClaims, hydrateStages]);

  useEffect(() => {
    setReadAckoKeys(readAckoMessageKeys());
  }, []);

  useEffect(() => {
    setThreads(readClaimMessages());
    setMessagesReady(true);
  }, []);

  useEffect(() => {
    if (!messagesReady) return;
    window.sessionStorage.setItem(CLAIM_MESSAGE_STORAGE_KEY, JSON.stringify(threads));
  }, [messagesReady, threads]);

  const story = useMemo(() => (claim ? storyFor(claim) : null), [claim]);

  const openCommunication = searchParams.get('pane') === 'communication';
  const requestedMessage = searchParams.get('message');
  const [highlightedMessage, setHighlightedMessage] = useState<string | null>(null);
  const highlightedFor = useRef<string | null>(null);
  const notificationsRef = useRef(notifications);
  notificationsRef.current = notifications;

  useEffect(() => {
    setTab(openCommunication ? 'communication-log' : 'claim-information');
    setRaiseOpen(false);
    setRequestSent(false);
    setUploadOpen(false);
    setSubmittedDocs([]);
    setUploadRows(story ? rowsFromStory(story) : []);
    setNote('');
  }, [claimNumber, openCommunication, story]);

  useEffect(() => {
    if (tab !== 'communication-log' || !claim) return;
    const unreadReply = notificationsRef.current.find((item) => item.claimId === claim.id && item.unread);
    const target = requestedMessage || unreadReply?.messageId;
    if (!target) return;
    const key = `${claim.id}:${target}`;
    if (highlightedFor.current === key) return;
    highlightedFor.current = key;
    setHighlightedMessage(target);
    const timer = window.setTimeout(() => {
      setHighlightedMessage((current) => (current === target ? null : current));
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [claim?.id, requestedMessage, tab]);

  const openOnDocuments = searchParams.get('tab') === 'documents';
  const detailsScrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!claimsReady || tab !== 'claim-information' || !openOnDocuments) return;
    const scroller = detailsScrollerRef.current;
    if (!scroller) return;
    scroller.scrollTop = 0;

    let frame = 0;
    const timer = window.setTimeout(() => {
      const section = document.getElementById('documents');
      if (!section) return;
      const top = Math.max(
        0,
        section.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 12,
      );
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        scroller.scrollTop = top;
        return;
      }
      const start = scroller.scrollTop;
      const distance = top - start;
      if (Math.abs(distance) < 2) return;
      const duration = 1400;
      const started = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - started) / duration);
        const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
        scroller.scrollTop = start + distance * eased;
        if (progress < 1) frame = window.requestAnimationFrame(tick);
      };
      frame = window.requestAnimationFrame(tick);
    }, 520);

    return () => {
      window.clearTimeout(timer);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [claim?.id, claimsReady, openOnDocuments, tab]);

  const [dismissedAckoKeys, setDismissedAckoKeys] = useState<string[]>([]);
  const ackoMessages = claim && story ? claimConversation(claim, story).filter((message) => message.from === 'acko') : [];
  const hasUnreadAcko = ackoMessages.some((message) => {
    if (!claim) return false;
    const key = `${claim.id}:${message.id}`;
    if (message.id === 'reply-partial' || message.id === 'reply-rejected') {
      return !dismissedAckoKeys.includes(key);
    }
    if (readAckoKeys.includes(key)) return false;
    return notifications.some((item) => item.claimId === claim.id && item.messageId === message.id && item.unread);
  });

  const logOpenForClaim = useRef<string | null>(null);
  const previousClaimId = useRef<string | null>(null);

  useEffect(() => {
    if (!claim || !story) return;
    const claimChanged = previousClaimId.current !== claim.id;
    previousClaimId.current = claim.id;
    if (claimChanged) {
      logOpenForClaim.current = null;
    }

    const ackoReplies = claimConversation(claim, story).filter((message) => message.from === 'acko');
    const stickyReply = (message: { id: string }) => message.id === 'reply-partial' || message.id === 'reply-rejected';
    const logIsOpen = tab === 'communication-log' && (!claimChanged || openCommunication);
    if (logIsOpen) {
      logOpenForClaim.current = claim.id;
      const keys = ackoReplies.filter((message) => !stickyReply(message)).map((message) => `${claim.id}:${message.id}`);
      setReadAckoKeys((current) => {
        const merged = new Set(current);
        let changed = false;
        for (const key of keys) {
          if (!merged.has(key)) {
            merged.add(key);
            changed = true;
          }
        }
        if (!changed) return current;
        const next = [...merged];
        window.sessionStorage.setItem(ACKO_READ_STORAGE_KEY, JSON.stringify(next));
        return next;
      });
      for (const item of notifications) {
        if (item.claimId === claim.id && item.unread) markNotificationRead(item.id);
      }
      return;
    }

    if (logOpenForClaim.current !== claim.id) return;
    const stickyKeys = ackoReplies.filter(stickyReply).map((message) => `${claim.id}:${message.id}`);
    setDismissedAckoKeys((current) => [...new Set([...current, ...stickyKeys])]);
    logOpenForClaim.current = null;
  }, [claim, markNotificationRead, notifications, openCommunication, story, tab]);

  if (!claimsReady) {
    return null;
  }

  if (caseId === 'error-claim-page' && !caseRetried) {
    return (
      <div className={cn(PAGE_LAYOUT_CLASS, 'absolute inset-0 min-h-0 overflow-hidden')}>
        <Breadcrumbs />
        <div className="border-claims-management-table-border rounded-lg border bg-white">
          <RegionFailure
            title="This claim didn’t load"
            description="The portal is available. This claim failed to load, so the details, documents, and messages are not here."
            onRetry={() => setCaseRetried(true)}
          />
        </div>
      </div>
    );
  }

  if (!claim || !story) {
    return (
      <div className={PAGE_LAYOUT_CLASS}>
        <Breadcrumbs />
        <div className="flex flex-col gap-3">
          <h1 className={PAGE_TITLE_CLASS}>Claim not found</h1>
          <p className="text-sm text-pagination-text-muted">
            This claim is not on the dealership list.
          </p>
          <Button asChild variant="outline" className="h-9 w-fit px-4">
            <Link href={`/${partner}/dashboard/overview`}>Back to overview</Link>
          </Button>
        </div>
      </div>
    );
  }

  const documents = [
    ...story.documents.map((document) => toDocumentRow(document, 'Dealership')),
    ...submittedDocs.map((document) => toDocumentRow(document, 'Dealership')),
  ];
  const showRequest = Boolean(story.request) && !requestSent;
  const requestBanner = documentRequestCopy(uploadRows);
  const thread = threads[claim.id] ?? [];
  const needsDocuments = claim.filter === 'documents' || claim.filter === 'invoice-due' || claim.filter === 'partial';
  const claimantRows = [
    { label: 'Name', value: claim.customer },
    { label: 'Vehicle', value: claim.vehicle },
    { label: 'VIN', value: story.vin },
    { label: 'Policy', value: story.policy },
    { label: 'Plan', value: 'Battery extended warranty' },
    { label: 'Coverage', value: 'Battery' },
  ];
  const dealershipName = PROTOTYPE_MODE
    ? getHeaderDealershipName(selectedDealershipId)
    : PROTOTYPE_DEALERSHIPS.find((dealership) => dealership.id === partner)?.display_name ?? 'Dealership';
  const notes: NoteStep[] = [
    ...claimConversation(claim, story).map((message) => ({
      ...message,
      author: message.from === 'acko' ? 'ACKO' : dealershipName,
    })),
    ...[...thread].reverse().map((message) => ({
      id: message.id,
      from: message.from,
      author: message.author,
      body: message.body,
      at: message.at,
    })),
  ];
  const activity = claimActivity(
    claim,
    story,
    requestSent,
    submittedDocs,
    notes,
    dealershipName,
    stages[claim.id]?.previousStatus,
  );
  const latestActivity = activity.reduce<ActivityEntry | undefined>((latest, entry) => {
    if (!latest || activityTimestamp(entry.at) >= activityTimestamp(latest.at)) return entry;
    return latest;
  }, undefined);
  const sendNote = () => {
    const body = note.trim();
    if (!body) return;
    const claimId = claim.id;
    const sent: ClaimMessage = {
      id: `note-${Date.now()}`,
      from: 'dealership',
      author: dealershipName,
      body,
      at: messageTime(),
    };
    setThreads((current) => ({
      ...current,
      [claimId]: [sent, ...(current[claimId] ?? [])],
    }));
    setNote('');
    setRaiseOpen(false);
    setTab('communication-log');
  };

  const openRaise = () => {
    setRaiseOpen(true);
  };

  return (
    <div className={cn(PAGE_LAYOUT_CLASS, 'absolute inset-0 min-h-0 overflow-hidden')}>
      <Breadcrumbs />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className={PAGE_TITLE_CLASS}>{claim.id}</h1>
            <Badge className={cn('border px-2 py-0.5 text-xs font-medium', STATUS_CLASS[claim.status])}>
              {claim.status}
            </Badge>
          </div>
          {latestActivity ? (
            <p className="text-sm text-pagination-text-muted">{lastActivityLabel(latestActivity.at)}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {needsDocuments && showRequest ? (
            <Button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="h-9 rounded-[6px] bg-[#6841e6] px-4 text-sm font-medium text-white shadow-none hover:bg-[#5c3acc]"
            >
              Upload
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={openRaise} className="h-9 px-4 text-sm font-medium">
            Write to ACKO
          </Button>
        </div>
      </div>

      <SegmentedTabs
        value={tab}
        onValueChange={setTab}
        tabs={[
          { value: 'claim-information', label: 'Claim information' },
          { value: 'status-timeline', label: 'Status timeline' },
          {
            value: 'communication-log',
            label: (
              <span className="inline-flex items-center gap-2">
                Communication log
                {hasUnreadAcko ? <span className="size-2 shrink-0 rounded-full bg-red-600" aria-label="Unread" /> : null}
              </span>
            ),
          },
        ]}
        className="w-full"
        triggerClassName="h-10 px-2"
      />

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] items-stretch gap-4 overflow-hidden lg:grid-cols-[minmax(0,1fr)_308px]">
        <div ref={detailsScrollerRef} className="flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto overscroll-y-contain pb-6">
          {tab === 'claim-information' ? (
            <>
              {caseId === 'edge-closed-after-inactivity' ? (
                <AttentionNotice
                  title="Closed after 30 days"
                  body="There was no activity for 30 days, so this claim closed. The customer has now brought the missing documents. Write to ACKO to reopen the review."
                />
              ) : null}
              <section className="flex flex-col gap-3">
                <h2 className="text-lg font-semibold text-pagination-text">What happened</h2>
                <div className="border-claims-management-table-border rounded-lg border bg-white px-5 py-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <LockedClaimField
                      label="What happened and when did you observe this?"
                      value={story.observation}
                      multiline
                    />
                    <LockedClaimField label="When did it fail?" value={story.failedOn} />
                    <LockedClaimField label="Closest failure match" value={story.closestMatch} />
                  </div>
                </div>
              </section>

              <section className="flex flex-col gap-3">
                <h2 className="text-lg font-semibold text-pagination-text">Odometer, job card and BIN</h2>
                <div className="border-claims-management-table-border rounded-lg border bg-white px-5 py-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <LockedClaimField label="Odometer (km)" value={story.odometer} />
                    <LockedClaimField label="Job card number" value={story.jobCard} />
                    <LockedClaimField label="Battery identification number (BIN)" value={story.bin} />
                    <LockedClaimField label="State of health" value={story.stateOfHealth} />
                    <LockedClaimField label="Cell imbalance" value={story.cellImbalance} />
                  </div>
                </div>
              </section>

              <section id="documents" className="flex scroll-mt-4 flex-col gap-3">
                <h2 className="text-lg font-semibold text-pagination-text">Documents</h2>
                {needsDocuments && showRequest && requestBanner ? (
                  <UploadRequiredBanner
                    title={requestBanner.title}
                    description={requestBanner.description}
                    actionLabel={requestBanner.actionLabel}
                    onActionClick={() => setUploadOpen(true)}
                  />
                ) : null}
                <ul className="border-claims-management-table-border overflow-hidden rounded-lg border bg-white">
                  {documents.map((document) => (
                    <li
                      key={document.id}
                      className="border-claims-management-table-border flex items-center justify-between gap-3 border-b px-4 py-3 last:border-b-0"
                    >
                      <p className="min-w-0 truncate text-sm font-semibold text-pagination-text">{document.label}</p>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setPreviewDocument(document.label)}
                        className="h-9 shrink-0 px-4 text-sm font-medium"
                      >
                        Preview
                      </Button>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          ) : (
            <section className="border-claims-management-table-border flex flex-col rounded-lg border bg-white p-6">
              {tab === 'status-timeline' ? (
                <StatusTimeline entries={activity} />
              ) : (
                <CommunicationLog entries={activity} highlightedId={highlightedMessage} />
              )}
            </section>
          )}
        </div>

        <CreateClaimPolicySidebar
          rows={claimantRows}
          divided={false}
          aria-label="Claimant information"
          className={cn(
            CREATE_CLAIM_POLICY_SIDEBAR_CLASS.replace(' lg:w-width-280', ''),
            'h-full min-h-0 w-full max-h-full self-stretch overflow-y-auto py-2 lg:static lg:h-full lg:w-full lg:max-w-[308px] lg:max-h-full',
          )}
        />
      </div>

      <Dialog open={previewDocument != null} onOpenChange={(open) => !open && setPreviewDocument(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{previewDocument}</DialogTitle>
            <DialogDescription>Preview</DialogDescription>
          </DialogHeader>
          {previewDocument ? (
            <div className="border-pagination-border mx-auto flex w-full max-w-sm flex-col gap-3 rounded-md border bg-slate-50 p-5 shadow-xs">
              <p className="text-xs text-pagination-text-muted">
                {readingDocumentPreview(previewDocument)?.page ?? 'Page 1'}
              </p>
              <div className="rounded-md bg-violet-100 px-3 py-2 text-sm text-pagination-text ring-2 ring-violet-400">
                <p>{readingDocumentPreview(previewDocument)?.highlight ?? previewDocument}</p>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={raiseOpen} onOpenChange={setRaiseOpen}>
        <DialogContent
          className="max-w-lg"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            noteRef.current?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>Write to ACKO</DialogTitle>
            <DialogDescription>
              Write to ACKO. After you send it, the note appears in the communication log.
            </DialogDescription>
          </DialogHeader>
          <label className="flex flex-col gap-2 text-sm font-medium text-pagination-text" htmlFor="acko-note">
            Write to ACKO
            <Textarea
              ref={noteRef}
              id="acko-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="What should ACKO know?"
              className="min-h-24"
            />
          </label>
          <DialogFooter className="sm:justify-between">
            <p className="text-sm text-pagination-text-muted">Your note is sent as the dealership. ACKO replies here, usually within 1–2 hours.</p>
            <Button
              type="button"
              disabled={!note.trim()}
              onClick={sendNote}
              className="bg-create-claim-button text-create-claim-button-text hover:bg-create-claim-button-hover h-12 px-4 text-sm font-medium"
            >
              Send note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <UploadDocumentsDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        data={{
          title: 'Upload additional document',
          claimSummary: `Claim ID ${claim.id} | ${claim.customer}`,
        }}
        rows={uploadRows}
        onDocumentRequestedChange={() => undefined}
        onNotesChange={(rowId, value) =>
          setUploadRows((current) =>
            current.map((row) => (row.id === rowId ? { ...row, note: value } : row)),
          )
        }
        onUploadClick={(rowId) => {
          pendingUploadRowId.current = rowId;
          if (!uploadInputRef.current) return;
          uploadInputRef.current.value = '';
          uploadInputRef.current.click();
        }}
        onDeleteClick={(rowId) =>
          setUploadRows((current) =>
            current.map((row) =>
              row.id === rowId
                ? { ...row, isUploaded: false, filename: undefined, state: 'REQUESTED' }
                : row,
            ),
          )
        }
        onAddDocument={() => undefined}
        onSubmit={() => {
          setSubmittedDocs(
            uploadRows
              .filter((row) => row.isUploaded)
              .map((row) => ({
                id: row.id,
                label: formatEnum(row.type),
                date: 'Today',
                note: row.note.trim() || 'Uploaded by the dealership.',
                status: 'Under evaluation' as const,
              })),
          );
          const next = stageAfterDealerAction(claim);
          if (next) setStage(claim.id, next);
          setRequestSent(true);
          setUploadOpen(false);
        }}
      />
      <input
        ref={uploadInputRef}
        type="file"
        className="hidden"
        aria-label="Upload document from your computer"
        onChange={(event) => {
          const file = event.target.files?.[0];
          const rowId = pendingUploadRowId.current;
          event.target.value = '';
          pendingUploadRowId.current = null;
          if (!file || !rowId) return;
          setUploadRows((current) =>
            current.map((row) =>
              row.id === rowId
                ? {
                    ...row,
                    isUploaded: true,
                    filename: file.name,
                    state: 'UPLOADED',
                  }
                : row,
            ),
          );
        }}
      />
    </div>
  );
}
