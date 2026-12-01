'use client';

import type { ReactNode } from 'react';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

type SegmentedTab = {
  value: string;
  label: ReactNode;
};

type SegmentedTabsProps = {
  value: string;
  onValueChange: (value: string) => void;
  tabs: SegmentedTab[];
  className?: string;
  triggerClassName?: string;
};

export default function SegmentedTabs({
  value,
  onValueChange,
  tabs,
  className,
  triggerClassName,
}: SegmentedTabsProps) {
  return (
    <Tabs value={value} onValueChange={onValueChange}>
      <TabsList
        className={cn(
          'flex h-12 min-h-12 w-full items-center rounded-[10px] bg-[#fafafa] px-[3px] py-0',
          className,
        )}
      >
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className={cn(
              'h-10 flex-1 cursor-pointer rounded-[8px] px-2 text-sm font-medium leading-5 text-[#0a0a0a] data-[state=active]:bg-[#f3e8ff] data-[state=active]:text-[#8b5cf6] data-[state=active]:shadow-none',
              triggerClassName,
            )}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
