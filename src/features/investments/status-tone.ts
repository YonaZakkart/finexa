import type { PortfolioStatus } from './status';

export const PORTFOLIO_STATUS_TONE: Record<PortfolioStatus, string> = {
  neutral: 'text-text-muted',
  red: 'text-negative',
  yellow: 'text-warning',
  green: 'text-positive',
};

export const PORTFOLIO_STATUS_PILL: Record<PortfolioStatus, string> = {
  neutral: 'bg-surface-hover text-text-muted',
  red: 'bg-negative-soft text-negative',
  yellow: 'bg-warning-soft text-warning',
  green: 'bg-positive-soft text-positive',
};
