'use client';

import LabeledSelect from '../molecules/LabeledSelect';
import { usePartnerStore } from '@/lib/store/partner.store';
import { AppImage } from '../atoms/AppImage';
import { usePartnerConfig } from '@/lib/hooks/usePartnerConfig';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { DETAILS_ROUTES } from '@/lib/constants/global.constants';
import { appendSourceQueryParam, getDataSourceFromSearch } from '@/lib/utils/dataSource.utils';
import { useSegmentPartnerBase } from '@/lib/hooks/useSegmentPartnerBase';
import { getSegmentPageContextFromPathname } from '@/lib/segment/pageContext';
import { trackGlobalPartnerFilterChange } from '@/lib/segment/track/navigation';
import { usePartnersQuery } from '@/lib/query/partnerConfig.queries';
import {
  getPartnerApiLogoUrl,
  getPartnerMeta,
  PARTNER_META,
} from '@/lib/constants/partnerMeta.constants';
import { BrandCheckboxSelect } from '@/components/molecules/BrandCheckboxSelect';
import { DealershipWorkspaceSelect } from '@/components/molecules/DealershipWorkspaceSelect';
import { HeaderCheckboxSelect } from '@/components/molecules/HeaderCheckboxSelect';
import { PortfolioScopeSelect } from '@/components/molecules/PortfolioScopeSelect';
import { usePortfolioSelectionStore } from '@/lib/prototype/customers';
import { getPrototypeEmail, getPrototypePersona, PROTOTYPE_MODE, type PrototypePersona } from '@/lib/prototype/session';
import {
  dealershipHasProductFilter,
  getHeaderDealershipPartnerIds,
  HEADER_PARTNER_OPTIONS,
  HEADER_PRODUCT_OPTIONS,
  useHeaderConfigStore,
} from '@/lib/store/headerConfig.store';
import { useUserProfileStore } from '@/lib/store/userProfile.store';
import { ClaimNotifications } from './ClaimNotifications';
import { withBasePath } from '@/lib/utils/basePath';

