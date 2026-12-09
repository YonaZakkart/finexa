import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import {
  CHART_AXIS_TICK,
  CHART_GRID_STROKE,
  CHART_LEGEND_STYLE,
  CHART_TOOLTIP_STYLE,
} from '@/components/ui/chart-theme';
import { formatCompactNumber, formatCurrency } from '@/lib/format';
import type { Language, Transaction } from '@/types';
import { calculateWeeklyChartData } from './weekly-chart';

export function WeeklyChart({
  transactions,
  weekStart,
  language,
}: {
  transactions: Transaction[];
  weekStart: string;
  language: Language;
}) {
  const { t } = useTranslation('summary');
  const { t: tCategories } = useTranslation('categories');
  const data = calculateWeeklyChartData(transactions, weekStart, language);

  if (data.categories.length === 0) {
    return (
      <Card className="p-5 text-center">
        <h2 className="section-label">{t('weeklyChart')}</h2>
        <p className="mt-3 text-sm text-text-muted">{t('noWeeklyData')}</p>
      </Card>
    );
  }

  return (
    <Card className="p-5 space-y-4" aria-labelledby="weekly-chart-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="weekly-chart-title" className="section-label">
          {t('weeklyChart')}
        </h2>
        <span className="num text-sm font-semibold text-negative">
          {formatCurrency(data.total, language)}
        </span>
      </div>
      <div className="h-64 w-full" role="img" aria-label={t('weeklyChart')}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={CHART_GRID_STROKE} vertical={false} />
            <XAxis dataKey="label" tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
            <YAxis
              width={48}
              tick={CHART_AXIS_TICK}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => formatCompactNumber(Number(value), language)}
            />
            <Tooltip
              {...CHART_TOOLTIP_STYLE}
              cursor={{ fill: 'var(--color-surface-hover)' }}
              formatter={(value, name) => [
                formatCurrency(Number(value), language),
                tCategories(String(name)),
              ]}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={CHART_LEGEND_STYLE}
              formatter={(value) => (
                <span className="text-text-muted">{tCategories(String(value))}</span>
              )}
            />
            {data.categories.map((category) => (
              <Bar
                key={category.id}
                dataKey={category.id}
                stackId="week"
                fill={category.colorToken}
                name={category.labelKey}
                maxBarSize={36}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only">
        <li>
          {t('totalSpent')}: {formatCurrency(data.total, language)}
        </li>
        {data.categories.map((category) => {
          const categoryTotal = data.rows.reduce(
            (sum, row) => sum + Number(row[category.id] ?? 0),
            0
          );

          return (
            <li key={category.id}>
              {tCategories(category.labelKey)}: {formatCurrency(categoryTotal, language)}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
