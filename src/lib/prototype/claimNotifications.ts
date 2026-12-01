'use client';

import { useEffect } from 'react';
import { create } from 'zustand';

const STORAGE_KEY = 'pp_claim_notifications';

const SAMPLE_REPLIES: ClaimReplyNotification[] = [
  { id: 'sample-new', claimId: 'CLM-10490', messageId: 'reply-documents', unread: true, when: '2 hours ago' },
  { id: 'sample-old-1', claimId: 'CLM-10476', messageId: 'reply-documents', unread: false, when: 'Yesterday' },
  { id: 'sample-old-2', claimId: 'CLM-10455', messageId: 'reply-invoice', unread: false, when: '3 days ago' },
  { id: 'sample-old-3', claimId: 'CLM-10471', messageId: 'reply-review', unread: false, when: 'Last week' },
];

function withSamples(items: ClaimReplyNotification[]): ClaimReplyNotification[] {
  const rest = items.filter((item) => !SAMPLE_REPLIES.some((sample) => sample.id === item.id));
  return [...SAMPLE_REPLIES, ...rest];
}

export type ClaimReplyNotification = {
  id: string;
  claimId: string;
  messageId: string;
  unread: boolean;
  when?: string;
};

type ClaimNotificationStore = {
  items: ClaimReplyNotification[];
  hydrate: () => void;
  addReply: (notification: Omit<ClaimReplyNotification, 'id' | 'unread'> & { id?: string }) => void;
  markRead: (id: string) => void;
};

function readItems(): ClaimReplyNotification[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ClaimReplyNotification[]) : [];
  } catch {
    return [];
  }
}

function writeItems(items: ClaimReplyNotification[]) {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export const useClaimNotificationStore = create<ClaimNotificationStore>((set) => ({
  items: SAMPLE_REPLIES,
  hydrate: () => {
    const items = withSamples(readItems());
    writeItems(items);
    set({ items });
  },
  addReply: (notification) =>
    set((state) => {
      if (state.items.some((item) => item.messageId === notification.messageId)) return state;
      const items = [
        {
          id: notification.id ?? `notice-${notification.messageId}`,
          claimId: notification.claimId,
          messageId: notification.messageId,
          unread: true,
        },
        ...state.items,
      ];
      writeItems(items);
      return { items };
    }),
  markRead: (id) =>
    set((state) => {
      const items = state.items.map((item) => (item.id === id ? { ...item, unread: false } : item));
      writeItems(items);
      return { items };
    }),
}));

export function useClaimNotifications() {
  const items = useClaimNotificationStore((state) => state.items);
  const hydrate = useClaimNotificationStore((state) => state.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return items;
}
