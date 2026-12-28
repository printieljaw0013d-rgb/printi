import type { SelectHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'border-border text-ink h-11 w-full rounded-[10px] border bg-white px-3 text-sm',
        'focus-visible:border-orange disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
