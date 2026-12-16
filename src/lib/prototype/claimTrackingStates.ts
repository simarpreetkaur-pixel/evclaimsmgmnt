import type { OngoingClaim } from '@/features/overview/DealershipOpsOverview';

export const CLAIM_TRACKING_STATES: OngoingClaim[] = [
  {
    id: 'CLM-TRK-REVIEW',
    customer: 'Suresh Kumar',
    vehicle: 'Ather 450X',
    registration: 'KA 02 EV 2201',
    raisedOn: '19 Nov',
    status: 'In review with ACKO',
    filter: 'in-review',
  },
  {
    id: 'CLM-TRK-DOCS',
    customer: 'Rahul Menon',
    vehicle: 'Ather 450X',
    registration: 'KA 03 AB 2190',
    raisedOn: '16 Nov',
    status: 'ACKO needs documents',
    filter: 'documents',
  },
  {
    id: 'CLM-TRK-INVOICE',
    customer: 'Anita Rao',
    vehicle: 'Ather 450X',
    registration: 'KA 05 CD 4412',
    raisedOn: '9 Nov',
    status: 'Approved · invoice due',
    filter: 'invoice-due',
  },
  {
    id: 'CLM-TRK-PARTIAL',
    customer: 'Farah Khan',
    vehicle: 'Ather 450 Apex',
    registration: 'KA 02 EV 8802',
    raisedOn: '15 Nov',
    status: 'Partially Approved · invoice due',
    filter: 'partial',
  },
  {
    id: 'CLM-TRK-PENDING',
    customer: 'Ananya Krishnan',
    vehicle: 'Ather 450X Gen 3',
    registration: 'KA 01 EV 1234',
    raisedOn: '8 Nov',
    status: 'Payment pending',
    filter: 'payment-pending',
  },
  {
    id: 'CLM-TRK-PAID',
    customer: 'Neha Joshi',
    vehicle: 'Ather Rizta Z',
    registration: 'KA 53 EV 2210',
    raisedOn: '2 Nov',
    status: 'Payment complete',
    filter: 'paid',
  },
  {
    id: 'CLM-TRK-CLOSED',
    customer: 'Leela Krishnan',
    vehicle: 'Ather Rizta',
    registration: 'KA 03 EV 6640',
    raisedOn: '20 Oct',
    status: 'Closed',
    filter: 'closed',
  },
  {
    id: 'CLM-TRK-REJECTED',
    customer: 'Harish Menon',
    vehicle: 'Ather 450X',
    registration: 'KA 04 EV 1188',
    raisedOn: '28 Oct',
    status: 'Claim rejected',
    filter: 'rejected',
  },
];

export const TRACKING_STAGE_ONLY = new Set(['CLM-TRK-REVIEW', 'CLM-TRK-CLOSED']);

export type PrototypeStory = {
  id: string;
  title: string;
  story: string;
};

export const ERROR_CASES: PrototypeStory[] = [
  {
    id: 'error-waiting-on-you',
    title: 'Waiting on you didn’t load',
    story: 'I opened the overview and Waiting on you didn’t load, so I can’t see which claims need a document or an invoice.',
  },
  {
    id: 'error-claims-list',
    title: 'Claims list didn’t load',
    story: 'I opened Claims and the list didn’t load, so I can’t find a claim or see its status.',
  },
  {
    id: 'error-vehicle-search',
    title: 'Vehicle search failed',
    story: 'I searched for a registration number and the search failed, instead of telling me whether the vehicle is covered.',
  },
  {
    id: 'error-submit-claim',
    title: 'Claim didn’t submit',
    story: 'I clicked Submit claim and it didn’t go through, so it never moved to In review with ACKO.',
  },
  {
    id: 'error-document-upload',
    title: 'Document upload failed',
    story: 'I tried to upload a document while raising a claim and it didn’t go through. I need to try again.',
  },
  {
    id: 'error-voice-recording',
    title: 'Voice record didn’t record',
    story: 'I tried to record what the customer said and the voice record didn’t save. I need to try again.',
  },
  {
    id: 'error-claim-page',
    title: 'Claim page didn’t load',
    story: 'I opened a claim from the list and the claim page didn’t load.',
  },
  {
    id: 'error-notifications',
    title: 'ACKO replies didn’t load',
    story: 'I opened the notification bell and ACKO’s replies didn’t load.',
  },
];

export const EDGE_CASES: PrototypeStory[] = [
  {
    id: 'edge-out-of-warranty',
    title: 'Registration 1234 is out of warranty',
    story: 'I searched for registration number 1234, which is out of warranty, so I should not be able to raise a claim.',
  },
  {
    id: 'edge-no-vehicle',
    title: 'Registration is not on a policy',
    story: 'I searched for a registration number that is not on any policy, so there is no vehicle to raise a claim for.',
  },
  {
    id: 'edge-cover-not-started',
    title: 'Cover has not started',
    story: 'I found the vehicle, but the battery failed before the cover start date, so the claim should not start.',
  },
  {
    id: 'edge-open-claim-exists',
    title: 'An open claim already exists',
    story: 'I tried to raise a claim for a battery that already has an open claim.',
  },
  {
    id: 'edge-several-documents',
    title: 'Several documents are still required',
    story: 'ACKO asked for 2 additional documents and a re-upload of the diagnostic report I already sent.',
  },
  {
    id: 'edge-partial-approval',
    title: 'Only part of the repair is covered',
    story: 'The claim is partially approved. ACKO pays the failed cells, the customer pays the rest, and I still need to upload a split invoice.',
  },
  {
    id: 'edge-invoice-in-review',
    title: 'Invoice is already in review',
    story: 'I uploaded the invoice and the claim moved to Invoice in review. I should not be asked to upload it again.',
  },
  {
    id: 'edge-closed-after-inactivity',
    title: 'Claim closed after 30 days',
    story: 'Nothing happened on the claim for 30 days, so it closed. The customer has now come back with the missing documents.',
  },
  {
    id: 'edge-dms-failed',
    title: 'DMS integration failed',
    story: 'DMS integration failed. I need to enter the job card, BIN, and odometer myself.',
  },
  {
    id: 'edge-claim-search-empty',
    title: 'Claim search has no match',
    story: 'I searched the claims list for a customer who is not there, so the list should be empty.',
  },
  {
    id: 'edge-voice-recorded',
    title: 'One voice record is already recorded',
    story: 'I recorded what the customer said. I can listen to it, record again to replace it, or delete it.',
  },
  {
    id: 'edge-impact-damage',
    title: 'Damage is outside the battery warranty',
    story: 'The casing is physically damaged. The battery warranty covers cell failure, not impact, so the claim is rejected and the customer pays.',
  },
];
