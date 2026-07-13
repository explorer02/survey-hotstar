import { useEffect, useRef, useState } from 'react';
import type { SurveyLanguage } from '@explorer02/cfm-survey-sdk';
import { getLayoutFlags } from '../lib/uiConfig';

type LanguageSelectorProps = {
  languages: SurveyLanguage[];
  selectedLanguage: string;
  onChange: (languageCode: string) => void;
  /** Menu alignment relative to the trigger. */
  align?: 'left' | 'right';
};

/**
 * Themed language switcher (space UI). Presentation only (Tier 2) — the
 * data contract is unchanged: onChange(code) bubbles to SurveyPage state,
 * which re-memoizes the hook options and the SDK re-maps translations
 * client-side (no re-fetch). Renders nothing for single-language surveys.
 */
export default function LanguageSelector({
  languages,
  selectedLanguage,
  onChange,
  align = 'right',
}: LanguageSelectorProps) {
  const { showLanguageSwitcher } = getLayoutFlags();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!showLanguageSwitcher || !languages || languages.length <= 1) {
    return null;
  }

  const current = languages.find(l => l.code === selectedLanguage) ?? languages[0];

  return (
    <div ref={ref} data-cfm-language className="space-lang">
      <button
        type="button"
        className="space-lang-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${current.name}`}
        onClick={() => setOpen(o => !o)}
      >
        <svg className="space-lang-globe" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M3 12h18M12 3c2.5 2.5 3.8 5.7 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.7-3.8-9S9.5 5.5 12 3z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
        <span className="space-lang-code">{current.code.toUpperCase()}</span>
        <svg
          className={`space-lang-chevron${open ? ' space-lang-chevron--open' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <ul className={`space-lang-menu space-lang-menu--${align}`} role="listbox">
          {languages.map(lang => {
            const active = lang.code === current.code;
            return (
              <li key={lang.code} role="option" aria-selected={active}>
                <button
                  type="button"
                  className={`space-lang-item${active ? ' space-lang-item--active' : ''}`}
                  onClick={() => {
                    onChange(lang.code);
                    setOpen(false);
                  }}
                >
                  <span className="space-lang-item-name">{lang.name}</span>
                  <span className="space-lang-item-code">{lang.code.toUpperCase()}</span>
                  <svg className="space-lang-check" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
