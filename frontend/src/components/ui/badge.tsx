import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

const badgeVariants = cva('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium', {
  variants: {
    variant: {
      orange: 'bg-orange text-white',
      navy: 'bg-navy text-white',
      success: 'bg-green-50 text-success',
      danger: 'bg-red-50 text-danger',
      muted: 'bg-surface text-muted',
    },
  },
  defaultVariants: {
    variant: 'orange',
  },
});

export function Badge({
  className,
  variant,
  ...props
}: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
