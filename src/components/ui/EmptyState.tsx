import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-border bg-surface px-6 py-10 text-center',
        className
      )}
    >
      {icon ? (
        <div className="flex size-10 items-center justify-center rounded-md border border-border bg-surface-strong text-text-muted">
          {icon}
        </div>
      ) : null}
      <div>
        <p className="text-[0.9375rem] font-medium">{title}</p>
        {description ? (
          <p className="mx-auto mt-1 max-w-sm text-sm text-text-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
