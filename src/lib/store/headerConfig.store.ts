import { create } from 'zustand';

export type HeaderPartnerId = 'ather' | 'hero-vida';

export const HEADER_DEALERSHIP_OPTIONS: Array<{
  value: string;
  label: string;
  partnerIds: HeaderPartnerId[];
  hasProductFilter?: boolean;
}> = [
  { value: 'kalyani_indiranagar', label: 'Kalyani Motors, Indiranagar', partnerIds: ['ather'] },
  { value: 'advaith_sarjapur', label: 'Advaith Mobility, Sarjapur', partnerIds: ['hero-vida'] },
  { value: 'bimal_bellandur', label: 'Bimal Auto, Bellandur', partnerIds: ['ather'] },
  { value: 'trident_whitefield', label: 'Trident Electric, Whitefield', partnerIds: ['hero-vida'] },
  { value: 'garuda_koramangala', label: 'Garuda Motors, Koramangala', partnerIds: ['ather'] },
  {
    value: 'sireesh_jayanagar',
    label: 'Sireesh Auto, Jayanagar',
    partnerIds: ['ather', 'hero-vida'],
    hasProductFilter: true,
  },
];

export function dealershipHasProductFilter(dealershipId: string): boolean {
  return Boolean(
    HEADER_DEALERSHIP_OPTIONS.find((option) => option.value === dealershipId)?.hasProductFilter,
  );
}

export const HEADER_PARTNER_OPTIONS = [
  { id: 'ather', label: 'Ather' },
  { id: 'hero-vida', label: 'Hero Vida' },
] as const;

export const HEADER_PRODUCT_OPTIONS = [
  { id: 'battery', label: 'Battery' },
  { id: 'component', label: 'Component' },
] as const;

export function getHeaderDealershipName(dealershipId: string): string {
  return (
    HEADER_DEALERSHIP_OPTIONS.find((option) => option.value === dealershipId)?.label ??
    HEADER_DEALERSHIP_OPTIONS[0].label
  );
}

export function getHeaderDealershipPartnerIds(dealershipId: string): HeaderPartnerId[] {
  return (
    HEADER_DEALERSHIP_OPTIONS.find((option) => option.value === dealershipId)?.partnerIds ??
    HEADER_DEALERSHIP_OPTIONS[0].partnerIds
  );
}

type DealershipBaseMetrics = {
  ongoingClaims: number;
  paymentPending: number;
  claimsRaised: number;
  approvalRate: number;
  avgDays: number;
  waitingLimit: number;
  openClaimsLimit: number;
  rotation: number;
};

const DEALERSHIP_METRICS: Record<string, DealershipBaseMetrics> = {
  kalyani_indiranagar: {
    ongoingClaims: 14,
    paymentPending: 3,
    claimsRaised: 38,
    approvalRate: 87,
    avgDays: 9,
    waitingLimit: 5,
    openClaimsLimit: 14,
    rotation: 0,
  },
  advaith_sarjapur: {
    ongoingClaims: 11,
    paymentPending: 2,
    claimsRaised: 29,
    approvalRate: 91,
    avgDays: 8,
    waitingLimit: 4,
    openClaimsLimit: 11,
    rotation: 1,
  },
  bimal_bellandur: {
    ongoingClaims: 17,
    paymentPending: 4,
    claimsRaised: 44,
    approvalRate: 84,
    avgDays: 10,
    waitingLimit: 5,
    openClaimsLimit: 13,
    rotation: 2,
  },
  trident_whitefield: {
    ongoingClaims: 9,
    paymentPending: 2,
    claimsRaised: 24,
    approvalRate: 89,
    avgDays: 7,
    waitingLimit: 3,
    openClaimsLimit: 9,
    rotation: 3,
  },
  garuda_koramangala: {
    ongoingClaims: 13,
    paymentPending: 3,
    claimsRaised: 33,
    approvalRate: 86,
    avgDays: 9,
    waitingLimit: 4,
    openClaimsLimit: 12,
    rotation: 4,
  },
  sireesh_jayanagar: {
    ongoingClaims: 8,
    paymentPending: 1,
    claimsRaised: 21,
    approvalRate: 92,
    avgDays: 8,
    waitingLimit: 3,
    openClaimsLimit: 8,
    rotation: 2,
  },
};

