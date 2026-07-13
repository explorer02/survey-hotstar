'use client';

import type { SpecialPageCtas, SurveyCtaButton } from '@explorer02/cfm-survey-sdk';

type SpecialPageCtaSectionProps = {
  ctas?: SpecialPageCtas;
};

function EmailCaptureCta({ cta }: { cta: SurveyCtaButton }) {
  return (
    <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
      {cta.ctaDescription && (
        <p className="text-sm text-gray-600">{cta.ctaDescription}</p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          placeholder={cta.inputPlaceholder ?? 'Enter Email'}
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[var(--cfm-input-focus-ring,#e20074)] focus:ring-1 focus:ring-[var(--cfm-input-focus-ring,#e20074)]"
        />
        <button
          type="button"
          className="rounded-md bg-[var(--cfm-primary,#e20074)] px-6 py-2 text-sm font-semibold text-[var(--cfm-button-text,#fff)] transition-opacity hover:opacity-90"
        >
          {cta.label}
        </button>
      </div>
    </div>
  );
}

export default function SpecialPageCtaSection({ ctas }: SpecialPageCtaSectionProps) {
  if (!ctas) return null;

  const redirect = ctas.redirect?.enabled ? ctas.redirect : undefined;
  const sendEmailResponse = ctas.sendEmailResponse?.enabled ? ctas.sendEmailResponse : undefined;
  const resumptionNotification = ctas.resumptionNotification?.enabled
    ? ctas.resumptionNotification
    : undefined;
  const reopenNotification = ctas.reopenNotification?.enabled ? ctas.reopenNotification : undefined;

  const emailCta = sendEmailResponse ?? resumptionNotification ?? reopenNotification;

  if (!redirect && !emailCta) return null;

  return (
    <div className="space-y-4 pt-2">
      {emailCta && <EmailCaptureCta cta={emailCta} />}
      {redirect?.url && (
        <a
          href={redirect.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex rounded-md bg-[var(--cfm-primary,#222222)] px-6 py-2 text-sm font-semibold text-[var(--cfm-button-text,#fff)] transition-opacity hover:opacity-90"
        >
          {redirect.label}
        </a>
      )}
    </div>
  );
}
