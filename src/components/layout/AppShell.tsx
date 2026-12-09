import {
  Briefcase,
  ChartPie,
  ChevronLeft,
  LayoutDashboard,
  List,
  type LucideIcon,
  Menu,
  PanelLeftClose,
  PlusCircle,
} from 'lucide-react';
import { type RefObject, Suspense, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { preloadRoute } from '@/lib/route-preload';
import { Brand } from './Brand';
import { LanguageSwitcher } from './LanguageSwitcher';
import { OfflineIndicator } from './OfflineIndicator';
import { PwaUpdatePrompt } from './PwaUpdatePrompt';
import { LoadingFallback } from './RouteFallback';

const SIDEBAR_COLLAPSED_KEY = 'finexa:sidebar-collapsed';

interface MainNavItem {
  path: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

type ModuleId = 'expenses' | 'investments' | 'business';

interface ModuleNavItem {
  id: ModuleId;
  label: string;
  path?: string;
  placeholder?: boolean;
}

const MAIN_NAV: readonly MainNavItem[] = [
  { path: '/', label: 'dashboard:home', icon: LayoutDashboard, exact: true },
  { path: '/expenses/new', label: 'expenses:register', icon: PlusCircle },
  { path: '/history', label: 'dashboard:history', icon: List },
  { path: '/summary', label: 'dashboard:summary', icon: ChartPie },
] as const;

const INVESTMENT_NAV: readonly MainNavItem[] = [
  { path: '/investments', label: 'investments:portfolios', icon: Briefcase },
] as const;

const MODULE_NAV: readonly ModuleNavItem[] = [
  { id: 'expenses', label: 'dashboard:moduleExpenses', path: '/' },
  { id: 'investments', label: 'dashboard:moduleInvestments', path: '/investments' },
  { id: 'business', label: 'dashboard:moduleBusiness', placeholder: true },
] as const;

function isInvestmentsPath(pathname: string): boolean {
  return pathname === '/investments' || pathname.startsWith('/investments/');
}

function isModuleActive(id: ModuleId, pathname: string): boolean {
  if (id === 'investments') {
    return isInvestmentsPath(pathname);
  }

  if (id === 'expenses') {
    return !isInvestmentsPath(pathname);
  }

  return false;
}

function readSidebarPreference(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeSidebarPreference(collapsed: boolean): void {
  try {
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(collapsed));
  } catch {
    return;
  }
}

function TopNav({
  onOpenSidebar,
  sidebarOpen,
  menuButtonRef,
}: {
  onOpenSidebar: () => void;
  sidebarOpen: boolean;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
}) {
  const { t } = useTranslation('dashboard');
  const { t: tCommon } = useTranslation('common');
  const location = useLocation();

  return (
    <header className="z-30 shrink-0 border-b border-border bg-bg px-2 sm:px-4 lg:px-8">
      <nav className="flex h-14 items-center gap-2" aria-label={tCommon('mainNavigation')}>
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onOpenSidebar}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-hover hover:text-text lg:hidden"
          aria-label={tCommon('openMenu')}
          aria-expanded={sidebarOpen}
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>
        <div className="flex min-w-0 items-center gap-0.5 lg:rounded-md lg:border lg:border-border lg:bg-surface lg:p-0.5">
          {MODULE_NAV.map((module) => {
            const isActive = isModuleActive(module.id, location.pathname);
            const className = cn(
              'min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-[0.3125rem] px-2 text-[0.9375rem] font-semibold transition-colors duration-150 lg:min-h-10 lg:px-3.5 lg:text-sm lg:font-medium',
              isActive
                ? 'inline-flex text-text lg:bg-surface-hover lg:shadow-[inset_0_0_0_1px_var(--color-border-strong)]'
                : 'hidden text-text-muted hover:text-text lg:inline-flex',
              module.placeholder && 'opacity-50 cursor-not-allowed'
            );

            if (module.path && !module.placeholder) {
              const path = module.path;

              return (
                <Link
                  key={module.id}
                  to={path}
                  onPointerEnter={() => preloadRoute(path)}
                  onFocus={() => preloadRoute(path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={className}
                >
                  {t(module.label)}
                </Link>
              );
            }

            return (
              <button
                key={module.id}
                type="button"
                className={className}
                disabled={module.placeholder}
                aria-label={
                  module.placeholder ? `${t(module.label)} (${tCommon('comingSoon')})` : undefined
                }
              >
                {t(module.label)}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

interface SidebarContentProps {
  collapsed: boolean;
  showModules?: boolean;
  onNavigate?: () => void;
  onClose?: () => void;
  onToggleCollapse?: () => void;
}

function SidebarContent({
  collapsed,
  showModules = false,
  onNavigate,
  onClose,
  onToggleCollapse,
}: SidebarContentProps) {
  const { t } = useTranslation('dashboard');
  const { t: tCommon } = useTranslation('common');
  const location = useLocation();
  const isInvestments = isInvestmentsPath(location.pathname);
  const navItems = isInvestments ? INVESTMENT_NAV : MAIN_NAV;

  return (
    <>
      <div
        className={cn(
          'flex h-14 shrink-0 items-center border-b border-border',
          collapsed ? 'px-2 lg:justify-center' : 'justify-between pr-2 pl-4'
        )}
      >
        {collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden min-h-11 min-w-11 items-center justify-center rounded-md transition-colors hover:bg-surface-hover lg:inline-flex"
            aria-label={tCommon('expandSidebar')}
            aria-expanded={false}
          >
            <Brand collapsed />
          </button>
        ) : (
          <Brand />
        )}
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md transition-colors hover:bg-surface-hover lg:hidden"
            aria-label={tCommon('closeMenu')}
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
        ) : null}
        {onToggleCollapse && !collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden min-h-11 min-w-11 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-hover hover:text-text lg:inline-flex"
            aria-label={tCommon('collapseSidebar')}
            aria-expanded
          >
            <PanelLeftClose aria-hidden="true" className="size-5" />
          </button>
        ) : null}
      </div>
      {showModules ? (
        <div className="border-b border-border p-3">
          <p className="section-label px-3 pb-2">{tCommon('modules')}</p>
          <div className="space-y-1">
            {MODULE_NAV.map((module) => {
              const isActive = isModuleActive(module.id, location.pathname);
              const className = cn(
                'relative flex min-h-11 w-full items-center rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                isActive
                  ? 'bg-accent-soft text-accent before:absolute before:inset-y-2.5 before:left-0 before:w-0.5 before:rounded-full before:bg-accent'
                  : 'text-text-muted hover:bg-surface-hover hover:text-text',
                module.placeholder && 'opacity-50 cursor-not-allowed'
              );

              if (module.path && !module.placeholder) {
                const path = module.path;

                return (
                  <Link
                    key={module.id}
                    to={path}
                    onClick={onNavigate}
                    onPointerEnter={() => preloadRoute(path)}
                    onFocus={() => preloadRoute(path)}
                    aria-current={isActive ? 'page' : undefined}
                    className={className}
                  >
                    {t(module.label)}
                  </Link>
                );
              }

              return (
                <button
                  key={module.id}
                  type="button"
                  className={className}
                  disabled={module.placeholder}
                  aria-label={
                    module.placeholder ? `${t(module.label)} (${tCommon('comingSoon')})` : undefined
                  }
                >
                  {t(module.label)}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
      <nav
        className="flex-1 space-y-0.5 overflow-y-auto p-3"
        aria-label={tCommon('viewsNavigation')}
      >
        {navItems.map((item) => {
          const isActive = item.exact
            ? location.pathname === item.path
            : location.pathname.startsWith(item.path);

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              onPointerEnter={() => preloadRoute(item.path)}
              onFocus={() => preloadRoute(item.path)}
              aria-label={t(item.label)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'relative flex min-h-11 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                collapsed && 'lg:justify-center lg:px-2',
                isActive
                  ? 'bg-accent-soft text-accent before:absolute before:inset-y-2.5 before:left-0 before:w-0.5 before:rounded-full before:bg-accent'
                  : 'text-text-muted hover:bg-surface-hover hover:text-text'
              )}
            >
              <item.icon aria-hidden="true" className="size-[1.125rem] shrink-0" />
              <span className={cn(collapsed && 'lg:hidden')}>{t(item.label)}</span>
            </NavLink>
          );
        })}
      </nav>
      <div className={cn('border-t border-border p-3', collapsed && 'lg:hidden')}>
        <LanguageSwitcher />
      </div>
    </>
  );
}

function DesktopSidebar({
  collapsed,
  onToggleCollapse,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const { t } = useTranslation('common');

  return (
    <aside
      className={cn(
        'hidden h-dvh shrink-0 flex-col overflow-hidden border-r border-border bg-bg-elevated transition-[width] duration-200 ease-out lg:flex',
        collapsed ? 'w-16' : 'w-60'
      )}
      aria-label={t('sideNavigation')}
    >
      <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
    </aside>
  );
}

function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation('common');
  const asideRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (open) {
      asideRef.current?.focus();
    }
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/70 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={asideRef}
        id="mobile-navigation"
        tabIndex={-1}
        className="fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col overflow-y-auto border-r border-border bg-bg-elevated lg:hidden"
        aria-label={t('mobileNavigation')}
      >
        <SidebarContent collapsed={false} showModules onClose={onClose} onNavigate={onClose} />
      </aside>
    </>
  );
}

function BottomNav() {
  const { t } = useTranslation('dashboard');
  const { t: tCommon } = useTranslation('common');
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-bg-elevated pb-[env(safe-area-inset-bottom)] lg:hidden"
      aria-label={tCommon('bottomNavigation')}
    >
      <div className="flex h-14 items-stretch justify-around">
        {MAIN_NAV.map((item) => {
          const isActive = item.exact
            ? location.pathname === item.path
            : location.pathname.startsWith(item.path);

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onPointerEnter={() => preloadRoute(item.path)}
              onFocus={() => preloadRoute(item.path)}
              className={({ isActive: active }) =>
                cn(
                  'relative flex min-h-[44px] min-w-[72px] flex-col items-center justify-center gap-1 px-2 py-1.5 transition-colors duration-150',
                  active
                    ? 'text-accent before:absolute before:inset-x-5 before:top-0 before:h-0.5 before:rounded-full before:bg-accent'
                    : 'text-text-muted hover:text-text'
                )
              }
              aria-current={isActive ? 'page' : undefined}
            >
              <item.icon aria-hidden="true" className="size-5" />
              <span className="text-xs font-medium">{t(item.label)}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

function Footer() {
  const { t } = useTranslation('common');

  return (
    <footer className="px-4 py-6" role="contentinfo">
      <p className="num text-center text-xs text-text-muted">
        {t('version')} {__APP_VERSION__}
      </p>
    </footer>
  );
}

export function AppShell() {
  const { t } = useTranslation('common');
  const location = useLocation();
  const isInvestments = isInvestmentsPath(location.pathname);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(readSidebarPreference);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    writeSidebarPreference(sidebarCollapsed);
  }, [sidebarCollapsed]);

  useEffect(() => {
    const preloadPanels = () => {
      preloadRoute('/');
      preloadRoute('/investments');
    };

    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(preloadPanels, { timeout: 2000 });
      return () => window.cancelIdleCallback(handle);
    }

    const handle = window.setTimeout(preloadPanels, 1000);
    return () => window.clearTimeout(handle);
  }, []);

  useEffect(() => {
    if (!sidebarOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen]);

  return (
    <div className="flex h-dvh overflow-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 inline-flex min-h-11 items-center px-4 py-2 bg-accent text-text-inverse rounded-md"
      >
        {t('skipToContent')}
      </a>
      <DesktopSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((value) => !value)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          onOpenSidebar={() => setSidebarOpen(true)}
          sidebarOpen={sidebarOpen}
          menuButtonRef={menuButtonRef}
        />
        <OfflineIndicator />
        <PwaUpdatePrompt />
        <div
          id="main-content"
          tabIndex={-1}
          className={cn(
            'flex min-h-0 flex-1 flex-col overflow-y-auto',
            isInvestments ? 'pb-0' : 'pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0'
          )}
        >
          <div className="flex-1">
            <Suspense fallback={<LoadingFallback />}>
              <Outlet />
            </Suspense>
          </div>
          <Footer />
        </div>
      </div>
      {isInvestments ? null : <BottomNav />}
      <MobileSidebar
        open={sidebarOpen}
        onClose={() => {
          setSidebarOpen(false);
          menuButtonRef.current?.focus();
        }}
      />
    </div>
  );
}
