'use client';
import { useI18n } from '../shared/i18n/LocaleProvider';
import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  HeartPulse,
  LayoutDashboard,
  Stethoscope,
  CalendarDays,
  Building2,
  Bell,
  UserRound,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../features/auth/AuthProvider';
import { useNotifications } from '../features/notifications/hooks';
import { ErrorMessage } from '../shared/ui';
import { LanguageSwitcher } from '../shared/i18n/LanguageSwitcher';
function Navigation({ onNavigate }: { onNavigate: () => void }) {
  const { t } = useI18n();
  const { session, signOut } = useAuth();
  const pathname = usePathname();
  const isPatient = session?.user.accountType === 'PATIENT';
  const links = [
    { href: '/', label: t('nav.overview'), icon: LayoutDashboard },
    { href: '/doctors', label: t('nav.findDoctor'), icon: Stethoscope },
    ...(isPatient
      ? [{ href: '/appointments', label: t('nav.appointments'), icon: CalendarDays }]
      : []),
    { href: '/organizations', label: t('nav.organizations'), icon: Building2 },
    { href: '/notifications', label: t('nav.notifications'), icon: Bell },
    { href: '/profile', label: t('nav.profile'), icon: UserRound },
  ];
  return (
    <>
      <Link className="brand" href="/" onClick={onNavigate}>
        <span className="brand-icon">
          <HeartPulse size={26} />
        </span>
        <span>
          {t('brand.name')}
          <small>HEALTH HUB</small>
        </span>
      </Link>
      <div className="nav-label">{t('nav.personalSpace')}</div>
      <nav className="main-nav" aria-label={t('nav.mainNavigation')}>
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={pathname === href ? 'active' : ''}
            aria-current={pathname === href ? 'page' : undefined}
          >
            <Icon size={21} strokeWidth={1.7} />
            {label}
          </Link>
        ))}
      </nav>
      {!!session?.memberships.length && (
        <>
          <div className="nav-label">{t('nav.teamSpaces')}</div>
          <nav className="main-nav" aria-label={t('nav.myOrganizations')}>
            {session.memberships
              .filter((m) => m.organizationId)
              .map((m) => (
                <Link
                  key={m._id}
                  href={`/workspace/${m.organizationId!._id}`}
                  onClick={onNavigate}
                  className={
                    pathname.startsWith(`/workspace/${m.organizationId!._id}`) ? 'active' : ''
                  }
                >
                  <Building2 size={20} />
                  <span className="truncate">{m.organizationId!.name}</span>
                </Link>
              ))}
          </nav>
        </>
      )}
      <div className="sidebar-bottom">
        <div className="sidebar-note">
          <ShieldCheck size={25} />
          <strong>{t('nav.careTitle')}</strong>
          <p>{t('nav.careDescription')}</p>
        </div>
        <button className="logout-button" onClick={signOut}>
          <LogOut size={20} />
          {t('common.signOut')}
        </button>
      </div>
    </>
  );
}
function PortalContent({ children }: { children: ReactNode }) {
  const { t, dayLabel, formatNumber } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const { session } = useAuth();
  const notifications = useNotifications();
  return (
    <div className="portal">
      <a className="skip-link" href="#main-content">
        {t('nav.skipContent')}
      </a>
      <aside className={`sidebar ${menuOpen ? 'mobile-open' : ''}`}>
        <button
          className="icon-button mobile-close"
          aria-label={t('nav.closeMenu')}
          onClick={() => setMenuOpen(false)}
        >
          <X size={23} />
        </button>
        <Navigation onNavigate={() => setMenuOpen(false)} />
      </aside>
      {menuOpen && (
        <button
          className="sidebar-scrim"
          aria-label={t('nav.closeMenu')}
          onClick={() => setMenuOpen(false)}
        />
      )}
      <div className="portal-body">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button
              className="icon-button mobile-menu"
              aria-label={t('nav.openMenu')}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </button>
            <div className="topbar-title">
              {t('nav.tagline')}
              <span suppressHydrationWarning>{dayLabel()}</span>
            </div>
          </div>
          <div className="topbar-actions">
            <LanguageSwitcher />
            <Link
              className="notification-button icon-button"
              href="/notifications"
              aria-label={t('nav.viewNotifications')}
            >
              <Bell size={21} />
              {!!notifications.data?.length && (
                <span className="notification-count">
                  {notifications.data.length > 9
                    ? `${formatNumber(9)}+`
                    : formatNumber(notifications.data.length)}
                </span>
              )}
            </Link>
            <span className="topbar-divider" />
            <Link href="/profile" className="user-menu">
              <span className="user-avatar">{session!.user.name.charAt(0)}</span>
              <span>
                <strong>{session!.user.name}</strong>
                <small>
                  {session!.user.accountType === 'PATIENT'
                    ? t('auth.patientAccount')
                    : t('auth.provider')}
                </small>
              </span>
            </Link>
          </div>
        </header>
        <main id="main-content" className="main-content">
          {children}
          <footer className="page-footer">
            <span>{t('brand.footer')}</span>
            <HeartPulse size={17} />
          </footer>
        </main>
      </div>
    </div>
  );
}
export function PortalShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (!auth.loading && !auth.token) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [auth.loading, auth.token, pathname, router]);
  if (auth.loading)
    return (
      <div role="status" className="loading min-h-screen">
        {t('common.preparing')}
      </div>
    );
  if (!auth.token) return null;
  if (auth.error || !auth.session)
    return (
      <main className="mx-auto max-w-xl p-8">
        <ErrorMessage error={auth.error} />
        <div className="button-row">
          <button className="button" onClick={auth.retry}>
            {t('common.retry')}
          </button>
          <button className="button secondary" onClick={auth.signOut}>
            {t('common.signOut')}
          </button>
        </div>
      </main>
    );
  return <PortalContent>{children}</PortalContent>;
}
