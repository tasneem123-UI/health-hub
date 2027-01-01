'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Stethoscope, Building2, CalendarDays } from 'lucide-react';
import { useDoctorSearch } from './hooks';
import { useSpecialties } from '../specialties/hooks';
import { useOrganizations } from '../organizations/hooks';
import { useAuth } from '../auth/AuthProvider';
import { BookingDialog } from '../appointments/BookingDialog';
import type { Doctor } from './types';
import { PageHeader, QueryState, Field, EmptyState } from '../../shared/ui';
export function DoctorsPage() {
  const { t, formatNumber } = useI18n();
  const params = useSearchParams();
  const [filters, setFilters] = useState({ name: '', specialty: params.get('specialty') || '' });
  const [selected, setSelected] = useState<Doctor | null>(null);
  const query = useDoctorSearch(filters);
  const specialties = useSpecialties();
  const organizations = useOrganizations();
  const { session } = useAuth();
  const orgFilter = params.get('organization');
  return (
    <>
      <PageHeader
        eyebrow={t('doctors.eyebrow')}
        title={t('doctors.title')}
        description={t('doctors.description')}
      />
      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          setFilters({ name: String(data.get('name')), specialty: String(data.get('specialty')) });
        }}
      >
        <Field label={t('doctors.name')}>
          <input name="name" placeholder={t('doctors.searchPlaceholder')} />
        </Field>
        <Field label={t('doctors.specialty')}>
          <select name="specialty" defaultValue={filters.specialty}>
            <option value="">{t('doctors.allSpecialties')}</option>
            {specialties.data?.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </Field>
        <button className="button">
          <Search size={18} />
          {t('nav.findDoctor')}
        </button>
      </form>
      <QueryState query={query} empty={t('doctors.empty')}>
        {(allDoctors) => {
          const doctors = orgFilter
            ? allDoctors.filter((d) => d.organizationId === orgFilter)
            : allDoctors;
          return doctors.length ? (
            <>
              <div className="results-label">
                {t('doctors.results', { count: formatNumber(doctors.length) })}
              </div>
              <div className="card-grid">
                {doctors.map((doctor, index) => (
                  <article className="panel doctor-card" key={doctor._id}>
                    <div className="doctor-card-top">
                      <span className={`doctor-avatar tone-${index % 3}`}>
                        <Stethoscope size={30} strokeWidth={1.6} />
                      </span>
                      <span className="badge neutral">{doctor.specialty}</span>
                    </div>
                    <h2>{t('common.doctorName', { name: doctor.name })}</h2>
                    <p className="icon-text">
                      <Building2 size={17} />
                      {organizations.data?.find((o) => o._id === doctor.organizationId)?.name ||
                        t('organizations.facility')}
                    </p>
                    <div className="card-divider" />
                    <p className="muted">{t('doctors.bookingHint')}</p>
                    {session?.user.accountType === 'PATIENT' ? (
                      <button className="button secondary full" onClick={() => setSelected(doctor)}>
                        <CalendarDays size={18} />
                        {t('booking.availableSlots')}
                      </button>
                    ) : (
                      <span className="muted">{t('doctors.patientsOnly')}</span>
                    )}
                  </article>
                ))}
              </div>
            </>
          ) : (
            <EmptyState title={t('doctors.organizationEmpty')} />
          );
        }}
      </QueryState>
      {selected && <BookingDialog doctor={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
