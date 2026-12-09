import type { CSSProperties } from 'react';

export const CHART_TOOLTIP_STYLE: {
  contentStyle: CSSProperties;
  labelStyle: CSSProperties;
  itemStyle: CSSProperties;
} = {
  contentStyle: {
    background: 'var(--color-bg-elevated)',
    border: '1px solid var(--color-border-strong)',
    borderRadius: 6,
    boxShadow: 'var(--shadow-overlay)',
    color: 'var(--color-text)',
    fontSize: 13,
    fontVariantNumeric: 'tabular-nums',
    padding: '8px 10px',
  },
  labelStyle: { color: 'var(--color-text-muted)', marginBottom: 4 },
  itemStyle: { color: 'var(--color-text)', padding: 0 },
};

export const CHART_AXIS_TICK = {
  fill: 'var(--color-text-muted)',
  fontSize: 12,
  fontVariantNumeric: 'tabular-nums',
};

export const CHART_GRID_STROKE = 'var(--color-chart-grid)';

export const CHART_LEGEND_STYLE: CSSProperties = {
  color: 'var(--color-text-muted)',
  fontSize: 13,
  paddingTop: 8,
};
