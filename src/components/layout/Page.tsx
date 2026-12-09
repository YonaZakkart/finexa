import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type PageWidth = 'narrow' | 'default' | 'wide';

const widthClasses: Record<PageWidth, string> = {
  narrow: 'max-w-2xl',
  default: 'max-w-4xl',
  wide: 'max-w-6xl',
};

export function Page({
  width = 'default',
  className,
  children,
}: {
  width?: PageWidth;
  className?: string;
  children: ReactNode;
}) {
  return (
    <main
      className={cn(
        'mx-auto flex min-h-full w-full flex-col gap-4 px-4 py-5 sm:gap-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8',
        widthClasses[width],
        className
      )}
    >
      {children}
    </main>
  );
}

export interface PageHeaderProps {
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  backLabel?: string;
  onBack?: () => void;
}

export function PageHeader({
  title,
  eyebrow,
  description,
  actions,
  backLabel,
  onBack,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 items-start gap-2">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="-ml-2 inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text"
            aria-label={backLabel}
          >
            <ArrowLeft aria-hidden="true" className="size-5" />
          </button>
        ) : null}
        <div className={cn('min-w-0', onBack && 'pt-1.5')}>
          {eyebrow ? <p className="section-label mb-1.5">{eyebrow}</p> : null}
          <h1 className="text-xl font-semibold tracking-[-0.015em] text-balance lg:text-2xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 max-w-prose text-sm text-text-muted">{description}</p>
          ) : null}
        </div>
      </div>
      {actions ? <div className="flex flex-wrap gap-2 sm:shrink-0">{actions}</div> : null}
    </header>
  );
}
