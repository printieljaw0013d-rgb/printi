import type { ReactNode } from 'react';

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto flex max-w-md flex-col px-4 py-12">
      <h1 className="text-navy text-3xl font-semibold">{title}</h1>
      <p className="text-muted mt-2 text-sm">{subtitle}</p>
      <div className="border-border mt-6 rounded-[12px] border bg-white p-6 shadow-sm">{children}</div>
    </main>
  );
}
