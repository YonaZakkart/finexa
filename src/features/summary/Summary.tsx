import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { Page, PageHeader } from '@/components/layout/Page';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { getLocalDateString, getWeekStart } from '@/lib/date';
import { useAppStore } from '@/stores/app.store';
import { DailySummaryCard } from './DailySummaryCard';

const WeeklyChart = lazy(() =>
  import('./WeeklyChart').then((module) => ({ default: module.WeeklyChart }))
);
const DailyChart = lazy(() =>
  import('./DailyChart').then((module) => ({ default: module.DailyChart }))
);

function ChartFallback() {
  return (
    <Card className="space-y-4 p-5" aria-busy="true">
      <Skeleton className="h-4 w-32 rounded-md" />
      <Skeleton className="h-64 w-full rounded-md" />
    </Card>
  );
}

export function Summary() {
  const { t } = useTranslation('summary');
  const [searchParams, setSearchParams] = useSearchParams();
  const transactions = useAppStore((state) => state.transactions);
  const language = useAppStore((state) => state.settings?.language ?? 'es');
  const today = getLocalDateString();
  const view = searchParams.get('view') === 'daily' ? 'daily' : 'weekly';
  const todayExpenses = transactions.filter(
    (transaction) => transaction.type === 'expense' && transaction.date === today
  );

  return (
    <Page>
      <PageHeader title={t('title')} />

      <DailySummaryCard expenses={todayExpenses} language={language} />

      <Card
        className="flex flex-wrap items-center justify-between gap-3 p-3 pl-5"
        aria-labelledby="charts-title"
      >
        <h2 id="charts-title" className="section-label">
          {t('charts')}
        </h2>
        <div className="inline-flex gap-0.5 rounded-md border border-border bg-bg p-0.5">
          <Button
            size="sm"
            variant={view === 'weekly' ? 'secondary' : 'ghost'}
            aria-pressed={view === 'weekly'}
            onClick={() => setSearchParams({ view: 'weekly' })}
          >
            {t('weeklyChart')}
          </Button>
          <Button
            size="sm"
            variant={view === 'daily' ? 'secondary' : 'ghost'}
            aria-pressed={view === 'daily'}
            onClick={() => setSearchParams({ view: 'daily' })}
          >
            {t('dailyChart')}
          </Button>
        </div>
      </Card>

      <Suspense fallback={<ChartFallback />}>
        {view === 'weekly' ? (
          <WeeklyChart
            transactions={transactions}
            weekStart={getWeekStart(today)}
            language={language}
          />
        ) : (
          <DailyChart expenses={todayExpenses} language={language} />
        )}
      </Suspense>
    </Page>
  );
}
