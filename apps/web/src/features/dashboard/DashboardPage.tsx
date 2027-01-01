'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import Link from 'next/link';
import {
  CalendarCheck,
  CalendarDays,
  Stethoscope,
  Building2,
  HeartPulse,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { useMyAppointments } from '../appointments/hooks';
import { AppointmentSummary } from '../appointments/AppointmentsPage';
import { useSpecialties } from '../specialties/hooks';
import { roleMessageKeys } from '../organizations/types';
import { PageHeader, QueryState, EmptyState } from '../../shared/ui';
export function DashboardPage() {
  const { t, formatNumber } = useI18n();
  const { session } = useAuth();
  const user = session!.user;
  const isPatient = user.accountType === 'PATIENT';
  const appointments = useMyAppointments(isPatient);
  const specialties = useSpecialties();
  const active =
    appointments.data?.filter((a) => ['REQUESTED', 'CONFIRMED'].includes(a.status)) || [];
  const upcoming = [...active]
    .filter((a) => a.scheduleId && new Date(a.scheduleId.startAt) >= new Date())
    .sort(
      (a, b) =>
        new Date(a.scheduleId!.startAt).getTime() - new Date(b.scheduleId!.startAt).getTime(),
    );
  return (
    <>
      <PageHeader
        eyebrow={t('dashboard.eyebrow')}
        title={t('dashboard.greeting', { name: user.name.split(' ')[0] })}
        description={
          isPatient ? t('dashboard.patientDescription') : t('dashboard.providerDescription')
        }
      />
      <section className="welcome-banner">
        <div>
          <span className="overline">{t('dashboard.bannerEyebrow')}</span>
          <h2>
            {isPatient ? (
              <>
                {t('dashboard.patientTitleFirst')}
                <br />
                {t('dashboard.patientTitleSecond')}
              </>
            ) : (
              <>
                {t('dashboard.providerTitleFirst')}
                <br />
                {t('dashboard.providerTitleSecond')}
              </>
            )}
          </h2>
          <p>
            {isPatient
              ? t('dashboard.patientBannerDescription')
              : t('dashboard.providerBannerDescription')}
          </p>
          <Link className="button light" href={isPatient ? '/doctors' : '/organizations'}>
            {isPatient ? <Search size={18} /> : <Building2 size={18} />}
            {isPatient ? t('nav.findDoctor') : t('dashboard.manageFacilities')}
          </Link>
        </div>
        <div className="banner-art" aria-hidden="true">
          <div className="banner-circle outer" />
          <div className="banner-circle inner" />
          <HeartPulse className="banner-heart" size={100} strokeWidth={1.1} />
          <span className="banner-float">
            <ShieldCheck size={23} />
            {t('dashboard.carePriority')}
          </span>
          <span className="banner-plus">+</span>
        </div>
      </section>
      <div className="stat-grid">
        <div className="stat-card">
          <span className="tile-icon">
            <CalendarDays size={23} />
          </span>
          <div>
            <span>{t('dashboard.activeBookings')}</span>
            <strong>
              {isPatient
                ? appointments.isError
                  ? '—'
                  : appointments.isPending
                    ? '…'
                    : formatNumber(active.length)
                : '—'}
            </strong>
          </div>
        </div>
        <div className="stat-card">
          <span className="tile-icon blue">
            <CalendarCheck size={23} />
          </span>
          <div>
            <span>{isPatient ? t('dashboard.completedVisits') : t('dashboard.memberships')}</span>
            <strong>
              {isPatient
                ? appointments.isError
                  ? '—'
                  : appointments.isPending
                    ? '…'
                    : formatNumber(
                        appointments.data?.filter((a) => a.status === 'COMPLETED').length ?? 0,
                      )
                : formatNumber(session?.memberships.length ?? 0)}
            </strong>
          </div>
        </div>
        <Link href="/doctors" className="stat-card stat-link">
          <span className="tile-icon lilac">
            <Stethoscope size={23} />
          </span>
          <div>
            <span>{t('dashboard.nextStep')}</span>
            <strong className="stat-label">{t('dashboard.discoverDoctors')}</strong>
          </div>
        </Link>
      </div>
      <div className="dashboard-columns">
        <section className="panel">
          <div className="panel-heading">
            <h2>{isPatient ? t('dashboard.nextAppointment') : t('dashboard.workspaces')}</h2>
            <Link className="text-button" href={isPatient ? '/appointments' : '/organizations'}>
              {t('common.viewAll')}
            </Link>
          </div>
          {isPatient ? (
            <QueryState query={appointments} showEmpty={false}>
              {() =>
                upcoming.length ? (
                  <div className="upcoming-appointment">
                    <AppointmentSummary appointment={upcoming[0]} />
                    <Link className="button secondary" href="/appointments">
                      {t('dashboard.appointmentDetails')}
                    </Link>
                  </div>
                ) : (
                  <EmptyState title={t('dashboard.firstStep')}>
                    <Link href="/doctors">{t('dashboard.bookFirst')}</Link>
                  </EmptyState>
                )
              }
            </QueryState>
          ) : session!.memberships.length ? (
            <div className="simple-list">
              {session!.memberships
                .filter((m) => m.organizationId)
                .map((m) => (
                  <Link
                    className="workspace-link"
                    key={m._id}
                    href={`/workspace/${m.organizationId!._id}`}
                  >
                    <span className="tile-icon">
                      <Building2 size={21} />
                    </span>
                    <span>
                      <strong>{m.organizationId!.name}</strong>
                      <small>{t(roleMessageKeys[m.role])}</small>
                    </span>
                  </Link>
                ))}
            </div>
          ) : (
            <EmptyState title={t('dashboard.addFacilityEmpty')}>
              <Link href="/organizations">{t('organizations.addTitle')}</Link>
            </EmptyState>
          )}
        </section>
        <aside className="care-note">
          <span className="tile-icon">
            <HeartPulse size={23} />
          </span>
          <h2>{t('dashboard.careNoteTitle')}</h2>
          <p>{t('dashboard.careNoteDescription')}</p>
          <Link className="text-button" href="/profile">
            {t('dashboard.reviewProfile')}
          </Link>
          <div className="care-line" aria-hidden="true" />
        </aside>
      </div>
      <section className="specialty-section">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">{t('dashboard.specialtyEyebrow')}</span>
            <h2>{t('dashboard.specialtyTitle')}</h2>
          </div>
          <Link className="text-button" href="/doctors">
            {t('dashboard.allDoctors')}
          </Link>
        </div>
        <QueryState query={specialties} empty={t('dashboard.specialtiesEmpty')}>
          {(list) => (
            <div className="specialty-grid">
              {list.slice(0, 6).map((s, i) => (
                <Link
                  key={s}
                  href={`/doctors?specialty=${encodeURIComponent(s)}`}
                  className={`specialty-tile tone-${i % 3}`}
                >
                  <Stethoscope size={27} strokeWidth={1.5} />
                  <span>{s}</span>
                </Link>
              ))}
            </div>
          )}
        </QueryState>
      </section>
    </>
  );
}
