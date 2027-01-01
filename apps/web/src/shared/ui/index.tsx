'use client';
import { useI18n } from '../i18n/LocaleProvider';
import type { ReactNode } from 'react';
import { useId, useRef, useEffect } from 'react';
import { AlertCircle, Inbox, LoaderCircle, X } from 'lucide-react';
import type { UseQueryResult } from '@tanstack/react-query';
import { errorMessage } from '../lib/error-messages';
export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </header>
  );
}
export function ErrorMessage({ error }: { error: Error | null }) {
  const { t } = useI18n();
  return error ? (
    <div role="alert" className="notice error">
      <AlertCircle size={19} />
      <span>{errorMessage(error.message, t)}</span>
    </div>
  ) : null;
}
export function LoadingState() {
  const { t } = useI18n();
  return (
    <div role="status" className="loading">
      {t('common.loading')}
    </div>
  );
}
export function SuccessMessage({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="notice success">
      {children}
    </div>
  );
}
export function EmptyState({ title, children }: { title?: string; children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Inbox size={29} />
      </span>
      <h3>{title ?? t('common.empty')}</h3>
      {children && <p>{children}</p>}
    </div>
  );
}
export function QueryState<T>({
  query,
  children,
  empty,
  showEmpty = true,
}: {
  query: UseQueryResult<T, Error>;
  children: (data: T) => ReactNode;
  empty?: string;
  showEmpty?: boolean;
}) {
  const { t } = useI18n();
  if (query.isPending)
    return (
      <div className="loading" role="status">
        <LoaderCircle className="spin" size={22} />
        {t('common.loading')}
      </div>
    );
  if (query.isError)
    return (
      <>
        <ErrorMessage error={query.error} />
        <button className="button secondary" onClick={() => void query.refetch()}>
          {t('common.retry')}
        </button>
      </>
    );
  if (showEmpty && Array.isArray(query.data) && !query.data.length)
    return <EmptyState title={empty} />;
  return <>{children(query.data)}</>;
}
export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
export function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <button type="submit" className="button" disabled={pending}>
      {pending && <LoaderCircle className="spin" size={17} />}
      {pending ? t('common.saving') : children}
    </button>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      className="modal"
      ref={dialog}
      aria-labelledby={id}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-heading">
        <h2 id={id}>{title}</h2>
        <button autoFocus className="icon-button" onClick={onClose} aria-label={t('common.close')}>
          <X size={22} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function StatusBadge({ status }: { status: string }) {
  const { t } = useI18n();
  const labels: Record<string, string> = {
    REQUESTED: t('status.requested'),
    CONFIRMED: t('status.confirmed'),
    COMPLETED: t('status.completed'),
    CANCELLED: t('status.cancelled'),
    NO_SHOW: t('status.noShow'),
    RESCHEDULED: t('status.rescheduled'),
  };
  return <span className={`badge status-${status.toLowerCase()}`}>{labels[status] || status}</span>;
}
export function NamedResource({
  title,
  items,
  pending,
  error,
  success,
  onCreate,
  canCreate,
}: {
  title: string;
  items: { _id: string; name: string }[];
  pending: boolean;
  error: Error | null;
  success: boolean;
  onCreate: (name: string) => void;
  canCreate: boolean;
}) {
  const { t, formatNumber } = useI18n();
  return (
    <div className="split-layout">
      <section className="panel">
        <div className="panel-heading">
          <h2>{title}</h2>
          <span className="count">{formatNumber(items.length)}</span>
        </div>
        {items.length ? (
          <div className="simple-list">
            {items.map((item) => (
              <div key={item._id}>
                <span className="list-mark" />
                {item.name}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </section>
      {canCreate && (
        <section className="panel">
          <h2>{t('common.addNew')}</h2>
          <form
            className="form"
            onSubmit={(event) => {
              event.preventDefault();
              const name = String(new FormData(event.currentTarget).get('name')).trim();
              if (name) onCreate(name);
            }}
          >
            <Field label={t('common.name')}>
              <input name="name" required maxLength={120} />
            </Field>
            <ErrorMessage error={error} />
            {success && <SuccessMessage>{t('common.added')}</SuccessMessage>}
            <SubmitButton pending={pending}>{t('common.add')}</SubmitButton>
          </form>
        </section>
      )}
    </div>
  );
}
