'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Bell } from 'lucide-react';

import { RegionFailure } from '@/components/molecules/SituationState';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useClaimNotifications } from '@/lib/prototype/claimNotifications';
import { usePartnerStore } from '@/lib/store/partner.store';
import { cn } from '@/lib/utils';

export function ClaimNotifications() {
  const router = useRouter();
  const partnerId = usePartnerStore((state) => state.partnerId);
  const items = useClaimNotifications();
  const caseId = useSearchParams().get('case');
  const [repliesRetried, setRepliesRetried] = useState(false);
  const repliesFailed = caseId === 'error-notifications' && !repliesRetried;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setRepliesRetried(false);
    if (caseId === 'error-notifications') setOpen(true);
  }, [caseId]);
  const unreadCount = items.filter((item) => item.unread).length;

  const openClaim = (claimId: string, messageId: string) => {
    setOpen(false);
    router.push(
      `/${partnerId}/dashboard/claim-details?claimNumber=${encodeURIComponent(claimId)}&tab=communication-log&pane=communication&message=${encodeURIComponent(messageId)}`,
    );
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={unreadCount > 0 ? `ACKO replies, ${unreadCount} unread` : 'Notifications'}
        onClick={() => setOpen(true)}
        className="relative"
      >
        <Bell className="size-4" strokeWidth={1.75} />
        {unreadCount > 0 ? (
          <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-medium leading-none text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Notifications</SheetTitle>
            <SheetDescription>Replies from ACKO on claim communication.</SheetDescription>
          </SheetHeader>
          {repliesFailed ? (
            <RegionFailure
              title="ACKO replies didn’t load"
              description="The page behind this is available. Replies on your claims failed to load."
              onRetry={() => setRepliesRetried(true)}
            />
          ) : items.length === 0 ? (
            <p className="text-sm text-pagination-text-muted">No replies from ACKO yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => openClaim(item.claimId, item.messageId)}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left',
                      item.unread
                        ? 'border-[#d6e4f0] bg-[#eef3f8]'
                        : 'border-claims-management-table-border bg-white hover:bg-muted',
                    )}
                  >
                    <span className="bg-create-claim-button/10 flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full">
                      <img src="/images/acko-mark.svg" alt="" className="h-[14px] w-[18px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-3">
                        <span className={cn('text-sm text-pagination-text', item.unread ? 'font-semibold' : 'font-medium')}>
                          ACKO replied
                        </span>
                        {item.unread ? <span className="mt-1.5 size-2 shrink-0 rounded-full bg-red-600" /> : null}
                      </span>
                      <span className="mt-1 block text-sm leading-5 text-pagination-text-muted">
                        On the communication for claim {item.claimId}
                      </span>
                      {item.when ? <span className="mt-1 block text-xs text-pagination-text-muted">{item.when}</span> : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