export function HeaderBar() {
  const {
    partnerId,
    partnerOptions,
    setPartnerId,
    setLob,
    setLobOptions,
    setProductOptions,
    setProductIds,
  } = usePartnerStore();
  usePartnerConfig();
  const { data: partnersData } = usePartnersQuery();
  const pathname = usePathname();
  const segmentBase = useSegmentPartnerBase();
  const segmentBaseRef = useRef(segmentBase);

  useEffect(() => {
    segmentBaseRef.current = segmentBase;
  }, [segmentBase]);

  useEffect(() => {
    const dealerships = partnersData?.partners;
    if (!dealerships?.length || !pathname) {
      return;
    }

    const segments = pathname.split('/').filter(Boolean);
    const routeDealership = segments[0];
    if (!routeDealership || dealerships.some((dealership) => dealership.id === routeDealership)) {
      return;
    }

    segments[0] = dealerships[0].id;
    window.location.assign(withBasePath(`/${segments.join('/')}`));
  }, [partnersData, pathname]);

  const pageContext = () => getSegmentPageContextFromPathname(pathname);

  const handlePartnerChange = (newPartnerId: string) => {
    trackGlobalPartnerFilterChange(segmentBaseRef.current, {
      ...pageContext(),
      value: newPartnerId,
    });
    setLob('');
    setLobOptions([]);
    setProductOptions([]);
    setProductIds([]);
    setPartnerId(newPartnerId);
    let targetPath = `/${newPartnerId}/dashboard/overview`;
    if (pathname) {
      const segments = pathname.split('/').filter(Boolean);
      if (segments.length > 0) {
        const isDetailsRoute = segments.some((segment) =>
          DETAILS_ROUTES.includes(segment as (typeof DETAILS_ROUTES)[number]),
        );
        if (!isDetailsRoute) {
          segments[0] = newPartnerId;
          targetPath = `/${segments.join('/')}`;
        }
      }
    }
    window.location.assign(
      withBasePath(
        appendSourceQueryParam(
          targetPath,
          window.location.search,
          getDataSourceFromSearch(window.location.search),
        ),
      ),
    );
  };

  const selectedPartner = partnersData?.partners.find((partner) => partner.id === partnerId);
  const fallbackIconSrc = PARTNER_META[partnerId]?.iconSrc;
  const partnerMeta = getPartnerMeta(partnerId, getPartnerApiLogoUrl(selectedPartner));
  const activePartnerName =
    selectedPartner?.display_name?.trim() ||
    selectedPartner?.displayName?.trim() ||
    partnerOptions.find((option) => option.value === partnerId)?.label ||
    partnerMeta.name;
  const activePartnerIconSrc = partnerMeta.iconSrc;
  const isAtherDealership = partnerId.startsWith('ather_');
  const userProfile = useUserProfileStore((state) => state.userProfile);
  const superView = usePortfolioSelectionStore((state) => state.superView);
  const [persona, setPersona] = useState<PrototypePersona | null>(null);
  const [logoSrc, setLogoSrc] = useState(activePartnerIconSrc);
  const {
    selectedDealershipId,
    selectedPartnerIds,
    selectedProductIds,
    setSelectedDealershipId,
    setSelectedPartnerIds,
    setSelectedProductIds,
  } = useHeaderConfigStore();
  const activePartnerIds = getHeaderDealershipPartnerIds(selectedDealershipId);
  const availablePartnerOptions = HEADER_PARTNER_OPTIONS.filter((option) =>
    activePartnerIds.includes(option.id),
  );
  const showProductFilter = dealershipHasProductFilter(selectedDealershipId);
  const isPortfolioView = persona === 'kam' || (persona === 'super' && superView === 'portfolio');
  const showDummyConfigHeader = PROTOTYPE_MODE && !isPortfolioView;

  useEffect(() => {
    if (!PROTOTYPE_MODE) {
      return;
    }
    setPersona(getPrototypePersona(userProfile?.email || getPrototypeEmail()));
  }, [userProfile?.email]);

  useEffect(() => {
    setLogoSrc(activePartnerIconSrc);
  }, [activePartnerIconSrc]);

  return (
    <header className="border-border flex items-center justify-between border-b px-6 py-2">
      {showDummyConfigHeader ? (
        <DealershipWorkspaceSelect
          selectedDealershipId={selectedDealershipId}
          onSelectDealership={setSelectedDealershipId}
        />
      ) : !PROTOTYPE_MODE && !isAtherDealership ? (
        <div className="flex items-center gap-2">
          {logoSrc ? (
            <div className="text-foreground flex size-8 items-center justify-center overflow-hidden shadow-xs">
              <AppImage
                src={logoSrc}
                alt={activePartnerName}
                width={32}
                height={32}
                className="size-8 object-contain"
                onError={() => {
                  if (fallbackIconSrc && logoSrc !== fallbackIconSrc) {
                    setLogoSrc(fallbackIconSrc);
                  }
                }}
              />
            </div>
          ) : null}
          <span className="text-foreground text-sm font-semibold tracking-[0.04em] uppercase">
            {activePartnerName}
          </span>
        </div>
      ) : null}

      <div className="ml-auto flex items-center gap-2.5">
        {showDummyConfigHeader ? (
          <>
            <HeaderCheckboxSelect
              label="Partner"
              options={availablePartnerOptions}
              selectedIds={selectedPartnerIds}
              onSelectedIdsChange={setSelectedPartnerIds}
              className="w-[210px]"
            />
            {showProductFilter ? (
              <HeaderCheckboxSelect
                label="Product"
                options={HEADER_PRODUCT_OPTIONS}
                selectedIds={selectedProductIds}
                onSelectedIdsChange={setSelectedProductIds}
                className="w-[210px]"
              />
            ) : null}
          </>
        ) : isPortfolioView ? (
          <>
            <BrandCheckboxSelect />
            <PortfolioScopeSelect />
          </>
        ) : (
          <LabeledSelect
            label="Dealership"
            value={partnerId}
            onValueChange={handlePartnerChange}
            options={partnerOptions}
            placeholder="Select dealership"
            disabled={partnerOptions.length === 0}
            searchable
            searchPlaceholder="Search dealership"
          />
        )}
        {PROTOTYPE_MODE ? <ClaimNotifications /> : null}
      </div>
    </header>
  );
}
