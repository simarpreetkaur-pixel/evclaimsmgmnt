'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';

import { RegionFailure } from '@/components/molecules/SituationState';
import { Button } from '@/components/ui/button';
import { useDataSource } from '@/lib/hooks/useDataSourceUrlState';
import { useDmsIntegrated } from '@/lib/prototype/dmsSimulation';
import { appendSourceQueryParam } from '@/lib/utils/dataSource.utils';

import { AppImage } from '@/components/atoms/AppImage';
import ErrorCard from '@/components/molecules/ErrorCard';
import PolicySearchBar from '@/components/molecules/PolicySearchBar';

const MATCHED_VEHICLE_QUERIES = [
  '1233',
  'KA 03 AB 2190',
  'KA 02 EV 1233',
  'MD626AM12R1A1233',
  'ATH-BAT-1233',
  '98450 11233',
];
const OUT_OF_WARRANTY_QUERY = '1234';
const VEHICLE_SEARCH_PLACEHOLDER =
  'Registration number, VIN, policy number, or customer mobile number';

function searchKey(value: string) {
  return value.replace(/[\s-]/g, '').toLowerCase();
}
const FIND_VEHICLE_DELAY_MS = 2500;
const DEMO_SEARCH_QUERY = '1233';
const DEMO_TYPE_INTERVAL_MS = 120;

export const MATCHED_VEHICLE_DETAILS = [
  { label: 'Name', value: 'Rahul Menon' },
  { label: 'Vehicle', value: 'Ather 450X' },
  { label: 'VIN', value: 'MD626AM12R1A1233' },
  { label: 'Policy', value: 'ATH-BAT-1233' },
  { label: 'Plan', value: 'Battery extended warranty' },
  { label: 'Cover start date', value: '14 Mar 2025' },
  { label: 'Coverage', value: 'Battery' },
];

const OUT_OF_WARRANTY_DETAILS = [
  { label: 'Name', value: 'Meera Iyer' },
  { label: 'Vehicle', value: 'Ather 450X' },
  { label: 'VIN', value: 'MD626AM12R1A1234' },
  { label: 'Policy', value: 'ATH-BAT-1234' },
  { label: 'Plan', value: 'Battery extended warranty' },
  { label: 'Cover start date', value: '18 Feb 2022' },
  { label: 'Cover end date', value: '17 Feb 2024' },
  { label: 'Coverage', value: 'Battery' },
];

export const DMS_VEHICLE_DETAILS = [
  { label: 'Vehicle sale date', value: '02 Jan 2025' },
  { label: 'Battery identification number (BIN)', value: 'ATH-BIN-450X-1233' },
  { label: 'Battery fitment date', value: '02 Jan 2025' },
  { label: 'Battery generation', value: 'Gen 2' },
  { label: 'Service history', value: '11 visits' },
];

export function claimVehicleDetails(includeDms: boolean) {
  return includeDms ? [...MATCHED_VEHICLE_DETAILS, ...DMS_VEHICLE_DETAILS] : MATCHED_VEHICLE_DETAILS;
}

type CreateClaimFindVehicleStepProps = {
  onContinue?: () => void;
  onMatchedChange?: (matched: boolean) => void;
};

