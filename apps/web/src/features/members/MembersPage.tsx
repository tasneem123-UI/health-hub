'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { useState } from 'react';
import { useWorkspace } from '../organizations/Workspace';
import type { Role, Member } from '../organizations/types';
import { roleMessageKeys } from '../organizations/types';
import { useMembers, useMemberActions } from './hooks';
import { useAuth } from '../auth/AuthProvider';
import {
  QueryState,
  Field,
  ErrorMessage,
  SubmitButton,
  SuccessMessage,
  EmptyState,
  Modal,
} from '../../shared/ui';
function MemberRow({
  member,
  organizationId,
  protectedMember,
}: {
  member: Member;
  organizationId: string;
  protectedMember: boolean;
}) {
  const { t } = useI18n();
  const { update, remove } = useMemberActions(organizationId);
  const [role, setRole] = useState(member.role);
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="member-row">
      <div>
        <strong>{member.userId?.name || t('members.accountUnavailable')}</strong>
        <small>{member.userId?.email}</small>
        <span className="badge neutral">{t(roleMessageKeys[member.role])}</span>
      </div>
      {!protectedMember && (
        <div className="member-controls">
          <select
            aria-label={t('members.roleForName', {
              name: member.userId?.name || t('members.accountUnavailable'),
            })}
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            {Object.entries(roleMessageKeys).map(([key, label]) => (
              <option key={key} value={key}>
                {t(label)}
              </option>
            ))}
          </select>
          <button
            className="button secondary"
            disabled={update.isPending || role === member.role}
            onClick={() => update.mutate({ id: member._id, role })}
          >
            {t('common.save')}
          </button>
          <button
            className="text-button danger"
            disabled={remove.isPending}
            onClick={() => setConfirm(true)}
          >
            {t('common.remove')}
          </button>
        </div>
      )}
      <ErrorMessage error={update.error} />
      {confirm && (
        <Modal title={t('members.removeTitle')} onClose={() => setConfirm(false)}>
          <p>
            {t('members.removeDescription', {
              name: member.userId?.name || t('members.accountUnavailable'),
            })}
          </p>
          <ErrorMessage error={remove.error} />
          <button
            className="button danger-button"
            disabled={remove.isPending}
            onClick={() => remove.mutate(member._id, { onSuccess: () => setConfirm(false) })}
          >
            {t('members.confirmRemove')}
          </button>
        </Modal>
      )}
    </div>
  );
}
export function MembersPage() {
  const { t } = useI18n();
  const { organizationId, organization, role } = useWorkspace();
  const { session } = useAuth();
  const query = useMembers(organizationId, role === 'ADMIN');
  const { add } = useMemberActions(organizationId);
  if (role !== 'ADMIN') return <EmptyState title={t('members.adminOnly')} />;
  return (
    <div className="split-layout">
      <section className="panel">
        <h2>{t('members.title')}</h2>
        <QueryState query={query}>
          {(list) => (
            <div className="simple-list">
              {list.map((m) => (
                <MemberRow
                  key={m._id}
                  member={m}
                  organizationId={organizationId}
                  protectedMember={
                    m.userId?._id === organization.ownerId || m.userId?._id === session?.user._id
                  }
                />
              ))}
            </div>
          )}
        </QueryState>
      </section>
      <section className="panel">
        <h2>{t('members.addTitle')}</h2>
        <p>{t('members.description')}</p>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const data = new FormData(form);
            add.mutate(
              { userId: String(data.get('userId')).trim(), role: data.get('role') as Role },
              { onSuccess: () => form.reset() },
            );
          }}
        >
          <Field label={t('members.accountId')}>
            <input
              name="userId"
              dir="ltr"
              pattern="[a-fA-F0-9]{24}"
              required
              placeholder={t('members.accountIdPlaceholder')}
            />
          </Field>
          <Field label={t('members.role')}>
            <select name="role" defaultValue="RECEPTIONIST">
              {Object.entries(roleMessageKeys).map(([key, label]) => (
                <option key={key} value={key}>
                  {t(label)}
                </option>
              ))}
            </select>
          </Field>
          <ErrorMessage error={add.error} />
          {add.isSuccess && <SuccessMessage>{t('members.added')}</SuccessMessage>}
          <SubmitButton pending={add.isPending}>{t('members.addSubmit')}</SubmitButton>
        </form>
      </section>
    </div>
  );
}
