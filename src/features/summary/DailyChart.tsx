import { useTranslation } from 'react-i18next';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Card } from '@/components/ui/Card';
import { CHART_LEGEND_STYLE, CHART_TOOLTIP_STYLE } from '@/components/ui/chart-theme';
import { formatCurrency } from '@/lib/format';
import type { Language, Transaction } from '@/types';
import { calculateDailyCategoryData } from './daily-chart';

export function DailyChart({
  expenses,
  language,
}: {
  expenses: Transaction[];
  language: Language;
}) {
  const { t } = useTranslation('summary');
  const { t: tCategories } = useTranslation('categories');
  const data = calculateDailyCategoryData(expenses);
  const chartData = data.slices.map((slice) => ({
    name: slice.labelKey,
    value: slice.value,
    fill: slice.colorToken,
    percentage: slice.percentage,
  }));

  if (chartData.length === 0) {
    return (
      <Card className="p-5 text-center">
        <h2 className="section-label">{t('dailyChart')}</h2>
        <p className="mt-3 text-sm text-text-muted">{t('noDailyData')}</p>
      </Card>
    );
  }

  return (
    <Card className="p-5 space-y-4" aria-labelledby="daily-chart-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="daily-chart-title" className="section-label">
          {t('dailyChart')}
        </h2>
        <span className="num text-sm font-semibold text-negative">
          {formatCurrency(data.total, language)}
        </span>
      </div>
      <div className="h-64 w-full" role="img" aria-label={t('dailyChart')}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              innerRadius="55%"
              outerRadius="80%"
              paddingAngle={1}
              stroke="var(--color-surface)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {chartData.map((slice) => (
                <Cell key={slice.name} fill={slice.fill} />
              ))}
            </Pie>
            <Tooltip
              {...CHART_TOOLTIP_STYLE}
              formatter={(value, name) => {
                const slice = chartData.find((item) => item.name === name);

                return [
                  `${formatCurrency(Number(value), language)} (${slice?.percentage ?? 0}%)`,
                  tCategories(String(name)),
                ];
              }}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={CHART_LEGEND_STYLE}
              formatter={(value) => (
                <span className="text-text-muted">{tCategories(String(value))}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only">
        <li>
          {t('totalSpent')}: {formatCurrency(data.total, language)}
        </li>
        {data.slices.map((slice) => (
          <li key={slice.categoryId}>
            {tCategories(slice.labelKey)}: {formatCurrency(slice.value, language)} (
            {slice.percentage}%)
          </li>
        ))}
      </ul>
    </Card>
  );
}
