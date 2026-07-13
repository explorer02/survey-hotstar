'use client';

import type { SpecialPage } from '@explorer02/cfm-survey-sdk';
import SpecialPageCtaSection from '@/components/SpecialPageCtaSection';

type PausedPageProps = {
  page: SpecialPage;
};

/**
 * Paused special page — copy to src/components/PausedPage.tsx
 * No Header/Footer — content-phase chrome only.
 * See 00-integration/special-pages-wiring.md
 */
export default function PausedPage({ page }: PausedPageProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="relative z-[1] mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div
          className="cfm-question-card space-y-6 rounded-xl border p-8 shadow-sm"
          style={{
            background: 'var(--cfm-card-bg, #fff)',
            borderColor: 'var(--cfm-card-border-color, #e5e7eb)',
            boxShadow: 'var(--cfm-card-shadow, 0 1px 3px rgba(0,0,0,0.1))',
          }}
        >
          <h1
            className="text-2xl font-semibold"
            style={{ color: 'var(--cfm-text, #111827)' }}
            dangerouslySetInnerHTML={{ __html: page.header }}
          />
          {page.description && (
            <div
              className="text-base leading-relaxed"
              style={{ color: 'var(--cfm-text-muted, #6b7280)' }}
              dangerouslySetInnerHTML={{ __html: page.description }}
            />
          )}
          <SpecialPageCtaSection ctas={page.ctas} />
        </div>
      </main>
    </div>
  );
}
