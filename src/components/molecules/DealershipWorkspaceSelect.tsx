'use client';

import { useState } from 'react';
import { Check, ChevronDownIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  HEADER_DEALERSHIP_OPTIONS,
  getHeaderDealershipName,
} from '@/lib/store/headerConfig.store';
import { cn } from '@/lib/utils';

type DealershipWorkspaceSelectProps = {
  selectedDealershipId: string;
  onSelectDealership: (dealershipId: string) => void;
};

export function DealershipWorkspaceSelect({
  selectedDealershipId,
  onSelectDealership,
}: DealershipWorkspaceSelectProps) {
  const [open, setOpen] = useState(false);
  const currentName = getHeaderDealershipName(selectedDealershipId);
  const currentInitial = currentName.charAt(0).toUpperCase();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        type="button"
        aria-label="Dealership"
        className="flex w-[280px] min-w-0 cursor-pointer items-center gap-3 rounded-lg px-2 py-1 -ml-2 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#f3effe] text-sm font-semibold text-[#6841e6]"
        >
          {currentInitial}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold leading-tight text-foreground">
          {currentName}
        </span>
        <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[340px] p-1">
        {HEADER_DEALERSHIP_OPTIONS.map((option) => {
          const isSelected = option.value === selectedDealershipId;
          const initial = option.label.charAt(0).toUpperCase();
          return (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => {
                onSelectDealership(option.value);
                setOpen(false);
              }}
              className={cn(
                'flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-muted',
                isSelected && 'bg-muted/70',
              )}
            >
              <span
                aria-hidden="true"
                className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#f3effe] text-xs font-semibold text-[#6841e6]"
              >
                {initial}
              </span>
              <span className="min-w-0 flex-1 truncate font-medium text-pagination-text">
                {option.label}
              </span>
              {option.hasProductFilter ? (
                <Badge
                  variant="secondary"
                  className="shrink-0 rounded-[6px] border-transparent bg-[#f3effe] px-2 py-0.5 text-[11px] font-medium text-[#6841e6]"
                >
                  2 products
                </Badge>
              ) : null}
              {isSelected ? (
                <Check className="size-4 shrink-0 text-[#6841e6]" aria-hidden="true" />
              ) : null}
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}
