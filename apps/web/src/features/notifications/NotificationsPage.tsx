'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { Bell } from 'lucide-react';
import { useNotifications } from './hooks';
import { PageHeader, QueryState } from '../../shared/ui';
export function NotificationsPage() {
  const { t, dateTime } = useI18n();
  const query = useNotifications();
  return (
    <>
      <PageHeader
        eyebrow={t('notifications.eyebrow')}
        title={t('nav.notifications')}
        description={t('notifications.description')}
      />
      <section className="panel">
        <QueryState query={query} empty={t('notifications.empty')}>
          {(list) => (
            <div className="simple-list">
              {list.map((n) => (
                <article className="notification-item" key={n._id}>
                  <span className="tile-icon">
                    <Bell size={22} />
                  </span>
                  <div>
                    <h3>
                      {n.title === 'Appointment requested'
                        ? t('notifications.bookingTitle')
                        : n.title}
                    </h3>
                    <p>
                      {n.body === 'Your appointment request was received'
                        ? t('notifications.bookingBody')
                        : n.body}
                    </p>
                    <small>{dateTime(n.createdAt)}</small>
                  </div>
                </article>
              ))}
            </div>
          )}
        </QueryState>
      </section>
    </>
  );
}
