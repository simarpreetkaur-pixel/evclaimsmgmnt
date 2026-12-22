'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';

import { RegionFailure } from '@/components/molecules/SituationState';
import { Badge } from '@/components/ui/badge';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CLOSED_CLAIMS, OPEN_CLAIMS, type ClaimBucket, type ClaimRow } from '@/features/overview/overviewContent';
import { useDataSource } from '@/lib/hooks/useDataSourceUrlState';
import { useClaimStageStore } from '@/lib/prototype/claimStages';
import { useRaisedClaimsStore } from '@/lib/prototype/raisedClaims';
import { PROTOTYPE_MODE } from '@/lib/prototype/session';
import {
  getHeaderConfigMetrics,
  rotateAndSlice,
  useHeaderConfigStore,
} from '@/lib/store/headerConfig.store';
import type { DataSource } from '@/lib/constants/global.constants';
import { appendSourceQueryParam } from '@/lib/utils/dataSource.utils';
import { cn } from '@/lib/utils';

const BADGE_CLASS: Record<string, string> = {
  'ACKO needs documents': 'rounded-[6px] border-transparent bg-[rgba(37,99,235,0.1)] text-[#2563eb]',
  'Approved · invoice due': 'rounded-[6px] border-transparent bg-[#fef9c3] text-[#a16207]',
  'Partially Approved · invoice due': 'rounded-[6px] border-transparent bg-[#fef9c3] text-[#a16207]',
  'Upload invoice':
    'border-endorse-policy-badge-warning-border bg-endorse-policy-badge-warning-bg text-endorse-policy-badge-warning-text',
  'Invoice approved': 'border-transparent bg-create-claim-button/10 text-create-claim-button',
  'Waiting for payment': 'border-transparent bg-create-claim-button/10 text-create-claim-button',
  'With ACKO': 'border-transparent bg-secondary text-pagination-text',
  'Not covered':
    'border-endorse-policy-badge-error-border bg-endorse-policy-badge-error-bg text-endorse-policy-badge-error-text',
  'Query raised': 'border-transparent bg-create-claim-button/10 text-create-claim-button',
  Paid: 'border-endorse-policy-badge-success-border bg-endorse-policy-badge-success-bg text-endorse-policy-badge-success-text',
  'Need additional documents': 'rounded-[6px] border-transparent bg-[rgba(37,99,235,0.1)] text-[#2563eb]',
  'Claim approved · Invoice due': 'rounded-[6px] border-transparent bg-[#fef9c3] text-[#a16207]',
  'Payment pending': 'rounded-[6px] border-transparent bg-[rgba(139,92,246,0.1)] text-[#8b5cf6]',
  'Payment complete': 'rounded-[6px] border-transparent bg-[rgba(21,128,61,0.1)] text-[#15803d]',
  'Claim rejected': 'rounded-[6px] border-transparent bg-[#fee2e2] text-[#991b1b]',
  'Partially approved': 'rounded-[6px] border-transparent bg-[#fef9c3] text-[#a16207]',
  'In review with ACKO': 'rounded-[6px] border-transparent bg-[#f5f5f5] text-[#0a0a0a]',
  'Invoice in review': 'rounded-[6px] border-transparent bg-[#fef9c3] text-[#a16207]',
  Closed: 'rounded-[6px] border-transparent bg-[rgba(20,20,20,0.1)] text-[#1e1e1f]',
  'Closed · reopenable':
    'border-endorse-policy-badge-success-border bg-endorse-policy-badge-success-bg text-endorse-policy-badge-success-text',
};

const CLAIM_TABS: { id: ClaimBucket | 'open'; label: string }[] = [
  { id: 'open', label: 'All open' },
  { id: 'waiting', label: 'Waiting on you' },
  { id: 'acko', label: 'With ACKO' },
  { id: 'payment', label: 'Payment' },
  { id: 'closed', label: 'Closed' },
];

