'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { HeartPulse, CalendarCheck, ShieldCheck, Stethoscope } from 'lucide-react';
import { useLogin, useRegister } from './hooks';
import { useAuth } from './AuthProvider';
import type { AccountType } from './types';
import { ErrorMessage, Field, SubmitButton } from '../../shared/ui';
import { LanguageSwitcher } from '../../shared/i18n/LanguageSwitcher';
export function AuthPage() {
  const { t } = useI18n();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const auth = useAuth();
  const login = useLogin();
  const register = useRegister();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next');
  const destination = next?.startsWith('/') && !next.startsWith('//') ? next : '/';
  useEffect(() => {
    if (auth.token) router.replace(destination);
  }, [auth.token, destination, router]);
  if (auth.token || auth.loading)
    return (
      <div className="loading min-h-screen" role="status">
        {t('common.preparing')}
      </div>
    );
  const mutation = mode === 'login' ? login : register;
  return (
    <main className="auth-layout">
      <section className="auth-story">
        <a className="brand" href="/login">
          <span className="brand-icon">
            <HeartPulse />
          </span>
          <span>
            {t('brand.name')}
            <small>HEALTH HUB</small>
          </span>
        </a>
        <div className="auth-story-content">
          <span className="overline">{t('auth.storyEyebrow')}</span>
          <h1>
            {t('auth.storyTitleFirst')}
            <br />
            {t('auth.storyTitleSecond')}
          </h1>
          <p>
            {t('auth.storyDescriptionFirst')}
            <br />
            {t('auth.storyDescriptionSecond')}
          </p>
          <div className="orbit-art" aria-hidden="true">
            <div className="orbit-ring" />
            <div className="orbit-center">
              <HeartPulse size={70} strokeWidth={1.3} />
            </div>
            <span className="orbit-card first">
              <CalendarCheck size={24} />
              {t('auth.flexibleAppointments')}
            </span>
            <span className="orbit-card second">
              <ShieldCheck size={24} />
              {t('auth.trustedCare')}
            </span>
            <span className="orbit-card third">
              <Stethoscope size={24} />
              {t('auth.findYourDoctor')}
            </span>
          </div>
        </div>
        <small>{t('auth.storyFooter')}</small>
      </section>
      <section className="auth-form-side">
        <nav className="auth-language-bar" aria-label={t('language.label')}>
          <LanguageSwitcher />
        </nav>
        <div className="auth-form-wrap">
          <span className="eyebrow">{t('auth.welcomeEyebrow')}</span>
          <h2>{mode === 'login' ? t('auth.loginTitle') : t('auth.registerTitle')}</h2>
          <p>{mode === 'login' ? t('auth.loginDescription') : t('auth.registerDescription')}</p>
          <div className="segmented">
            <button
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login');
                register.reset();
              }}
            >
              {t('auth.signIn')}
            </button>
            <button
              className={mode === 'register' ? 'active' : ''}
              onClick={() => {
                setMode('register');
                login.reset();
              }}
            >
              {t('auth.newAccount')}
            </button>
          </div>
          <form
            className="form"
            key={mode}
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const credentials = {
                email: String(data.get('email')),
                password: String(data.get('password')),
              };
              const onSuccess = (result: { token: string }) => auth.signIn(result.token);
              if (mode === 'login') login.mutate(credentials, { onSuccess });
              else
                register.mutate(
                  {
                    ...credentials,
                    name: String(data.get('name')),
                    phone: String(data.get('phone')),
                    accountType: data.get('accountType') as AccountType,
                  },
                  { onSuccess },
                );
            }}
          >
            {mode === 'register' && (
              <>
                <Field label={t('auth.fullName')}>
                  <input name="name" autoComplete="name" required maxLength={120} />
                </Field>
                <Field label={t('auth.mobile')}>
                  <input name="phone" type="tel" dir="ltr" autoComplete="tel" />
                </Field>
                <Field label={t('auth.accountType')}>
                  <select name="accountType">
                    <option value="PATIENT">{t('auth.patientOption')}</option>
                    <option value="PROVIDER">{t('auth.providerOption')}</option>
                  </select>
                </Field>
              </>
            )}
            <Field label={t('auth.email')}>
              <input
                name="email"
                type="email"
                dir="ltr"
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </Field>
            <Field
              label={t('auth.password')}
              hint={mode === 'register' ? t('auth.passwordHint') : undefined}
            >
              <input
                name="password"
                type="password"
                dir="ltr"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={mode === 'register' ? 8 : undefined}
                required
              />
            </Field>
            <ErrorMessage error={mutation.error} />
            <SubmitButton pending={mutation.isPending}>
              {mode === 'login' ? t('auth.signIn') : t('auth.registerSubmit')}
            </SubmitButton>
          </form>
          <p className="auth-footnote">{t('auth.footnote')}</p>
        </div>
      </section>
    </main>
  );
}
