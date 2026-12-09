import { Scale, Sparkles, TrendingDown, Wallet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Page, PageHeader } from '@/components/layout/Page';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/format';
import { useAppStore } from '@/stores/app.store';
import { selectBalance, selectNetBalance, selectTotalDebt } from '@/stores/selectors';

function BalanceCard() {
  const { t } = useTranslation('dashboard');
  const currentBalance = useAppStore(selectBalance);
  const language = useAppStore((state) => state.settings?.language ?? 'es');
  const tone =
    currentBalance < 0 ? 'text-negative' : currentBalance > 0 ? 'text-positive' : 'text-text';

  return (
    <Card className="p-5 sm:p-6" aria-labelledby="balance-title">
      <div className="flex items-center justify-between">
        <h2 id="balance-title" className="section-label">
          {t('balance')}
        </h2>
        <Wallet aria-hidden="true" className="size-4 text-accent" />
      </div>
      <p
        aria-live="polite"
        className={cn(
          'num mt-4 text-[1.875rem] leading-tight font-semibold tracking-[-0.02em] lg:text-[2.5rem]',
          tone
        )}
      >
        {formatCurrency(currentBalance, language)}
      </p>
      {currentBalance < 0 ? (
        <p className="mt-2 text-xs font-medium text-negative">{t('negativeBalance')}</p>
      ) : null}
    </Card>
  );
}

function DebtCard() {
  const { t } = useTranslation('dashboard');
  const totalDebt = useAppStore(selectTotalDebt);
  const language = useAppStore((state) => state.settings?.language ?? 'es');
  const tone = totalDebt > 0 ? 'text-negative' : 'text-text-muted';

  return (
    <Card className="p-4 sm:p-5" aria-labelledby="debt-title">
      <div className="flex items-center justify-between">
        <h2 id="debt-title" className="section-label">
          {t('debt')}
        </h2>
        <TrendingDown aria-hidden="true" className={cn('size-4', tone)} />
      </div>
      <p
        aria-live="polite"
        className={cn('num mt-3 text-lg font-semibold tracking-[-0.02em] sm:text-2xl', tone)}
      >
        {formatCurrency(totalDebt, language)}
      </p>
    </Card>
  );
}

function NetCard() {
  const { t } = useTranslation('dashboard');
  const netBalance = useAppStore(selectNetBalance);
  const language = useAppStore((state) => state.settings?.language ?? 'es');

  return (
    <Card className="p-4 sm:p-5" aria-labelledby="net-title">
      <div className="flex items-center justify-between">
        <h2 id="net-title" className="section-label">
          {t('net')}
        </h2>
        <Scale aria-hidden="true" className="size-4 text-text-muted" />
      </div>
      <p
        aria-live="polite"
        className={cn(
          'num mt-3 text-lg font-semibold tracking-[-0.02em] sm:text-2xl',
          netBalance < 0 ? 'text-negative' : 'text-text'
        )}
      >
        {formatCurrency(netBalance, language)}
      </p>
    </Card>
  );
}

function EmptyState() {
  const { t } = useTranslation('dashboard');
  const isEmpty = useAppStore(
    (state) => state.transactions.length === 0 && state.debts.length === 0
  );

  if (!isEmpty) {
    return null;
  }

  return (
    <Card className="p-5">
      <div className="flex items-start gap-3">
        <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
        <div>
          <p className="text-sm font-medium">{t('empty.title')}</p>
          <p className="mt-1 text-sm text-text-muted">{t('empty.text')}</p>
        </div>
      </div>
    </Card>
  );
}

function QuickActions() {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();

  return (
    <Card className="p-5" aria-labelledby="actions-title">
      <h3 id="actions-title" className="section-label">
        {t('quickActions')}
      </h3>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
        <Button variant="secondary" className="justify-start" onClick={() => navigate('/money')}>
          <Wallet aria-hidden="true" className="size-4 text-accent" />
          {t('manageMoney')}
        </Button>
        <Button variant="secondary" className="justify-start" onClick={() => navigate('/debts')}>
          <TrendingDown aria-hidden="true" className="size-4 text-negative" />
          {t('manageDebts')}
        </Button>
      </div>
    </Card>
  );
}

export function Dashboard() {
  const { t } = useTranslation('dashboard');
  const { t: tCommon } = useTranslation('common');

  return (
    <Page width="wide">
      <PageHeader eyebrow={tCommon('appName')} title={t('title')} />
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-4 sm:gap-5 lg:col-span-8">
          <BalanceCard />
          <div className="grid grid-cols-2 gap-4 sm:gap-5">
            <DebtCard />
            <NetCard />
          </div>
          <EmptyState />
        </div>
        <div className="lg:col-span-4">
          <QuickActions />
        </div>
      </div>
    </Page>
  );
}
