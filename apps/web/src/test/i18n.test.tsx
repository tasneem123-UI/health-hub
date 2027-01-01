import { it, expect } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { LocaleProvider, useI18n } from '../shared/i18n/LocaleProvider';
import { LanguageSwitcher } from '../shared/i18n/LanguageSwitcher';
import { createTranslator, LOCALE_COOKIE, messages, resolveLocale } from '../shared/i18n/config';
import { ErrorMessage, StatusBadge } from '../shared/ui';

function LocaleProbe() {
  const { t, dateTime, formatNumber } = useI18n();
  return (
    <>
      <h1>{t('nav.appointments')}</h1>
      <output data-testid="date">{dateTime('2030-01-01T09:00:00Z')}</output>
      <output data-testid="number">{formatNumber(12)}</output>
      <StatusBadge status="CONFIRMED" />
      <ErrorMessage error={new Error('Slot unavailable or already booked')} />
    </>
  );
}

it('starts in English with a globe trigger and reveals the two language options only when opened', () => {
  render(
    <LocaleProvider>
      <LanguageSwitcher />
      <LocaleProbe />
    </LocaleProvider>,
  );
  const trigger = screen.getByRole('button', { name: 'Language' });
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  expect(screen.getByRole('heading')).toHaveTextContent('My appointments');
  expect(document.documentElement).toHaveAttribute('lang', 'en');
  expect(document.documentElement).toHaveAttribute('dir', 'ltr');
  fireEvent.click(trigger);
  const menu = screen.getByRole('menu');
  expect(within(menu).getAllByRole('menuitemradio')).toHaveLength(2);
  expect(within(menu).getByRole('menuitemradio', { name: 'English' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  expect(within(menu).getByRole('menuitemradio', { name: 'العربية' })).toHaveAttribute(
    'aria-checked',
    'false',
  );
});

it('switches the UI, direction, dates, numbers, existing errors and status labels without clearing page state', () => {
  render(
    <LocaleProvider>
      <LanguageSwitcher />
      <LocaleProbe />
      <input aria-label="Draft" defaultValue="Keep my draft" />
    </LocaleProvider>,
  );
  const englishDate = screen.getByTestId('date').textContent;
  fireEvent.click(screen.getByRole('button', { name: 'Language' }));
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'العربية' }));
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  expect(screen.getByRole('heading')).toHaveTextContent('مواعيدي');
  expect(document.documentElement).toHaveAttribute('lang', 'ar');
  expect(document.documentElement).toHaveAttribute('dir', 'rtl');
  expect(document.cookie).toContain(`${LOCALE_COOKIE}=ar`);
  expect(screen.getByTestId('date').textContent).not.toEqual(englishDate);
  expect(screen.getByTestId('number')).toHaveTextContent('١٢');
  expect(screen.getByText('مؤكد')).toBeInTheDocument();
  expect(screen.getByRole('alert')).toHaveTextContent('الفترة لم تعد متاحة للحجز');
  expect(screen.getByLabelText('Draft')).toHaveValue('Keep my draft');
  expect(screen.getByRole('button', { name: 'اللغة' })).toHaveFocus();

  fireEvent.click(screen.getByRole('button', { name: 'اللغة' }));
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'English' }));
  expect(screen.getByRole('heading')).toHaveTextContent('My appointments');
  expect(document.documentElement).toHaveAttribute('dir', 'ltr');
  expect(document.cookie).toContain(`${LOCALE_COOKIE}=en`);
  expect(screen.getByRole('alert')).toHaveTextContent('This slot is no longer available.');
});

it('supports keyboard navigation, Escape, outside clicks and focus leaving the dropdown', () => {
  render(
    <LocaleProvider>
      <LanguageSwitcher />
      <button>Outside</button>
    </LocaleProvider>,
  );
  const trigger = screen.getByRole('button', { name: 'Language' });
  trigger.focus();
  fireEvent.keyDown(trigger, { key: 'ArrowDown' });
  const english = screen.getByRole('menuitemradio', { name: 'English' });
  const arabic = screen.getByRole('menuitemradio', { name: 'العربية' });
  expect(english).toHaveFocus();
  fireEvent.keyDown(english, { key: 'ArrowDown' });
  expect(arabic).toHaveFocus();
  fireEvent.keyDown(arabic, { key: 'Home' });
  expect(english).toHaveFocus();
  fireEvent.keyDown(english, { key: 'End' });
  expect(arabic).toHaveFocus();
  fireEvent.keyDown(arabic, { key: 'Escape' });
  expect(trigger).toHaveFocus();
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  fireEvent.click(trigger);
  fireEvent.pointerDown(screen.getByRole('button', { name: 'Outside' }));
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  fireEvent.click(trigger);
  fireEvent.blur(screen.getByRole('menuitemradio', { name: 'English' }), {
    relatedTarget: screen.getByRole('button', { name: 'Outside' }),
  });
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
});

it('uses the server-provided preference on reload and defaults unsupported values to English', () => {
  document.cookie = `${LOCALE_COOKIE}=ar; Path=/`;
  const saved = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${LOCALE_COOKIE}=`))
    ?.split('=')[1];
  render(
    <LocaleProvider initialLocale={resolveLocale(saved)}>
      <LocaleProbe />
    </LocaleProvider>,
  );
  expect(screen.getByRole('heading')).toHaveTextContent('مواعيدي');
  expect(document.documentElement).toHaveAttribute('dir', 'rtl');
  expect(resolveLocale('fr')).toBe('en');
  expect(resolveLocale()).toBe('en');
});

it('keeps interpolation parameters identical across both language dictionaries', () => {
  for (const key of Object.keys(messages.en) as (keyof typeof messages.en)[]) {
    const placeholders = (text: string) =>
      [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
    expect(placeholders(messages.ar[key]), key).toEqual(placeholders(messages.en[key]));
  }
  expect(createTranslator('en')('common.doctorName', { name: 'أحمد' })).toBe('Dr. أحمد');
  expect(createTranslator('ar')('common.doctorName', { name: 'James' })).toBe('د. James');
});