export function getHeaderConfigMetrics(
  dealershipId: string,
  partnerIds: string[],
  productIds: string[],
) {
  const base = DEALERSHIP_METRICS[dealershipId] ?? DEALERSHIP_METRICS.kalyani_indiranagar;
  const availablePartners = getHeaderDealershipPartnerIds(dealershipId);
  const hasMultiplePartners = availablePartners.length > 1;
  const hasAther = partnerIds.includes('ather');
  const hasVida = partnerIds.includes('hero-vida');
  const hasBattery = productIds.includes('battery');
  const hasComponent = productIds.includes('component');

  const partnerFactor = !hasMultiplePartners
    ? 1
    : hasAther && hasVida
      ? 1
      : hasAther
        ? 0.65
        : 0.5;
  const productFactor = hasBattery && hasComponent ? 1 : hasBattery ? 0.72 : 0.42;
  const combined = partnerFactor * productFactor;

  const isDefault =
    dealershipId === HEADER_DEALERSHIP_OPTIONS[0].value && hasBattery && hasComponent;

  if (isDefault) {
    return {
      ongoingClaims: base.ongoingClaims,
      paymentPending: base.paymentPending,
      claimsRaised: base.claimsRaised,
      approvalRate: base.approvalRate,
      avgDays: base.avgDays,
      waitingLimit: base.waitingLimit,
      openClaimsLimit: base.openClaimsLimit,
      rotation: 0,
    };
  }

  const partnerDelta = !hasMultiplePartners || (hasAther && hasVida) ? 0 : hasAther ? 1 : -2;
  const productDelta = hasBattery && hasComponent ? 0 : hasBattery ? 2 : -1;
  const rotation =
    base.rotation +
    (!hasMultiplePartners || (hasAther && hasVida) ? 0 : hasAther ? 1 : 2) +
    (hasBattery && hasComponent ? 0 : hasBattery ? 0 : 1);

  return {
    ongoingClaims: Math.max(2, Math.round(base.ongoingClaims * combined)),
    paymentPending: Math.max(1, Math.round(base.paymentPending * combined)),
    claimsRaised: Math.max(5, Math.round(base.claimsRaised * combined)),
    approvalRate: Math.min(98, Math.max(76, base.approvalRate + partnerDelta + productDelta)),
    avgDays: Math.max(5, base.avgDays + (hasComponent && !hasBattery ? 1 : 0)),
    waitingLimit: Math.max(1, Math.min(5, Math.round(base.waitingLimit * combined))),
    openClaimsLimit: Math.max(3, Math.min(14, Math.round(base.openClaimsLimit * combined))),
    rotation,
  };
}

export function rotateAndSlice<T>(items: T[], rotation: number, limit: number): T[] {
  if (items.length === 0) return [];
  const count = Math.max(1, Math.min(items.length, limit));
  const offset = ((rotation % items.length) + items.length) % items.length;
  const rotated = [...items.slice(offset), ...items.slice(0, offset)];
  return rotated.slice(0, count);
}

type HeaderConfigStore = {
  selectedDealershipId: string;
  selectedPartnerIds: string[];
  selectedProductIds: string[];
  setSelectedDealershipId: (dealershipId: string) => void;
  setSelectedPartnerIds: (partnerIds: string[]) => void;
  setSelectedProductIds: (productIds: string[]) => void;
};

export const useHeaderConfigStore = create<HeaderConfigStore>((set) => ({
  selectedDealershipId: HEADER_DEALERSHIP_OPTIONS[0].value,
  selectedPartnerIds: [...HEADER_DEALERSHIP_OPTIONS[0].partnerIds],
  selectedProductIds: ['battery', 'component'],
  setSelectedDealershipId: (selectedDealershipId) =>
    set({
      selectedDealershipId,
      selectedPartnerIds: [...getHeaderDealershipPartnerIds(selectedDealershipId)],
      selectedProductIds: ['battery', 'component'],
    }),
  setSelectedPartnerIds: (selectedPartnerIds) => set({ selectedPartnerIds }),
  setSelectedProductIds: (selectedProductIds) => set({ selectedProductIds }),
}));
