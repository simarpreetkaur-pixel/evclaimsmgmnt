export type PrototypeCaseDestination = {
  path: 'overview' | 'claims-management' | 'create-claim' | 'claim-details';
  query: string;
  dms?: 'none';
  invoiceInReview?: boolean;
};

export function prototypeCaseDestination(caseId: string): PrototypeCaseDestination {
  switch (caseId) {
    case 'error-waiting-on-you':
    case 'error-notifications':
      return { path: 'overview', query: `case=${caseId}` };
    case 'error-claims-list':
    case 'edge-claim-search-empty':
      return { path: 'claims-management', query: `case=${caseId}` };
    case 'error-vehicle-search':
    case 'error-submit-claim':
    case 'error-document-upload':
    case 'error-voice-recording':
    case 'edge-voice-recorded':
    case 'edge-out-of-warranty':
    case 'edge-no-vehicle':
    case 'edge-cover-not-started':
    case 'edge-open-claim-exists':
    case 'edge-dms-failed':
      return {
        path: 'create-claim',
        query: `case=${caseId}`,
        dms: caseId === 'edge-dms-failed' ? 'none' : undefined,
      };
    case 'error-claim-page':
      return { path: 'claim-details', query: `claimNumber=CLM-10418&case=${caseId}` };
    case 'edge-several-documents':
      return { path: 'claim-details', query: `claimNumber=CLM-10490&case=${caseId}` };
    case 'edge-partial-approval':
      return { path: 'claim-details', query: `claimNumber=CLM-TRK-PARTIAL&case=${caseId}` };
    case 'edge-invoice-in-review':
      return {
        path: 'claim-details',
        query: `claimNumber=CLM-10483&case=${caseId}`,
        invoiceInReview: true,
      };
    case 'edge-closed-after-inactivity':
      return { path: 'claim-details', query: `claimNumber=CLM-TRK-CLOSED&case=${caseId}` };
    case 'edge-impact-damage':
      return { path: 'claim-details', query: `claimNumber=CLM-TRK-REJECTED&case=${caseId}` };
    default:
      return { path: 'overview', query: `case=${caseId}` };
  }
}
