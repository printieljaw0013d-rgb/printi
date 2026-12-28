import type { InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export function Input({
  className,
  type = 'text',
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        'border-border text-ink placeholder:text-muted h-11 w-full rounded-[10px] border bg-white px-3 text-sm shadow-none transition-colors',
        'focus-visible:border-orange disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}
