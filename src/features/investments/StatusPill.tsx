import { useTranslation } from 'react-i18next';
import type { PortfolioStatus } from '@/features/investments/status';
import { PORTFOLIO_STATUS_PILL } from '@/features/investments/status-tone';
import { cn } from '@/lib/cn';

export function StatusPill({ status, className }: { status: PortfolioStatus; className?: string }) {
  const { t } = useTranslation('investments');

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm px-1.5 py-0.5 text-xs font-medium',
        PORTFOLIO_STATUS_PILL[status],
        className
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {t(`status.${status}`)}
    </span>
  );
}
