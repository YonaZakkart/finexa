# Finexa

Personal finance PWA focused on daily expenses, balance, debt control and investment
portfolio monitoring. Mobile-first, offline-first and installable.

> Status: 0.5.0 — Complete UI/UX redesign: institutional dark theme, responsive app shell and
> tabular financial data.

## Features

- Daily expenses with categories, history, editing and daily/weekly charts.
- Balance, debts and optional onboarding.
- Investment portfolio monitoring: portfolios, deposits, purchases, commissions,
  residual money, manual balance, history, editing and a balance evolution chart.
- CRUD for portfolios, expenses, investments and debts with balance-impact confirmation.
- Money management panel for income, adjustments and investment movements.
- Fast panel switching: lazy routes with skeletons, prefetched panels, cached
  formatters and no per-card backdrop blur.
- Offline-first PWA, Spanish/English.
- Institutional dark design system: layered obsidian surfaces, hairline borders, a
  champagne-gold accent, semantic colors reserved for financial deltas, Inter with tabular
  numerals, and a mobile-first layout from 360 px to 1440 px.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS + CSS variables
- Zustand
- Dexie (IndexedDB)
- Recharts
- i18next + react-i18next
- React Router
- vite-plugin-pwa
- Vitest + Testing Library

## Getting started

Requires Node.js 22+ and pnpm 12+.

```bash
pnpm install
pnpm dev
```

## Quality checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm preview
```

## Project structure

```text
src/
├── assets/
├── components/
│   ├── layout/
│   └── ui/
├── features/
├── lib/
├── stores/
├── styles/
├── test/
└── types/
```
