'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Search, X } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
import { useRaisedClaimsStore } from '@/lib/prototype/raisedClaims';
import type { DataSource } from '@/lib/constants/global.constants';
import { appendSourceQueryParam } from '@/lib/utils/dataSource.utils';
import { cn } from '@/lib/utils';

const BADGE_CLASS: Record<string, string> = {
  'ACKO needs documents':
    'border-endorse-policy-badge-error-border bg-endorse-policy-badge-error-bg text-endorse-policy-badge-error-text',
  'Approved · invoice due':
    'border-endorse-policy-badge-warning-border bg-endorse-policy-badge-warning-bg text-endorse-policy-badge-warning-text',
  'Upload invoice':
    'border-endorse-policy-badge-warning-border bg-endorse-policy-badge-warning-bg text-endorse-policy-badge-warning-text',
  'Invoice approved': 'border-transparent bg-create-claim-button/10 text-create-claim-button',
  'Waiting for payment': 'border-transparent bg-create-claim-button/10 text-create-claim-button',
  'With ACKO': 'border-transparent bg-secondary text-pagination-text',
  'Not covered':
    'border-endorse-policy-badge-error-border bg-endorse-policy-badge-error-bg text-endorse-policy-badge-error-text',
  'Query raised': 'border-transparent bg-create-claim-button/10 text-create-claim-button',
  Paid: 'border-endorse-policy-badge-success-border bg-endorse-policy-badge-success-bg text-endorse-policy-badge-success-text',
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

function claimRegistration(vehicle: string) {
  const separator = ' · ';
  const index = vehicle.lastIndexOf(separator);
  return index === -1 ? '' : vehicle.slice(index + separator.length);
}

function compact(value: string) {
  return value.toLowerCase().replace(/[\s-]/g, '');
}

function matchesClaimSearch(claim: ClaimRow, query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return true;
  }

  const folded = compact(normalized);
  const registration = claimRegistration(claim.vehicle).toLowerCase();
  return (
    claim.id.toLowerCase().includes(normalized) ||
    compact(claim.id).includes(folded) ||
    claim.customer.toLowerCase().includes(normalized) ||
    registration.includes(normalized) ||
    compact(registration).includes(folded)
  );
}

export function OngoingClaimsSection() {
  const { partner } = useParams<{ partner: string }>();
  const currentSource = useDataSource();
  const raisedClaims = useRaisedClaimsStore((state) => state.claims);
  const hydrateRaisedClaims = useRaisedClaimsStore((state) => state.hydrate);
  const [claimFilter, setClaimFilter] = useState<ClaimBucket | 'open'>('open');
  const [query, setQuery] = useState('');

  useEffect(() => {
    hydrateRaisedClaims();
  }, [hydrateRaisedClaims]);

  const claims = useMemo<ClaimRow[]>(() => {
    const raisedRows = raisedClaims
      .filter((claim) => !OPEN_CLAIMS.some((row) => row.id === claim.id))
      .map((claim) => ({
        id: claim.id,
        customer: claim.customer,
        vehicle: `${claim.vehicle} · ${claim.registration}`,
        raised: claim.raisedOn,
        status: 'With ACKO',
        actor: 'ACKO' as const,
        next: 'In review',
        bucket: 'acko' as const,
      }));
    return [...raisedRows, ...OPEN_CLAIMS, ...CLOSED_CLAIMS];
  }, [raisedClaims]);
  const searchedClaims = useMemo(
    () => claims.filter((claim) => matchesClaimSearch(claim, query)),
    [claims, query],
  );
  const visibleClaims = searchedClaims.filter((claim) =>
    claimFilter === 'open' ? claim.bucket !== 'closed' : claim.bucket === claimFilter,
  );
  const hasQuery = query.trim().length > 0;
  const claimCounts = useMemo(
    () => ({
      open: searchedClaims.filter((claim) => claim.bucket !== 'closed').length,
      waiting: searchedClaims.filter((claim) => claim.bucket === 'waiting').length,
      acko: searchedClaims.filter((claim) => claim.bucket === 'acko').length,
      payment: searchedClaims.filter((claim) => claim.bucket === 'payment').length,
      closed: searchedClaims.filter((claim) => claim.bucket === 'closed').length,
    }),
    [searchedClaims],
  );

  return (
    <section className="flex flex-col gap-3">
      <div className="relative w-full sm:max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-pagination-text-muted"
          aria-hidden
        />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by registration, customer, or claim ID"
          aria-label="Search claims"
          className="h-9 bg-white pr-9 pl-9"
        />
        {hasQuery ? (
          <button
            type="button"
            aria-label="Clear search"
            className="absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-sm text-pagination-text-muted"
            onClick={() => setQuery('')}
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : null}
      </div>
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
              {tab.id === 'closed' && !hasQuery ? null : (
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
                <TableCell colSpan={4} className="h-24 text-center text-sm text-pagination-text-muted">
                  {hasQuery && searchedClaims.length > 0
                    ? 'No claims match in this view. Check the other statuses.'
                    : hasQuery
                      ? 'No claims match this search.'
                      : 'No claims in this view.'}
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
