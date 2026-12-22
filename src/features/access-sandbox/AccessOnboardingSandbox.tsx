'use client';

import { useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Mail,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';

import { PageHeading, PAGE_LAYOUT_CLASS } from '@/components/molecules/PageHeading';
import SegmentedTabs from '@/components/molecules/SegmentedTabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

type PortalRole = 'ops' | 'owner' | 'admin';
type PartnerId = 'ather' | 'hero-vida';
type ProductId = 'battery' | 'component' | 'rsa';

type SandboxDealership = {
  id: string;
  name: string;
  city: string;
  dealerCode: string;
  dmsConnected: boolean;
  defaultPartners: PartnerId[];
  defaultProducts: ProductId[];
  isNew?: boolean;
};

type DealershipGrant = {
  dealershipId: string;
  partners: PartnerId[];
  products: ProductId[];
};

type OnboardedUser = {
  id: string;
  email: string;
  name: string;
  role: PortalRole;
  grants: DealershipGrant[];
  status: 'Active' | 'Invite sent';
  addedOn: string;
};

const ROLE_OPTIONS: Array<{
  id: PortalRole;
  label: string;
  summary: string;
  permissions: string[];
}> = [
  {
    id: 'ops',
    label: 'Dealership ops',
    summary: 'Raise claims, upload documents & invoices, reply to ACKO.',
    permissions: ['Raise new claims', 'Upload documents & invoices', 'Message ACKO on claims'],
  },
  {
    id: 'owner',
    label: 'Dealership owner',
    summary: 'Monitor approval rates, payment turnaround, and wallet.',
    permissions: ['View overview & team metrics', 'View financials & wallet', 'Read-only claim tracking'],
  },
  {
    id: 'admin',
    label: 'Dealership admin',
    summary: 'Full access across claims, documents, financials, and team.',
    permissions: [
      'Raise claims & upload documents',
      'View financials & wallet',
      'Manage dealership advisors',
    ],
  },
];

const PARTNER_OPTIONS: Array<{ id: PartnerId; label: string; note: string }> = [
  { id: 'ather', label: 'Ather', note: '450X, 450 Apex, Rizta' },
  { id: 'hero-vida', label: 'Hero Vida', note: 'V1 Pro, V1 Plus, V2' },
];

const PRODUCT_OPTIONS: Array<{ id: ProductId; label: string; description: string }> = [
  {
    id: 'battery',
    label: 'Battery',
    description: 'Extended battery warranty & cell failure claims',
  },
  {
    id: 'component',
    label: 'Component',
    description: 'Motor, controller, charger & electrical parts cover',
  },
  {
    id: 'rsa',
    label: 'Roadside assistance',
    description: 'Towing & on-spot EV breakdown cover',
  },
];

const INITIAL_DEALERSHIPS: SandboxDealership[] = [
  {
    id: 'kalyani_indiranagar',
    name: 'Kalyani Motors, Indiranagar',
    city: 'Bengaluru',
    dealerCode: 'DLR-BLR-014',
    dmsConnected: true,
    defaultPartners: ['ather'],
    defaultProducts: ['battery'],
  },
  {
    id: 'advaith_sarjapur',
    name: 'Advaith Mobility, Sarjapur',
    city: 'Bengaluru',
    dealerCode: 'DLR-BLR-019',
    dmsConnected: true,
    defaultPartners: ['hero-vida'],
    defaultProducts: ['battery'],
  },
  {
    id: 'bimal_bellandur',
    name: 'Bimal Auto, Bellandur',
    city: 'Bengaluru',
    dealerCode: 'DLR-BLR-023',
    dmsConnected: false,
    defaultPartners: ['ather'],
    defaultProducts: ['battery'],
  },
  {
    id: 'trident_whitefield',
    name: 'Trident Electric, Whitefield',
    city: 'Bengaluru',
    dealerCode: 'DLR-BLR-028',
    dmsConnected: true,
    defaultPartners: ['hero-vida'],
    defaultProducts: ['battery'],
  },
  {
    id: 'garuda_koramangala',
    name: 'Garuda Motors, Koramangala',
    city: 'Bengaluru',
    dealerCode: 'DLR-BLR-031',
    dmsConnected: false,
    defaultPartners: ['ather'],
    defaultProducts: ['battery'],
  },
  {
    id: 'sireesh_jayanagar',
    name: 'Sireesh Auto, Jayanagar',
    city: 'Bengaluru',
    dealerCode: 'DLR-BLR-037',
    dmsConnected: true,
    defaultPartners: ['hero-vida'],
    defaultProducts: ['battery', 'component'],
  },
];

const INITIAL_USERS: OnboardedUser[] = [
  {
    id: 'usr-1',
    email: 'mesimarpreet@gmail.com',
    name: 'Simarpreet Kaur',
    role: 'ops',
    grants: [
      { dealershipId: 'kalyani_indiranagar', partners: ['ather'], products: ['battery'] },
      { dealershipId: 'sireesh_jayanagar', partners: ['hero-vida'], products: ['battery', 'component'] },
    ],
    status: 'Active',
    addedOn: '12 Dec 2026',
  },
  {
    id: 'usr-2',
    email: 'nikhil@kalyanimotors.in',
    name: 'Nikhil Rao',
    role: 'owner',
    grants: [{ dealershipId: 'kalyani_indiranagar', partners: ['ather'], products: ['battery'] }],
    status: 'Active',
    addedOn: '04 Dec 2026',
  },
  {
    id: 'usr-3',
    email: 'ananya@sireeshauto.in',
    name: 'Ananya Deshmukh',
    role: 'ops',
    grants: [
      { dealershipId: 'sireesh_jayanagar', partners: ['hero-vida'], products: ['battery', 'component'] },
    ],
    status: 'Active',
    addedOn: '29 Nov 2026',
  },
  {
    id: 'usr-4',
    email: 'rohit@tridentev.in',
    name: 'Rohit Kulkarni',
    role: 'admin',
    grants: [{ dealershipId: 'trident_whitefield', partners: ['hero-vida'], products: ['battery'] }],
    status: 'Invite sent',
    addedOn: '21 Dec 2026',
  },
];

function partnerLabel(id: PartnerId) {
  return PARTNER_OPTIONS.find((item) => item.id === id)?.label ?? id;
}

function productLabel(id: ProductId) {
  return PRODUCT_OPTIONS.find((item) => item.id === id)?.label ?? id;
}

function roleLabel(id: PortalRole) {
  return ROLE_OPTIONS.find((item) => item.id === id)?.label ?? id;
}

export function AccessOnboardingSandbox() {
  const [activeTab, setActiveTab] = useState<'grant' | 'directory'>('grant');
  const [dealerships, setDealerships] = useState<SandboxDealership[]>(INITIAL_DEALERSHIPS);
  const [users, setUsers] = useState<OnboardedUser[]>(INITIAL_USERS);

  // User details
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<PortalRole>('ops');

  // Dealership selection & inline creation
  const [dealershipQuery, setDealershipQuery] = useState('');
  const [grants, setGrants] = useState<DealershipGrant[]>([
    { dealershipId: 'kalyani_indiranagar', partners: ['ather'], products: ['battery'] },
  ]);
  const [previewDealershipId, setPreviewDealershipId] = useState<string>('kalyani_indiranagar');
  const [creatingDealership, setCreatingDealership] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newDms, setNewDms] = useState(true);

  const [lastGranted, setLastGranted] = useState<{
    email: string;
    dealershipCount: number;
  } | null>(null);

  const filteredDealerships = dealerships.filter((item) => {
    const q = dealershipQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.city.toLowerCase().includes(q) ||
      item.dealerCode.toLowerCase().includes(q)
    );
  });

  const toggleDealership = (dealership: SandboxDealership) => {
    const exists = grants.some((grant) => grant.dealershipId === dealership.id);
    if (exists) {
      const next = grants.filter((grant) => grant.dealershipId !== dealership.id);
      setGrants(next);
      if (previewDealershipId === dealership.id) {
        setPreviewDealershipId(next[0]?.dealershipId ?? '');
      }
      return;
    }
    const nextGrant: DealershipGrant = {
      dealershipId: dealership.id,
      partners: [...dealership.defaultPartners],
      products: [...dealership.defaultProducts],
    };
    setGrants([...grants, nextGrant]);
    setPreviewDealershipId(dealership.id);
  };

  const toggleGrantPartner = (dealershipId: string, partnerId: PartnerId) => {
    setGrants((current) =>
      current.map((grant) => {
        if (grant.dealershipId !== dealershipId) return grant;
        const has = grant.partners.includes(partnerId);
        if (has && grant.partners.length === 1) return grant;
        const nextPartners = has
          ? grant.partners.filter((item) => item !== partnerId)
          : [...grant.partners, partnerId];
        return { ...grant, partners: nextPartners };
      }),
    );
  };

  const toggleGrantProduct = (dealershipId: string, productId: ProductId) => {
    setGrants((current) =>
      current.map((grant) => {
        if (grant.dealershipId !== dealershipId) return grant;
        const has = grant.products.includes(productId);
        if (has && grant.products.length === 1) return grant;
        const nextProducts = has
          ? grant.products.filter((item) => item !== productId)
          : [...grant.products, productId];
        return { ...grant, products: nextProducts };
      }),
    );
  };

  const handleCreateDealership = () => {
    const trimmedName = newName.trim();
    if (!trimmedName) return;
    const trimmedCity = newCity.trim() || 'Bengaluru';
    const fullName = trimmedName.includes(',') ? trimmedName : `${trimmedName}, ${trimmedCity}`;
    const id = `dlr_${trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${dealerships.length + 1}`;
    const created: SandboxDealership = {
      id,
      name: fullName,
      city: trimmedCity,
      dealerCode: newCode.trim().toUpperCase() || `DLR-NEW-0${dealerships.length + 1}`,
      dmsConnected: newDms,
      defaultPartners: ['ather'],
      defaultProducts: ['battery'],
      isNew: true,
    };
    setDealerships([created, ...dealerships]);
    setGrants((current) => [
      ...current,
      { dealershipId: created.id, partners: ['ather'], products: ['battery'] },
    ]);
    setPreviewDealershipId(created.id);
    setNewName('');
    setNewCity('');
    setNewCode('');
    setNewDms(true);
    setCreatingDealership(false);
    setDealershipQuery('');
  };

  const canSubmit = email.trim().includes('@') && grants.length > 0;

  const handleGrantAccess = () => {
    if (!canSubmit) return;
    const trimmedEmail = email.trim().toLowerCase();
    const displayName =
      name.trim() ||
      trimmedEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (letter) => letter.toUpperCase());

    const createdUser: OnboardedUser = {
      id: `usr-${users.length + 1}`,
      email: trimmedEmail,
      name: displayName,
      role,
      grants: grants.map((grant) => ({
        ...grant,
        partners: [...grant.partners],
        products: [...grant.products],
      })),
      status: 'Invite sent',
      addedOn: 'Just now',
    };
    setUsers([createdUser, ...users]);
    setLastGranted({ email: trimmedEmail, dealershipCount: grants.length });
    setEmail('');
    setName('');
  };

  const handleRemoveUser = (id: string) => {
    setUsers((current) => current.filter((item) => item.id !== id));
  };

  const activePreviewGrant =
    grants.find((grant) => grant.dealershipId === previewDealershipId) ?? grants[0];
  const activePreviewDealership = dealerships.find(
    (item) => item.id === activePreviewGrant?.dealershipId,
  );
  const selectedRoleMeta = ROLE_OPTIONS.find((item) => item.id === role) ?? ROLE_OPTIONS[0];

  return (
    <div className={PAGE_LAYOUT_CLASS}>
      <div className="flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
        <div className="flex items-center gap-2">
          <Badge className="rounded-[6px] border-transparent bg-amber-200/80 px-2 py-0.5 text-xs font-medium text-amber-950">
            Access view (Do not refer)
          </Badge>
          <span>
            Internal ACKO onboarding concept to visualise assigning an email ID to dealerships,
            partners, and covers.
          </span>
        </div>
      </div>

      <PageHeading
        title="Onboard user & manage access"
        subtitle="Give an email ID access to one or more dealerships, create a dealership if it doesn’t exist yet, and choose its partners and products."
      />

      <SegmentedTabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as 'grant' | 'directory')}
        tabs={[
          { value: 'grant', label: 'Grant access' },
          { value: 'directory', label: `Onboarded users (${users.length})` },
        ]}
      />

      {lastGranted ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-700" aria-hidden />
            <span>
              Access granted to <strong className="font-semibold">{lastGranted.email}</strong> for{' '}
              {lastGranted.dealershipCount}{' '}
              {lastGranted.dealershipCount === 1 ? 'dealership' : 'dealerships'}. Invite email sent.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 rounded-[6px] bg-white"
              onClick={() => setActiveTab('directory')}
            >
              View in list
            </Button>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setLastGranted(null)}
              className="rounded p-1 text-emerald-700 hover:bg-emerald-100"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      ) : null}

      {activeTab === 'grant' ? (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-5">
            {/* Step 1: User & Role */}
            <section className="border-claims-management-table-border flex flex-col gap-4 rounded-xl border bg-white p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-6 items-center justify-center rounded-full bg-[#f3effe] text-xs font-semibold text-[#6841e6]">
                  1
                </span>
                <div>
                  <h2 className="text-base font-semibold text-pagination-text">User & role</h2>
                  <p className="text-xs text-pagination-text-muted">
                    They sign in with this email ID and OTP.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="sandbox-email">
                    Email ID <span className="text-red-600">*</span>
                  </Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="sandbox-email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="name@dealership.in"
                      className="h-9 pl-9"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="sandbox-name">Full name</Label>
                  <Input
                    id="sandbox-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Optional — shown in greeting"
                    className="h-9"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label>Portal role</Label>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {ROLE_OPTIONS.map((option) => {
                    const selected = role === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setRole(option.id)}
                        className={cn(
                          'flex flex-col gap-1 rounded-lg border p-3 text-left transition-colors',
                          selected
                            ? 'border-[#6841e6] bg-[#f3effe]/50'
                            : 'border-claims-management-table-border bg-white hover:bg-muted/40',
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-pagination-text">
                            {option.label}
                          </span>
                          {selected ? (
                            <Check className="size-4 shrink-0 text-[#6841e6]" aria-hidden />
                          ) : null}
                        </div>
                        <span className="text-xs leading-snug text-pagination-text-muted">
                          {option.summary}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Step 2: Select or Create Dealership */}
            <section className="border-claims-management-table-border flex flex-col gap-4 rounded-xl border bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-6 items-center justify-center rounded-full bg-[#f3effe] text-xs font-semibold text-[#6841e6]">
                    2
                  </span>
                  <div>
                    <h2 className="text-base font-semibold text-pagination-text">Dealership</h2>
                    <p className="text-xs text-pagination-text-muted">
                      Pick one or more existing dealerships, or create a new one if it isn’t listed.
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCreatingDealership((open) => !open)}
                  className="h-9 rounded-[6px]"
                >
                  <Plus className="size-4" />
                  {creatingDealership ? 'Cancel new dealership' : 'Create new dealership'}
                </Button>
              </div>

              {creatingDealership ? (
                <div className="flex flex-col gap-3 rounded-lg border border-dashed border-[#6841e6]/40 bg-[#f8f6ff] p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-pagination-text">
                    <Building2 className="size-4 text-[#6841e6]" />
                    New dealership details
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="new-dealer-name">
                        Dealership name <span className="text-red-600">*</span>
                      </Label>
                      <Input
                        id="new-dealer-name"
                        value={newName}
                        onChange={(event) => setNewName(event.target.value)}
                        placeholder="e.g. Vayu Motors"
                        className="h-9 bg-white"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="new-dealer-city">Area / City</Label>
                      <Input
                        id="new-dealer-city"
                        value={newCity}
                        onChange={(event) => setNewCity(event.target.value)}
                        placeholder="e.g. HSR Layout"
                        className="h-9 bg-white"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="new-dealer-code">Dealer code</Label>
                      <Input
                        id="new-dealer-code"
                        value={newCode}
                        onChange={(event) => setNewCode(event.target.value)}
                        placeholder="e.g. DLR-BLR-042"
                        className="h-9 bg-white"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-pagination-text">
                      <Switch checked={newDms} onCheckedChange={setNewDms} />
                      <span>DMS integration enabled for this dealership</span>
                    </label>
                    <Button
                      type="button"
                      size="sm"
                      disabled={!newName.trim()}
                      onClick={handleCreateDealership}
                      className="h-9 rounded-[6px] bg-[#6841e6] px-4 text-white shadow-none hover:bg-[#5c3acc]"
                    >
                      Save & select dealership
                    </Button>
                  </div>
                </div>
              ) : null}

              <Input
                value={dealershipQuery}
                onChange={(event) => setDealershipQuery(event.target.value)}
                placeholder="Search dealerships by name, city, or dealer code…"
                className="h-9"
              />

              <div className="grid gap-2 sm:grid-cols-2">
                {filteredDealerships.map((dealership) => {
                  const selected = grants.some((grant) => grant.dealershipId === dealership.id);
                  const initial = dealership.name.charAt(0).toUpperCase();
                  return (
                    <label
                      key={dealership.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors',
                        selected
                          ? 'border-[#6841e6] bg-[#f3effe]/40'
                          : 'border-claims-management-table-border bg-white hover:bg-muted/40',
                      )}
                    >
                      <Checkbox
                        checked={selected}
                        aria-label={dealership.name}
                        onCheckedChange={() => toggleDealership(dealership)}
                      />
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#f3effe] text-xs font-semibold text-[#6841e6]"
                      >
                        {initial}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="flex items-center gap-1.5 truncate text-sm font-medium text-pagination-text">
                          <span className="truncate">{dealership.name}</span>
                          {dealership.isNew ? (
                            <Badge className="rounded-[6px] border-transparent bg-emerald-100 px-1.5 py-0 text-[10px] font-medium text-emerald-800">
                              New
                            </Badge>
                          ) : null}
                        </span>
                        <span className="truncate text-xs text-pagination-text-muted">
                          {dealership.dealerCode} · {dealership.dmsConnected ? 'DMS' : 'Manual'}
                        </span>
                      </span>
                    </label>
                  );
                })}
                {filteredDealerships.length === 0 ? (
                  <div className="col-span-full flex items-center justify-between rounded-lg border border-dashed p-4 text-sm text-pagination-text-muted">
                    <span>No dealership matches “{dealershipQuery}”.</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-[6px]"
                      onClick={() => {
                        setNewName(dealershipQuery.trim());
                        setCreatingDealership(true);
                      }}
                    >
                      <Plus className="size-3.5" />
                      Create “{dealershipQuery.trim()}”
                    </Button>
                  </div>
                ) : null}
              </div>
            </section>

            {/* Step 3: Partners & Products / Covers per selected dealership */}
            <section className="border-claims-management-table-border flex flex-col gap-4 rounded-xl border bg-white p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-6 items-center justify-center rounded-full bg-[#f3effe] text-xs font-semibold text-[#6841e6]">
                  3
                </span>
                <div>
                  <h2 className="text-base font-semibold text-pagination-text">
                    Partners & products / covers
                  </h2>
                  <p className="text-xs text-pagination-text-muted">
                    Choose which OEM partner(s) and insurance covers this user can access under each
                    dealership.
                  </p>
                </div>
              </div>

              {grants.length === 0 ? (
                <p className="rounded-lg border border-dashed p-4 text-sm text-pagination-text-muted">
                  Select or create a dealership above to configure its partners and products.
                </p>
              ) : (
                <div className="flex flex-col gap-4">
                  {grants.map((grant) => {
                    const dealer = dealerships.find((item) => item.id === grant.dealershipId);
                    if (!dealer) return null;
                    return (
                      <div
                        key={grant.dealershipId}
                        onClick={() => setPreviewDealershipId(grant.dealershipId)}
                        className={cn(
                          'flex flex-col gap-4 rounded-lg border p-4 transition-colors',
                          previewDealershipId === grant.dealershipId
                            ? 'border-[#6841e6]/50 bg-[#faf9ff]'
                            : 'border-claims-management-table-border bg-white',
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="flex size-7 items-center justify-center rounded-md bg-[#f3effe] text-xs font-semibold text-[#6841e6]">
                              {dealer.name.charAt(0).toUpperCase()}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-pagination-text">
                                {dealer.name}
                              </p>
                              <p className="text-xs text-pagination-text-muted">
                                {dealer.dealerCode}
                              </p>
                            </div>
                          </div>
                          {grant.products.length > 1 ? (
                            <Badge className="rounded-[6px] border-transparent bg-[#f3effe] px-2 py-0.5 text-xs font-medium text-[#6841e6]">
                              Product dropdown enabled
                            </Badge>
                          ) : (
                            <Badge className="rounded-[6px] border-transparent bg-muted px-2 py-0.5 text-xs font-medium text-pagination-text-muted">
                              Single product
                            </Badge>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          <Label className="text-xs font-medium text-pagination-text-muted">
                            Partners under this dealership
                          </Label>
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            {PARTNER_OPTIONS.map((partnerOpt) => {
                              const checked = grant.partners.includes(partnerOpt.id);
                              return (
                                <label
                                  key={partnerOpt.id}
                                  className={cn(
                                    'flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors',
                                    checked
                                      ? 'border-[#6841e6] bg-white'
                                      : 'border-claims-management-table-border bg-white/70 hover:bg-muted/30',
                                  )}
                                >
                                  <Checkbox
                                    checked={checked}
                                    aria-label={`${dealer.name} ${partnerOpt.label}`}
                                    onCheckedChange={() =>
                                      toggleGrantPartner(grant.dealershipId, partnerOpt.id)
                                    }
                                    className="mt-0.5"
                                  />
                                  <span className="flex flex-col">
                                    <span className="text-sm font-medium text-pagination-text">
                                      {partnerOpt.label}
                                    </span>
                                    <span className="text-xs text-pagination-text-muted">
                                      {partnerOpt.note}
                                    </span>
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <Label className="text-xs font-medium text-pagination-text-muted">
                            Products / covers enabled
                          </Label>
                          <div className="grid gap-2.5 sm:grid-cols-3">
                            {PRODUCT_OPTIONS.map((productOpt) => {
                              const checked = grant.products.includes(productOpt.id);
                              return (
                                <label
                                  key={productOpt.id}
                                  className={cn(
                                    'flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors',
                                    checked
                                      ? 'border-[#6841e6] bg-white'
                                      : 'border-claims-management-table-border bg-white/70 hover:bg-muted/30',
                                  )}
                                >
                                  <Checkbox
                                    checked={checked}
                                    aria-label={`${dealer.name} ${productOpt.label}`}
                                    onCheckedChange={() =>
                                      toggleGrantProduct(grant.dealershipId, productOpt.id)
                                    }
                                    className="mt-0.5"
                                  />
                                  <span className="flex flex-col">
                                    <span className="text-sm font-medium text-pagination-text">
                                      {productOpt.label}
                                    </span>
                                    <span className="text-xs leading-snug text-pagination-text-muted">
                                      {productOpt.description}
                                    </span>
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                disabled={!canSubmit}
                onClick={handleGrantAccess}
                className="h-9 rounded-[6px] bg-[#6841e6] px-5 text-sm font-medium text-white shadow-none hover:bg-[#5c3acc] disabled:opacity-50"
              >
                <UserPlus className="size-4" />
                Grant access & send invite
              </Button>
            </div>
          </div>

          {/* Sticky right preview column */}
          <aside className="sticky top-4 flex flex-col gap-4 rounded-xl border border-claims-management-table-border bg-slate-50/80 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-[#6841e6]" />
              <h3 className="text-sm font-semibold text-pagination-text">
                Portal header preview
              </h3>
            </div>
            <p className="text-xs text-pagination-text-muted">
              How this user’s top bar will look once they sign in.
            </p>

            {activePreviewDealership && activePreviewGrant ? (
              <div className="flex flex-col gap-2.5 rounded-lg border border-claims-management-table-border bg-white p-3">
                <div className="flex items-center justify-between gap-2 rounded-md border border-labeled-select-border bg-white px-2.5 py-1.5 text-xs font-medium text-labeled-select-text shadow-xs">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded bg-[#f3effe] text-[10px] font-semibold text-[#6841e6]">
                      {activePreviewDealership.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="truncate">{activePreviewDealership.name}</span>
                  </span>
                  <ChevronDown className="size-3.5 shrink-0 opacity-50" />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-1.5 rounded-md border border-labeled-select-border bg-white px-2.5 py-1.5 text-xs font-medium text-labeled-select-text shadow-xs">
                    <span className="truncate">
                      <span className="text-pagination-text-muted">Partner: </span>
                      {activePreviewGrant.partners.map(partnerLabel).join(' + ')}
                    </span>
                    <ChevronDown className="size-3.5 shrink-0 opacity-50" />
                  </div>

                  {activePreviewGrant.products.length > 1 ? (
                    <div className="flex min-w-0 flex-1 items-center justify-between gap-1.5 rounded-md border border-labeled-select-border bg-white px-2.5 py-1.5 text-xs font-medium text-labeled-select-text shadow-xs">
                      <span className="truncate">
                        <span className="text-pagination-text-muted">Product: </span>
                        {activePreviewGrant.products.map(productLabel).join(' + ')}
                      </span>
                      <ChevronDown className="size-3.5 shrink-0 opacity-50" />
                    </div>
                  ) : null}
                </div>

                {grants.length > 1 ? (
                  <p className="text-[11px] text-pagination-text-muted">
                    Dealership switcher will list {grants.length} dealerships. Click any dealership
                    card on the left to preview its header.
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed bg-white p-4 text-xs text-pagination-text-muted">
                Select a dealership to preview the header.
              </div>
            )}

            <div className="flex flex-col gap-2.5 border-t border-claims-management-table-border pt-3 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-pagination-text-muted">Email</span>
                <span className="truncate font-medium text-pagination-text">
                  {email.trim() || 'Not entered yet'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-pagination-text-muted">Role</span>
                <span className="font-medium text-pagination-text">{selectedRoleMeta.label}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-pagination-text-muted">Dealerships</span>
                <span className="font-medium text-pagination-text">{grants.length}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 border-t border-claims-management-table-border pt-3">
              <p className="text-xs font-medium text-pagination-text">Included permissions</p>
              {selectedRoleMeta.permissions.map((permission) => (
                <div
                  key={permission}
                  className="flex items-center gap-2 text-xs text-pagination-text-muted"
                >
                  <Check className="size-3.5 shrink-0 text-emerald-600" />
                  <span>{permission}</span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      ) : (
        <div className="border-claims-management-table-border rounded-claims-management-table overflow-hidden border bg-white">
          <Table>
            <TableHeader className="bg-claims-management-table-header-bg">
              <TableRow className="border-claims-table-border h-10 hover:bg-transparent">
                <TableHead className="pl-6">User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Dealerships, partners & covers</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow
                  key={user.id}
                  className="border-claims-management-table-border hover:bg-transparent"
                >
                  <TableCell className="pl-6 align-top">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-pagination-text">{user.name}</span>
                      <span className="text-xs text-pagination-text-muted">{user.email}</span>
                    </div>
                  </TableCell>
                  <TableCell className="align-top text-sm">{roleLabel(user.role)}</TableCell>
                  <TableCell className="align-top">
                    <div className="flex flex-col gap-2">
                      {user.grants.map((grant) => {
                        const dealer = dealerships.find((item) => item.id === grant.dealershipId);
                        return (
                          <div
                            key={grant.dealershipId}
                            className="flex flex-wrap items-center gap-1.5 text-xs"
                          >
                            <span className="font-medium text-pagination-text">
                              {dealer?.name ?? grant.dealershipId}
                            </span>
                            {grant.partners.map((pid) => (
                              <Badge
                                key={pid}
                                variant="secondary"
                                className="rounded-[6px] border-transparent bg-[#f3effe] px-2 py-0.5 text-[11px] font-medium text-[#6841e6]"
                              >
                                {partnerLabel(pid)}
                              </Badge>
                            ))}
                            {grant.products.map((prodId) => (
                              <Badge
                                key={prodId}
                                variant="secondary"
                                className="rounded-[6px] border-transparent bg-muted px-2 py-0.5 text-[11px] font-medium text-pagination-text"
                              >
                                {productLabel(prodId)}
                              </Badge>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </TableCell>
                  <TableCell className="align-top">
                    <Badge
                      className={cn(
                        'rounded-[6px] border-transparent px-2 py-0.5 text-xs font-medium',
                        user.status === 'Active'
                          ? 'bg-[rgba(21,128,61,0.1)] text-[#15803d]'
                          : 'bg-[#fef9c3] text-[#a16207]',
                      )}
                    >
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="pr-6 text-right align-top">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Revoke ${user.email}`}
                      onClick={() => handleRemoveUser(user.id)}
                      className="size-8 text-muted-foreground hover:text-red-600"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
