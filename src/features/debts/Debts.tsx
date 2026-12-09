import { CheckCircle2, PlusCircle, TrendingDown } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Page, PageHeader } from '@/components/layout/Page';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DeleteBalanceDialog } from '@/components/ui/DeleteBalanceDialog';
import { cn } from '@/lib/cn';
import { formatCurrency, formatDate } from '@/lib/format';
import { useAppStore } from '@/stores/app.store';
import { selectTotalDebt } from '@/stores/selectors';
import type { Debt } from '@/types';
import { AddDebtModal } from './AddDebtModal';
import { deleteDebt } from './debts.service';
import { PayDebtDialog } from './PayDebtDialog';

function sortByCreatedAt(debts: Debt[]): Debt[] {
  return [...debts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function Debts() {
  const { t } = useTranslation('debts');
  const { t: tCommon } = useTranslation('common');
  const navigate = useNavigate();
  const debts = useAppStore((state) => state.debts);
  const totalDebt = useAppStore(selectTotalDebt);
  const language = useAppStore((state) => state.settings?.language ?? 'es');
  const [addOpen, setAddOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<import('@/types').Debt | null>(null);
  const [deletingDebt, setDeletingDebt] = useState<import('@/types').Debt | null>(null);
  const [payingDebt, setPayingDebt] = useState<Debt | null>(null);

  const activeDebts = sortByCreatedAt(debts.filter((debt) => debt.status === 'active'));
  const paidDebts = sortByCreatedAt(debts.filter((debt) => debt.status === 'paid'));
  const totalTone = totalDebt > 0 ? 'text-negative' : 'text-text-muted';

  return (
    <Page>
      <PageHeader title={t('title')} backLabel={tCommon('back')} onBack={() => navigate('/')} />

      <Card className="p-5" aria-labelledby="total-title">
        <div className="flex items-center justify-between">
          <h2 id="total-title" className="section-label">
            {t('totalDebt')}
          </h2>
          <TrendingDown aria-hidden="true" className={cn('size-5', totalTone)} />
        </div>
        <p
          aria-live="polite"
          className={cn(
            'mt-3 text-[1.875rem] leading-tight font-semibold lg:text-[2.5rem] tracking-[-0.02em] num',
            totalTone
          )}
        >
          {formatCurrency(totalDebt, language)}
        </p>
        <p className="mt-2 text-xs text-text-muted">{t('totalHint')}</p>
      </Card>

      <Card className="p-5 space-y-4" aria-labelledby="debts-title">
        <header className="flex items-center justify-between gap-3">
          <h2 id="debts-title" className="section-label">
            {t('yourDebts')}
          </h2>
          <Button variant="ghost" size="sm" onClick={() => setAddOpen(true)}>
            <PlusCircle aria-hidden="true" className="size-4" />
            {t('addDebt')}
          </Button>
        </header>

        {debts.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm font-medium">{t('noDebts')}</p>
            <p className="mt-1 text-sm text-text-muted">{t('noDebtsHint')}</p>
          </div>
        ) : (
          <>
            {activeDebts.length > 0 ? (
              <div className="space-y-3">
                <h3 className="section-label">{t('active')}</h3>
                <ul className="divide-y divide-border">
                  {activeDebts.map((debt) => (
                    <li
                      key={debt.id}
                      className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                        <p className="truncate text-sm font-medium">{debt.name}</p>
                        <p className="num shrink-0 text-sm font-semibold text-negative">
                          {formatCurrency(debt.amount, language)}
                        </p>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <Button size="sm" onClick={() => setPayingDebt(debt)}>
                          <CheckCircle2 aria-hidden="true" className="size-4" />
                          {t('markPaid')}
                        </Button>
                        <ActionMenu label={t('actions')}>
                          <button
                            role="menuitem"
                            type="button"
                            onClick={() => setEditingDebt(debt)}
                            className="flex min-h-11 w-full items-center rounded-md px-3 text-sm hover:bg-surface-hover"
                          >
                            {t('edit')}
                          </button>
                          <button
                            role="menuitem"
                            type="button"
                            onClick={() => setDeletingDebt(debt)}
                            className="flex min-h-11 w-full items-center rounded-md px-3 text-sm text-negative hover:bg-surface-hover"
                          >
                            {t('delete')}
                          </button>
                        </ActionMenu>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {paidDebts.length > 0 ? (
              <div className="space-y-3">
                <h3 className="section-label">{t('paid')}</h3>
                <ul className="divide-y divide-border">
                  {paidDebts.map((debt) => {
                    const paidDate = debt.paidAt ? new Date(debt.paidAt) : null;
                    const hasPaidDate = paidDate !== null && !Number.isNaN(paidDate.getTime());

                    return (
                      <li key={debt.id} className="py-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-text-muted">
                              {debt.name}
                            </p>
                            <p className="num mt-0.5 text-xs text-text-muted line-through decoration-text-muted/50">
                              {formatCurrency(debt.amount, language)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-sm bg-positive-soft px-1.5 py-0.5 text-xs font-medium text-positive">
                              {t('paidBadge')}
                            </span>
                            <ActionMenu label={t('actions')}>
                              <button
                                role="menuitem"
                                type="button"
                                onClick={() => setEditingDebt(debt)}
                                className="flex min-h-11 w-full items-center rounded-md px-3 text-sm hover:bg-surface-hover"
                              >
                                {t('edit')}
                              </button>
                              <button
                                role="menuitem"
                                type="button"
                                onClick={() => setDeletingDebt(debt)}
                                className="flex min-h-11 w-full items-center rounded-md px-3 text-sm text-negative hover:bg-surface-hover"
                              >
                                {t('delete')}
                              </button>
                            </ActionMenu>
                          </div>
                        </div>
                        {hasPaidDate ? (
                          <p className="num mt-1 text-xs text-text-muted">
                            {t('paidOn', { date: formatDate(paidDate, language) })}
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </>
        )}
      </Card>

      {addOpen ? <AddDebtModal onClose={() => setAddOpen(false)} /> : null}
      {editingDebt ? (
        <AddDebtModal debt={editingDebt} onClose={() => setEditingDebt(null)} />
      ) : null}
      {deletingDebt ? (
        <DeleteBalanceDialog
          title={t('deleteTitle')}
          description={t('deleteDescription')}
          onClose={() => setDeletingDebt(null)}
          onConfirm={async (affectsBalance) => {
            await deleteDebt(deletingDebt.id, affectsBalance);
            setDeletingDebt(null);
          }}
        />
      ) : null}
      {payingDebt ? <PayDebtDialog debt={payingDebt} onClose={() => setPayingDebt(null)} /> : null}
    </Page>
  );
}
