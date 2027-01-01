'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import type { Doctor } from '../doctors/types';
import { useAvailableSlots } from '../schedules/hooks';
import { useBookAppointment } from './hooks';
import { Modal, QueryState, ErrorMessage } from '../../shared/ui';
export function BookingDialog({ doctor, onClose }: { doctor: Doctor; onClose: () => void }) {
  const { t, dateTime } = useI18n();
  const slots = useAvailableSlots(doctor.organizationId, doctor._id);
  const book = useBookAppointment();
  const [selected, setSelected] = useState('');
  return (
    <Modal title={t('booking.title', { name: doctor.name })} onClose={onClose}>
      {book.isSuccess ? (
        <div className="booking-success">
          <CheckCircle2 size={48} />
          <h3>{t('booking.successTitle')}</h3>
          <p>{t('booking.successDescription')}</p>
          <Link className="button" href="/appointments">
            {t('booking.viewAppointments')}
          </Link>
        </div>
      ) : (
        <>
          <p>{t('booking.timezoneHint')}</p>
          <QueryState query={slots} empty={t('booking.empty')}>
            {(list) => (
              <>
                <div
                  className="slot-options"
                  role="radiogroup"
                  aria-label={t('booking.availableSlots')}
                >
                  {list.map((slot) => (
                    <label
                      key={slot._id}
                      className={`slot-option ${selected === slot._id ? 'selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="slot"
                        value={slot._id}
                        checked={selected === slot._id}
                        onChange={() => setSelected(slot._id)}
                        disabled={book.isPending}
                      />
                      <span>
                        {dateTime(slot.startAt)}
                        <small>{t('common.untilTime', { time: dateTime(slot.endAt) })}</small>
                      </span>
                    </label>
                  ))}
                </div>
                <ErrorMessage error={book.error} />
                <button
                  className="button full"
                  disabled={!list.some((s) => s._id === selected) || book.isPending}
                  onClick={() => book.mutate(selected)}
                >
                  {book.isPending ? t('booking.submitting') : t('booking.submit')}
                </button>
              </>
            )}
          </QueryState>
          <ErrorMessage error={slots.data?.length === 0 ? book.error : null} />
        </>
      )}
    </Modal>
  );
}
