import type { ReactNode } from 'react';
import { Label } from '@/components/ui/label';

export function FormField({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? <p className="text-danger text-sm">{error}</p> : null}
      {!error && hint ? <p className="text-muted text-sm">{hint}</p> : null}
    </div>
  );
}
