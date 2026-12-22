'use client';

import { useState } from 'react';
import { ChevronDownIcon } from 'lucide-react';

import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export type HeaderCheckboxOption = {
  id: string;
  label: string;
};

type HeaderCheckboxSelectProps = {
  label: string;
  options: readonly HeaderCheckboxOption[];
  selectedIds: string[];
  onSelectedIdsChange: (nextIds: string[]) => void;
  className?: string;
};

export function HeaderCheckboxSelect({
  label,
  options,
  selectedIds,
  onSelectedIdsChange,
  className,
}: HeaderCheckboxSelectProps) {
  const [open, setOpen] = useState(false);
  const selected = selectedIds.length > 0 ? selectedIds : options[0] ? [options[0].id] : [];

  const toggleOption = (id: string) => {
    const isSelected = selected.includes(id);
    if (isSelected && selected.length === 1) {
      return;
    }
    const next = isSelected ? selected.filter((item) => item !== id) : [...selected, id];
    onSelectedIdsChange(
      options.map((option) => option.id).filter((optionId) => next.includes(optionId)),
    );
  };

  const summary = options
    .filter((option) => selected.includes(option.id))
    .map((option) => option.label)
    .join(' + ');

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        type="button"
        aria-label={label}
        className={cn(
          'flex h-9 min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md border border-labeled-select-border bg-white px-3 py-2 text-sm font-medium text-labeled-select-text shadow-labeled-select-trigger',
          className,
        )}
      >
        <span className="min-w-0 flex-1 truncate text-left">
          <span className="text-pagination-text-muted">{label}: </span>
          <span>{summary}</span>
        </span>
        <ChevronDownIcon className="h-4 w-4 shrink-0 opacity-50" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-52 p-1">
        {options.map((option) => {
          const checked = selected.includes(option.id);
          return (
            <label
              key={option.id}
              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted"
            >
              <Checkbox
                checked={checked}
                aria-label={option.label}
                onCheckedChange={() => toggleOption(option.id)}
              />
              <span className="font-medium text-pagination-text">{option.label}</span>
            </label>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}
