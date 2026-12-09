import { Wallet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import type { PortfolioStatus } from '@/features/investments/status';
import { PORTFOLIO_STATUS_TONE } from '@/features/investments/status-tone';
import type { PortfolioTotals } from '@/features/investments/totals';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/format';
import type { SupportedLanguage } from '@/lib/language';
import type { Portfolio } from '@/types';
import { StatusPill } from './StatusPill';

export interface PortfolioSummaryProps {
  portfolio: Portfolio;
  totals: PortfolioTotals;
  status: PortfolioStatus;
  investmentCount: number;
  language: SupportedLanguage;
}

export function PortfolioSummary({
  portfolio,
  totals,
  status,
  investmentCount,
  language,
}: PortfolioSummaryProps) {
  const { t } = useTranslation('investments');
  const tone = PORTFOLIO_STATUS_TONE[status];

  return (
    <Card className="p-5 sm:p-6" aria-labelledby="portfolio-summary-title">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="portfolio-summary-title" className="section-label">
            {t('currentBalance')}
          </h2>
          <div aria-live="polite">
            <p
              className={cn(
                'num mt-3 text-[1.875rem] leading-tight font-semibold tracking-[-0.02em] lg:text-[2.5rem]',
                tone
              )}
            >
              {formatCurrency(portfolio.currentBalance, language)}
            </p>
            <StatusPill status={status} className="mt-2" />
          </div>
        </div>
        <Wallet aria-hidden="true" className={cn('size-4 shrink-0', tone)} />
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-border pt-4">
        <div>
          <dt className="text-xs font-medium text-text-muted">{t('invested')}</dt>
          <dd className="num mt-1 text-sm font-semibold text-positive sm:text-base">
            {formatCurrency(totals.investedTotal, language)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-text-muted">{t('commissions')}</dt>
          <dd className="num mt-1 text-sm font-semibold text-negative sm:text-base">
            {formatCurrency(totals.commissionsTotal, language)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-text-muted">{t('residual')}</dt>
          <dd
            className={cn(
              'num mt-1 text-sm font-semibold sm:text-base',
              totals.residualTotal < 0 ? 'text-negative' : 'text-text-muted'
            )}
          >
            {formatCurrency(totals.residualTotal, language)}
          </dd>
        </div>
      </dl>

      <p className="num mt-3 text-xs text-text-muted">
        {t('deposited')}: {formatCurrency(totals.depositedTotal, language)}
      </p>

      {investmentCount > 0 && !portfolio.balanceUpdatedAt ? (
        <p className="mt-3 rounded-md bg-warning-soft px-3 py-2 text-xs font-medium text-warning">
          {t('detail.updateBalanceHint')}
        </p>
      ) : null}
    </Card>
  );
}
