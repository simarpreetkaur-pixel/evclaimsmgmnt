'use client';

import { PersonaOverview } from '@/features/overview/PersonaOverview';

export type ClaimStatus =
  | 'In review with ACKO'
  | 'With ACKO'
  | 'ACKO needs documents'
  | 'Documents requested'
  | 'Approved · invoice due'
  | 'Upload invoice'
  | 'Invoice due'
  | 'Invoice approved'
  | 'Waiting for payment'
  | 'Paid'
  | 'Payment pending'
  | 'Payment on the way'
  | 'Payment overdue'
  | 'Not covered'
  | 'Not approved'
  | 'Partly approved'
  | 'Partially approved'
  | 'Partially Approved · invoice due'
  | 'Query raised'
  | 'Rejected'
  | 'Claim rejected'
  | 'Claim approved · Invoice due'
  | 'Payment complete'
  | 'Invoice in review'
  | 'Need additional documents'
  | 'Closed'
  | 'Closed · reopenable';

export type ClaimFilter =
  | 'all'
  | 'in-review'
  | 'documents'
  | 'invoice-due'
  | 'payment-pending'
  | 'paid'
  | 'rejected'
  | 'closed'
  | 'partial'
  | 'invoice-review';

export type OngoingClaim = {
  id: string;
  customer: string;
  vehicle: string;
  registration: string;
  raisedOn: string;
  status: ClaimStatus;
  filter: Exclude<ClaimFilter, 'all'>;
};

export const ONGOING_CLAIMS: OngoingClaim[] = [
  {
    id: 'CLM-2026-0812',
    customer: 'Meera Pillai',
    vehicle: 'Ather 450X',
    registration: 'KA 02 EV 4410',
    raisedOn: '26 Sep',
    status: 'ACKO needs documents',
    filter: 'documents',
  },
  {
    id: 'CLM-2026-0819',
    customer: 'Karthik Rao',
    vehicle: 'Ather Rizta Z',
    registration: 'KA 51 EV 7781',
    raisedOn: '7 Oct',
    status: 'ACKO needs documents',
    filter: 'documents',
  },
  {
    id: 'CLM-2026-0866',
    customer: 'Divya Menon',
    vehicle: 'Ather 450X',
    registration: 'KA 03 EV 9021',
    raisedOn: '14 Oct',
    status: 'Approved · invoice due',
    filter: 'invoice-due',
  },
  {
    id: 'CLM-2026-0862',
    customer: 'Ananya Krishnan',
    vehicle: 'Ather 450X Gen 3',
    registration: 'KA 01 EV 1234',
    raisedOn: '29 Sep',
    status: 'Payment pending',
    filter: 'payment-pending',
  },
  {
    id: 'CLM-2026-0871',
    customer: 'Suresh Kumar',
    vehicle: 'Ather Rizta S',
    registration: 'KA 05 EV 3399',
    raisedOn: '19 Oct',
    status: 'In review with ACKO',
    filter: 'in-review',
  },
  {
    id: 'CLM-2026-0859',
    customer: 'Lakshmi Narayan',
    vehicle: 'Ather 450 Apex',
    registration: 'KA 01 EV 8820',
    raisedOn: '22 Sep',
    status: 'Payment complete',
    filter: 'paid',
  },
  {
    id: 'CLM-2026-0851',
    customer: 'Imran Shaikh',
    vehicle: 'Ather 450X',
    registration: 'KA 04 EV 6612',
    raisedOn: '18 Sep',
    status: 'Claim rejected',
    filter: 'rejected',
  },
  {
    id: 'CLM-2026-0833',
    customer: 'Neha Joshi',
    vehicle: 'Ather Rizta Z',
    registration: 'KA 53 EV 1102',
    raisedOn: '2 Sep',
    status: 'Closed',
    filter: 'closed',
  },
];

