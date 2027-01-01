'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Check, Globe } from 'lucide-react';
import { useI18n } from './LocaleProvider';
import { locales, localeConfig } from './config';

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const options = useRef<(HTMLButtonElement | null)[]>([]);
  const initialFocus = useRef(0);

  useEffect(() => {
    if (!open) return;
    options.current[initialFocus.current]?.focus();
    const closeOutside = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  function closeAndFocus() {
    setOpen(false);
    trigger.current?.focus();
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeAndFocus();
      return;
    }
    const current = options.current.findIndex((option) => option === document.activeElement);
    let next: number;
    switch (event.key) {
      case 'ArrowDown':
        next = (current + 1) % locales.length;
        break;
      case 'ArrowUp':
        next = (current - 1 + locales.length) % locales.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = locales.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    options.current[next]?.focus();
  }

  return (
    <div
      className="language-switcher"
      ref={container}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault();
          closeAndFocus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="icon-button language-trigger"
        aria-label={t('language.label')}
        title={`${t('language.label')}: ${localeConfig[locale].label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => {
          initialFocus.current = locales.indexOf(locale);
          setOpen(!open);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            initialFocus.current = event.key === 'ArrowDown' ? 0 : locales.length - 1;
            setOpen(true);
          }
        }}
      >
        <Globe size={21} strokeWidth={1.7} aria-hidden="true" />
      </button>
      {open && (
        <div
          id={menuId}
          className="language-menu"
          role="menu"
          aria-label={t('language.label')}
          onKeyDown={handleMenuKeyDown}
        >
          {locales.map((option, index) => (
            <button
              key={option}
              ref={(element) => {
                options.current[index] = element;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={locale === option}
              tabIndex={-1}
              onClick={() => {
                setLocale(option);
                closeAndFocus();
              }}
            >
              <span lang={option} dir={localeConfig[option].direction}>
                {localeConfig[option].label}
              </span>
              {locale === option && <Check size={17} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
