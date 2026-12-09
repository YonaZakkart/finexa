import { ChevronLeft, ChevronRight, Edit2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Page, PageHeader } from '@/components/layout/Page';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DeleteBalanceDialog } from '@/components/ui/DeleteBalanceDialog';
import { Skeleton } from '@/components/ui/Skeleton';
import { deleteExpense } from '@/features/balance/transactions.service';
import { getCategory, getSubcategory } from '@/features/expenses/categories';
import { DailySummaryCard } from '@/features/summary/DailySummaryCard';
import { listExpensesByDate } from '@/features/transactions/transactions.repository';
import { addDaysToDate, getLocalDateString, isValidLocalDate } from '@/lib/date';
import { formatCurrency, formatDate, formatTime } from '@/lib/format';
import { roundMoney } from '@/lib/money';
import { useAppStore } from '@/stores/app.store';
import type { Transaction } from '@/types';

export function History() {
  const { t } = useTranslation('expenses');
  const { t: tCommon } = useTranslation('common');
  const { t: tCategories } = useTranslation('categories');
  const navigate = useNavigate();
  const language = useAppStore((state) => state.settings?.language ?? 'es');
  const [searchParams] = useSearchParams();
  const [currentDate, setCurrentDate] = useState(() => {
    const requested = searchParams.get('date');
    const todayDate = getLocalDateString();

    return requested && isValidLocalDate(requested) && requested <= todayDate
      ? requested
      : todayDate;
  });
  const [expenses, setExpenses] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const today = getLocalDateString();
  const yesterday = addDaysToDate(today, -1);
  const isToday = currentDate === today;
  const isYesterday = currentDate === yesterday;
  const displayDate = isToday
    ? t('today')
    : isYesterday
      ? t('yesterday')
      : formatDate(currentDate, language);

  const loadExpenses = useCallback(async () => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    setIsLoading(true);
    setError(null);

    try {
      const rows = await listExpensesByDate(currentDate);

      if (requestId === requestIdRef.current) {
        setExpenses(rows);
      }
    } catch {
      if (requestId === requestIdRef.current) {
        setError(t('loadError'));
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [currentDate, t]);

  useEffect(() => {
    void loadExpenses();

    const unsubscribe = useAppStore.subscribe((state, previous) => {
      if (state.transactions !== previous.transactions) {
        void loadExpenses();
      }
    });

    return () => {
      requestIdRef.current += 1;
      unsubscribe();
    };
  }, [loadExpenses]);

  const total = roundMoney(expenses.reduce((sum, expense) => sum + expense.amount, 0));

  const handlePrevious = () => {
    setCurrentDate((value) => addDaysToDate(value, -1));
  };

  const handleNext = () => {
    setCurrentDate((value) => {
      const next = addDaysToDate(value, 1);
      return next <= today ? next : value;
    });
  };

  const handleDateInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;

    if (value && value <= today) {
      setCurrentDate(value);
    }
  };

  return (
    <Page>
      <PageHeader title={t('history')} backLabel={tCommon('back')} onBack={() => navigate('/')} />

      <Card className="p-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handlePrevious} aria-label={t('previousDay')}>
            <ChevronLeft aria-hidden="true" className="size-5" />
          </Button>
          <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <span className="text-sm font-medium">{displayDate}</span>
            <input
              type="date"
              value={currentDate}
              max={today}
              onChange={handleDateInput}
              aria-label={t('date')}
              className="min-h-11 w-full max-w-44 rounded-md border border-border-strong bg-surface-strong px-3 py-1 text-sm text-text transition-colors focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleNext}
            aria-label={t('nextDay')}
            disabled={currentDate >= today}
          >
            <ChevronRight aria-hidden="true" className="size-5" />
          </Button>
        </div>
        <div className="mt-3 inline-flex gap-0.5 rounded-md border border-border bg-bg p-0.5">
          <Button
            size="sm"
            variant={isToday ? 'secondary' : 'ghost'}
            onClick={() => setCurrentDate(today)}
            aria-pressed={isToday}
          >
            {t('today')}
          </Button>
          <Button
            size="sm"
            variant={isYesterday ? 'secondary' : 'ghost'}
            onClick={() => setCurrentDate(yesterday)}
            aria-pressed={isYesterday}
          >
            {t('yesterday')}
          </Button>
        </div>
      </Card>

      {!isLoading && !error ? <DailySummaryCard expenses={expenses} language={language} /> : null}

      <Card className="p-5 space-y-4" aria-labelledby="expenses-title">
        <header className="flex items-center justify-between gap-3">
          <h2 id="expenses-title" className="section-label">
            {t('listTitle')}
          </h2>
          {!isLoading && !error ? (
            <span className="num text-sm font-semibold text-negative">
              {formatCurrency(total, language)}
            </span>
          ) : null}
        </header>

        {isLoading ? (
          <div className="space-y-3" aria-busy="true">
            <span className="sr-only" role="status">
              {t('loading')}
            </span>
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-14 w-full rounded-md" />
            ))}
          </div>
        ) : error ? (
          <div className="space-y-3 text-center">
            <p role="alert" className="text-sm text-negative">
              {error}
            </p>
            <Button variant="secondary" size="sm" onClick={() => void loadExpenses()}>
              {tCommon('retry')}
            </Button>
          </div>
        ) : expenses.length === 0 ? (
          <p className="py-10 text-center text-sm text-text-muted">{t('noExpenses')}</p>
        ) : (
          <ul className="-my-1 divide-y divide-border">
            {expenses.map((expense) => {
              const category = expense.category ? getCategory(expense.category) : undefined;
              const subcategory =
                category && expense.subcategory
                  ? getSubcategory(category.id, expense.subcategory)
                  : undefined;
              const categoryLabel = category
                ? tCategories(category.labelKey)
                : t('unknownCategory');
              const subcategoryLabel = subcategory ? tCategories(subcategory.labelKey) : null;

              return (
                <li key={expense.id} className="flex items-center gap-3 py-2.5">
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: category?.colorToken ?? 'var(--color-text-muted)' }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{categoryLabel}</p>
                    {subcategoryLabel ? (
                      <p className="truncate text-xs text-text-muted">{subcategoryLabel}</p>
                    ) : null}
                    {expense.note ? (
                      <p className="mt-0.5 truncate text-xs text-text-muted">{expense.note}</p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-0.5">
                    <span className="num text-sm font-semibold text-negative">
                      -{formatCurrency(expense.amount, language)}
                    </span>
                    <span className="num text-xs text-text-muted">
                      {formatTime(expense.createdAt)}
                    </span>
                  </div>
                  <div className="-mr-2 shrink-0">
                    <ActionMenu label={t('actions')}>
                      <Link
                        role="menuitem"
                        to={`/expenses/${expense.id}/edit`}
                        className="flex min-h-11 items-center gap-2 rounded-md px-3 text-sm text-text-muted hover:bg-surface-hover hover:text-text"
                      >
                        <Edit2 aria-hidden="true" className="size-4" />
                        {t('edit')}
                      </Link>
                      <button
                        role="menuitem"
                        type="button"
                        onClick={() => setDeletingId(expense.id)}
                        className="flex min-h-11 w-full items-center rounded-md px-3 text-sm text-negative hover:bg-surface-hover"
                      >
                        {t('delete')}
                      </button>
                    </ActionMenu>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      {deletingId ? (
        <DeleteBalanceDialog
          title={t('deleteTitle')}
          description={t('deleteDescription')}
          onClose={() => setDeletingId(null)}
          onConfirm={async (affectsBalance) => {
            await deleteExpense(deletingId, affectsBalance);
            setDeletingId(null);
          }}
        />
      ) : null}
    </Page>
  );
}