export const STATUS_CLASS: Record<ClaimStatus, string> = {
  'ACKO needs documents': 'rounded-[6px] border-transparent bg-[rgba(37,99,235,0.1)] text-[#2563eb]',
  'Documents requested': 'rounded-[6px] border-transparent bg-[rgba(37,99,235,0.1)] text-[#2563eb]',
  'Approved · invoice due': 'rounded-[6px] border-transparent bg-[#fef9c3] text-[#a16207]',
  'Upload invoice':
    'border-endorse-policy-badge-warning-border bg-endorse-policy-badge-warning-bg text-endorse-policy-badge-warning-text',
  'Invoice due':
    'border-endorse-policy-badge-warning-border bg-endorse-policy-badge-warning-bg text-endorse-policy-badge-warning-text',
  'Invoice approved': 'border-transparent bg-create-claim-button/10 text-create-claim-button',
  'Waiting for payment': 'border-transparent bg-create-claim-button/10 text-create-claim-button',
  'Not covered':
    'border-endorse-policy-badge-error-border bg-endorse-policy-badge-error-bg text-endorse-policy-badge-error-text',
  'Closed · reopenable':
    'border-endorse-policy-badge-success-border bg-endorse-policy-badge-success-bg text-endorse-policy-badge-success-text',
  'Payment pending': 'rounded-[6px] border-transparent bg-[rgba(139,92,246,0.1)] text-[#8b5cf6]',
  'In review with ACKO': 'rounded-[6px] border-transparent bg-[#f5f5f5] text-[#0a0a0a]',
  'Invoice in review': 'rounded-[6px] border-transparent bg-[#fef9c3] text-[#a16207]',
  'With ACKO': 'rounded-[6px] border-transparent bg-[#f5f5f5] text-[#0a0a0a]',
  'Payment on the way': 'border-transparent bg-create-claim-button/10 text-create-claim-button',
  'Payment overdue':
    'border-endorse-policy-badge-error-border bg-endorse-policy-badge-error-bg text-endorse-policy-badge-error-text',
  'Not approved': 'border-transparent bg-secondary text-pagination-text',
  'Partly approved': 'rounded-[6px] border-transparent bg-[#fef9c3] text-[#a16207]',
  'Partially Approved · invoice due': 'rounded-[6px] border-transparent bg-[#fef9c3] text-[#a16207]',
  'Query raised': 'border-transparent bg-create-claim-button/10 text-create-claim-button',
  Paid: 'border-endorse-policy-badge-success-border bg-endorse-policy-badge-success-bg text-endorse-policy-badge-success-text',
  Rejected:
    'border-endorse-policy-badge-error-border bg-endorse-policy-badge-error-bg text-endorse-policy-badge-error-text',
  Closed: 'rounded-[6px] border-transparent bg-[rgba(20,20,20,0.1)] text-[#1e1e1f]',
  'Need additional documents': 'rounded-[6px] border-transparent bg-[rgba(37,99,235,0.1)] text-[#2563eb]',
  'Claim approved · Invoice due': 'rounded-[6px] border-transparent bg-[#fef9c3] text-[#a16207]',
  'Payment complete': 'rounded-[6px] border-transparent bg-[rgba(21,128,61,0.1)] text-[#15803d]',
  'Claim rejected': 'rounded-[6px] border-transparent bg-[#fee2e2] text-[#991b1b]',
  'Partially approved': 'rounded-[6px] border-transparent bg-[#fef9c3] text-[#a16207]',
};

export const CLAIM_FILTERS: { id: ClaimFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'in-review', label: 'In review with ACKO' },
  { id: 'documents', label: 'ACKO needs documents' },
  { id: 'invoice-due', label: 'Approved · invoice due' },
  { id: 'partial', label: 'Partially Approved · invoice due' },
  { id: 'payment-pending', label: 'Payment pending' },
  { id: 'paid', label: 'Payment complete' },
  { id: 'rejected', label: 'Claim rejected' },
  { id: 'closed', label: 'Closed' },
];

export function DealershipOpsOverview() {
  return <PersonaOverview variant="ops" />;
}