export function OngoingClaimsSection() {
  const { partner } = useParams<{ partner: string }>();
  const currentSource = useDataSource();
  const selectedDealershipId = useHeaderConfigStore((state) => state.selectedDealershipId);
  const selectedPartnerIds = useHeaderConfigStore((state) => state.selectedPartnerIds);
  const selectedProductIds = useHeaderConfigStore((state) => state.selectedProductIds);
  const headerMetrics = getHeaderConfigMetrics(
    selectedDealershipId,
    selectedPartnerIds,
    selectedProductIds,
  );
  const raisedClaims = useRaisedClaimsStore((state) => state.claims);
  const hydrateRaisedClaims = useRaisedClaimsStore((state) => state.hydrate);
  const stages = useClaimStageStore((state) => state.stages);
  const hydrateStages = useClaimStageStore((state) => state.hydrate);
  const [claimFilter, setClaimFilter] = useState<ClaimBucket | 'open'>('open');
  const caseId = useSearchParams().get('case');
  const [listRetried, setListRetried] = useState(false);
  const [query, setQuery] = useState('');
  const listFailed = caseId === 'error-claims-list' && !listRetried;

  useEffect(() => {
    hydrateRaisedClaims();
    hydrateStages();
  }, [hydrateRaisedClaims, hydrateStages]);

  useEffect(() => {
    setListRetried(false);
    if (caseId === 'edge-claim-search-empty') setQuery('Zzzz');
  }, [caseId]);

  const raisedRows: ClaimRow[] = raisedClaims
    .filter((claim) => !OPEN_CLAIMS.some((row) => row.id === claim.id))
    .map((claim) => ({
      id: claim.id,
      customer: claim.customer,
      vehicle: `${claim.vehicle} · ${claim.registration}`,
      raised: claim.raisedOn,
      status: 'In review with ACKO',
      actor: 'ACKO' as const,
      next: 'In review',
      bucket: 'acko' as const,
    }));
  const scopedOpenClaims = PROTOTYPE_MODE
    ? rotateAndSlice(OPEN_CLAIMS, headerMetrics.rotation, headerMetrics.openClaimsLimit)
    : OPEN_CLAIMS;
  const openClaims = [...raisedRows, ...scopedOpenClaims].map((claim) => {
    const stage = stages[claim.id];
    if (!stage) return claim;
    if (stage.filter === 'in-review' || stage.filter === 'invoice-review') {
      return {
        ...claim,
        status: stage.status,
        actor: 'ACKO' as const,
        next: stage.filter === 'invoice-review' ? 'Invoice in review' : 'In review',
        bucket: 'acko' as const,
      };
    }
    return { ...claim, status: stage.status };
  });
  const claims = [...openClaims, ...CLOSED_CLAIMS];
  const search = query.trim().toLowerCase();
  const visibleClaims = claims.filter((claim) => {
    const inTab = claimFilter === 'open' ? claim.bucket !== 'closed' : claim.bucket === claimFilter;
    if (!inTab) return false;
    if (!search) return true;
    return [claim.id, claim.customer, claim.vehicle, claim.raised, claim.status].some((value) =>
      value.toLowerCase().includes(search),
    );
  });
  const claimCounts = useMemo(
    () => ({
      open: openClaims.length,
      waiting: openClaims.filter((claim) => claim.bucket === 'waiting').length,
      acko: openClaims.filter((claim) => claim.bucket === 'acko').length,
      payment: openClaims.filter((claim) => claim.bucket === 'payment').length,
      closed: CLOSED_CLAIMS.length,
    }),
    [openClaims],
  );

  if (listFailed) {
    return (
      <section className="border-claims-management-table-border rounded-lg border bg-white">
        <RegionFailure
          title="Claims didn’t load"
          description="The page is available. The claim list failed to load, so you can’t find a claim or see its status."
          onRetry={() => setListRetried(true)}
        />
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <InputGroup>
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by claim, customer, or vehicle"
          aria-label="Search claims"
        />
      </InputGroup>
      <div className="border-claims-table-border flex gap-1 overflow-x-auto border-b">
        {CLAIM_TABS.map((tab) => {
          const selected = claimFilter === tab.id;
          const count = claimCounts[tab.id];
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setClaimFilter(tab.id)}
              className={cn(
                'flex h-10 shrink-0 items-center gap-2 border-b-2 px-3 text-sm',
                selected
                  ? 'border-create-claim-button text-create-claim-button'
                  : 'text-pagination-text-muted border-transparent',
              )}
            >
              {tab.label}
              {tab.id === 'closed' ? null : (
                <span
                  className={cn(
                    'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-medium',
                    selected ? 'bg-create-claim-button text-white' : 'bg-secondary text-pagination-text',
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="border-claims-management-table-border rounded-claims-management-table overflow-hidden border bg-white">
        <Table>
          <TableHeader className="bg-claims-management-table-header-bg">
            <TableRow className="border-claims-table-border h-10 hover:bg-transparent">
              <TableHead className="pl-6">Claim</TableHead>
              <TableHead>Customer and vehicle</TableHead>
              <TableHead>Raised</TableHead>
              <TableHead className="pr-6">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleClaims.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4} className="text-pagination-text-muted h-14 pl-6 text-sm">
                  No claims match this search.
                </TableCell>
              </TableRow>
            ) : null}
            {visibleClaims.map((claim) => (
              <TableRow key={claim.id} className="border-claims-management-table-border h-14 hover:bg-transparent">
                <TableCell className="pl-6">
                  <Link
                    href={claimHref(partner, claim.id, currentSource)}
                    className="text-claims-management-table-link text-sm font-medium"
                  >
                    {claim.id}
                  </Link>
                </TableCell>
                <TableCell>
                  <p className="text-sm font-medium text-pagination-text">{claim.customer}</p>
                  <p className="text-sm text-pagination-text-muted">{claim.vehicle}</p>
                </TableCell>
                <TableCell className="text-sm text-pagination-text">{claim.raised}</TableCell>
                <TableCell className="pr-6">
                  <Badge className={cn('border px-2 py-0.5 text-xs font-medium', BADGE_CLASS[claim.status])}>
                    {claim.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

function claimHref(partner: string, claimNumber: string, source: DataSource) {
  return appendSourceQueryParam(
    `/${partner}/dashboard/claim-details`,
    `claimNumber=${encodeURIComponent(claimNumber)}`,
    source,
  );
}