export function CreateClaimFindVehicleStep({
  onContinue,
  onMatchedChange,
}: CreateClaimFindVehicleStepProps) {
  const dms = useDmsIntegrated();
  const { partner } = useParams<{ partner: string }>();
  const source = useDataSource();
  const caseId = useSearchParams().get('case');
  const [caseCleared, setCaseCleared] = useState(false);
  const scenario = caseCleared ? null : caseId;
  const [searchQuery, setSearchQuery] = useState('');
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [searching, setSearching] = useState(false);
  const [matched, setMatched] = useState(false);
  const [outOfWarranty, setOutOfWarranty] = useState(false);
  const searchTimer = useRef<number | null>(null);
  const typingTimer = useRef<number | null>(null);
  const queryRef = useRef(searchQuery);
  queryRef.current = searchQuery;

  useEffect(() => {
    return () => {
      if (searchTimer.current != null) {
        window.clearTimeout(searchTimer.current);
      }
      if (typingTimer.current != null) {
        window.clearInterval(typingTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    onMatchedChange?.(matched);
  }, [matched, onMatchedChange]);

  useEffect(() => {
    setCaseCleared(false);
  }, [caseId]);

  useEffect(() => {
    if (scenario === 'error-vehicle-search' || scenario === 'edge-cover-not-started' || scenario === 'edge-open-claim-exists') {
      setSearchQuery('KA 03 AB 2190');
    }
    if (scenario === 'edge-out-of-warranty') setSearchQuery('1234');
    if (scenario === 'edge-no-vehicle') setSearchQuery('KA 99 ZZ 0000');
    if (scenario === 'edge-dms-failed') {
      setSearchQuery('KA 03 AB 2190');
      setMatched(true);
      setSearchAttempted(true);
    }
  }, [scenario]);

  const stopDemoTyping = () => {
    if (typingTimer.current != null) {
      window.clearInterval(typingTimer.current);
      typingTimer.current = null;
    }
  };

  const typeDemoQuery = () => {
    if (scenario || queryRef.current.trim() || typingTimer.current != null) return;
    let index = 0;
    typingTimer.current = window.setInterval(() => {
      index += 1;
      setSearchQuery(DEMO_SEARCH_QUERY.slice(0, index));
      if (index >= DEMO_SEARCH_QUERY.length) stopDemoTyping();
    }, DEMO_TYPE_INTERVAL_MS);
  };

  const clearSearchTimer = () => {
    if (searchTimer.current != null) {
      window.clearTimeout(searchTimer.current);
      searchTimer.current = null;
    }
  };

  const runSearch = (query: string) => {
    const value = query.trim();
    clearSearchTimer();
    if (!value) {
      setSearching(false);
      setSearchAttempted(false);
      setMatched(false);
      setOutOfWarranty(false);
      return;
    }
    setSearching(true);
    setSearchAttempted(false);
    setMatched(false);
    setOutOfWarranty(false);
    const key = searchKey(value);
    searchTimer.current = window.setTimeout(() => {
      setSearching(false);
      setSearchAttempted(true);
      setMatched(MATCHED_VEHICLE_QUERIES.some((query) => searchKey(query) === key));
      setOutOfWarranty(key === searchKey(OUT_OF_WARRANTY_QUERY));
    }, FIND_VEHICLE_DELAY_MS);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex h-12 shrink-0 items-center gap-4">
        <PolicySearchBar
          showFilter={false}
          query={searchQuery}
          onFocus={typeDemoQuery}
          onQueryChange={(value) => {
            stopDemoTyping();
            setSearchQuery(value);
            if (!value.trim()) {
              clearSearchTimer();
              setSearching(false);
              setSearchAttempted(false);
              setMatched(false);
              setOutOfWarranty(false);
            }
          }}
          onSearch={() => runSearch(searchQuery)}
          className="h-12 min-w-0 flex-1"
          inputPlaceholder={VEHICLE_SEARCH_PLACEHOLDER}
          inputAriaLabel={VEHICLE_SEARCH_PLACEHOLDER}
        />
        {!matched ? (
          <Button
            type="button"
            disabled={!searchQuery.trim() || searching}
            onClick={() => runSearch(searchQuery)}
            className="bg-create-claim-button text-create-claim-button-text hover:bg-create-claim-button-hover shadow-create-claim-button h-12 shrink-0 px-4 text-sm font-medium"
          >
            Find my vehicle
          </Button>
        ) : null}
      </div>
      <div className="border-claims-management-table-border rounded-claims-management-table bg-card overflow-hidden border">
        {scenario === 'error-vehicle-search' ? (
          <RegionFailure
            title="Vehicle search failed"
            description="The search did not finish, so you can’t tell whether this registration is covered."
            onRetry={() => {
              setCaseCleared(true);
              runSearch('KA 03 AB 2190');
            }}
          />
        ) : null}
        {scenario === 'edge-out-of-warranty' ? (
          <VehicleOutcome
            title="Out of warranty"
            body="Cover ended on 17 Feb 2024. A claim cannot be raised for registration 1234."
            details={OUT_OF_WARRANTY_DETAILS}
          />
        ) : null}
        {scenario === 'edge-no-vehicle' ? (
          <div className="flex h-[40vh] justify-center">
            <ErrorCard
              title={'No results found for "KA 99 ZZ 0000"'}
              className="border-none shadow-none"
            />
          </div>
        ) : null}
        {scenario === 'edge-cover-not-started' ? (
          <VehicleOutcome
            title="Cover has not started"
            body="The battery failed on 2 Mar 2025. Cover starts on 14 Mar 2025, so this claim cannot start."
            details={[
              ...MATCHED_VEHICLE_DETAILS,
              { label: 'Failed on', value: '2 Mar 2025' },
            ]}
          />
        ) : null}
        {scenario === 'edge-open-claim-exists' ? (
          <VehicleOutcome
            title="An open claim already exists"
            body="CLM-10490 is already open for this battery. Continue on that claim instead of raising a new one."
            details={MATCHED_VEHICLE_DETAILS}
            actionHref={appendSourceQueryParam(
              `/${partner}/dashboard/claim-details`,
              'claimNumber=CLM-10490',
              source,
            )}
            actionLabel="Open the existing claim"
          />
        ) : null}
        {!scenario && searching ? (
          <div className="flex h-[40vh] flex-col items-center justify-center gap-3 text-sm text-pagination-text-muted" role="status">
            <Loader2 className="size-5 animate-spin" aria-hidden />
            {dms ? 'Fetching vehicle and service data…' : 'Finding your vehicle…'}
          </div>
        ) : null}

        {outOfWarranty ? (
          <div className="flex flex-col">
            <div
              className="border-claims-management-table-border border-b bg-amber-50 px-6 py-4"
              role="status"
            >
              <p className="text-sm font-semibold text-pagination-text">Out of warranty</p>
              <p className="mt-1 text-sm text-pagination-text-muted">
                Cover ended on 17 Feb 2024. A claim cannot be raised for this vehicle.
              </p>
            </div>
            <dl className="grid gap-x-10 gap-y-5 px-6 py-6 sm:grid-cols-2">
              {OUT_OF_WARRANTY_DETAILS.map((field) => (
                <div key={field.label} className="flex flex-col gap-1">
                  <dt className="text-sm text-pagination-text-muted">{field.label}</dt>
                  <dd className="text-sm font-medium text-pagination-text">{field.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}

        {matched ? (
          <div className="flex flex-col">
            <dl className="grid gap-x-10 gap-y-5 px-6 py-6 sm:grid-cols-2">
              {MATCHED_VEHICLE_DETAILS.map((field) => (
                <div key={field.label} className="flex flex-col gap-1">
                  <dt className="text-sm text-pagination-text-muted">{field.label}</dt>
                  <dd className="text-sm font-medium text-pagination-text">{field.value}</dd>
                </div>
              ))}
            </dl>
            {scenario === 'edge-dms-failed' ? (
              <div className="border-claims-management-table-border border-t px-6 py-4">
                <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm" role="alert">
                  <p className="font-medium text-pagination-text">DMS integration error</p>
                  <p className="text-pagination-text-muted">
                    DMS integration failed. Enter the job card, BIN, and odometer yourself.
                  </p>
                </div>
              </div>
            ) : dms ? (
              <div className="border-claims-management-table-border border-t px-6 py-4">
                <div className="flex items-start gap-3 rounded-md bg-secondary/50 px-4 py-3">
                  <div className="text-sm">
                    <p className="font-medium text-pagination-text">DMS connected</p>
                    <p className="text-pagination-text-muted">
                      Job card and battery identification number are filled from the documents. Enter the odometer yourself.
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {!scenario && !searching && !searchAttempted && !matched && !outOfWarranty ? (
          <div className="flex h-[40vh] flex-col items-center justify-center gap-4 text-sm text-pagination-text-muted">
            <AppImage src="/images/table-icon.svg" alt="Table" width={64} height={64} />
            {'Policy details will appear here '}
          </div>
        ) : null}

        {!scenario && searchAttempted && !matched && !outOfWarranty ? (
          <div className="flex h-[40vh] justify-center">
            <ErrorCard
              title={`No results found for "${searchQuery.trim()}"`}
              className="border-none shadow-none"
            />
          </div>
        ) : null}
      </div>
      {matched ? (
        <div className="flex justify-end">
          <Button
            type="button"
            onClick={onContinue}
            className="bg-create-claim-button text-create-claim-button-text hover:bg-create-claim-button-hover shadow-create-claim-button h-12 gap-2 px-4 text-sm font-medium"
          >
            Raise claim
            <ArrowRight className="size-4" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function VehicleOutcome({
  title,
  body,
  details,
  actionHref,
  actionLabel,
}: {
  title: string;
  body: string;
  details: { label: string; value: string }[];
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col">
      <div className="border-claims-management-table-border border-b bg-amber-50 px-6 py-4" role="status">
        <p className="text-sm font-semibold text-pagination-text">{title}</p>
        <p className="mt-1 text-sm text-pagination-text-muted">{body}</p>
      </div>
      <dl className="grid gap-x-10 gap-y-5 px-6 py-6 sm:grid-cols-2">
        {details.map((field) => (
          <div key={`${field.label}-${field.value}`} className="flex flex-col gap-1">
            <dt className="text-sm text-pagination-text-muted">{field.label}</dt>
            <dd className="text-sm font-medium text-pagination-text">{field.value}</dd>
          </div>
        ))}
      </dl>
      {actionHref && actionLabel ? (
        <div className="border-claims-management-table-border flex justify-end border-t px-6 py-4">
          <Button asChild variant="outline" className="h-9 rounded-[6px] px-4">
            <Link href={actionHref}>{actionLabel}</Link>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
