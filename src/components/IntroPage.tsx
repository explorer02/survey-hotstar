'use client';

import { motion } from 'framer-motion';
import type { SurveyLanguage, SpecialPage } from '@explorer02/cfm-survey-sdk';
import LanguageSelector from '@/components/LanguageSelector';
import SpecialPageCtaSection from '@/components/SpecialPageCtaSection';

type IntroPageProps = {
  page: SpecialPage;
  languages: SurveyLanguage[];
  selectedLanguage: string;
  onLanguageChange: (languageCode: string) => void;
  onStart: () => void;
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

/**
 * Intro special page — copy to src/components/IntroPage.tsx
 * BLOCKING: Start button required — onClick={onStart}, data-cfm-btn-start.
 * Parent wires onStart → onAction({ type: 'START' }). See phase-5-6-build-gate.md#intro-start-gate
 * No Header/Footer on intro — content-phase chrome only.
 */
export default function IntroPage({
  page,
  languages,
  selectedLanguage,
  onLanguageChange,
  onStart,
}: IntroPageProps) {
  const startCta = page.ctas?.start;
  const startLabel = startCta?.label ?? page.ctaLabel ?? 'Start Survey';

  return (
    <div className="flex min-h-screen flex-col">
      <main className="relative z-[1] mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="absolute right-4 top-6 sm:right-6 lg:right-8">
          <LanguageSelector
            languages={languages}
            selectedLanguage={selectedLanguage}
            onChange={onLanguageChange}
            align="right"
          />
        </div>
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="cfm-question-card space-y-6 rounded-xl border p-8 shadow-sm sm:p-10"
          style={{
            background: 'var(--cfm-card-bg, #fff)',
            borderColor: 'var(--cfm-card-border-color, #e5e7eb)',
            boxShadow: 'var(--cfm-card-shadow, 0 1px 3px rgba(0,0,0,0.1))',
          }}
        >
          <motion.p
            variants={item}
            className="text-xs font-semibold uppercase tracking-[0.3em]"
            style={{ color: 'var(--cfm-accent, #6b7280)' }}
          >
            ✦ Hotstar · Viewer Feedback
          </motion.p>
          <motion.h1
            variants={item}
            data-cfm-survey-title
            className="text-3xl font-bold leading-tight sm:text-4xl"
            style={{ color: 'var(--cfm-text, #111827)' }}
            dangerouslySetInnerHTML={{ __html: page.header }}
          />
          {page.description && (
            <motion.div
              variants={item}
              className="text-base leading-relaxed"
              style={{ color: 'var(--cfm-text-muted, #6b7280)' }}
              dangerouslySetInnerHTML={{ __html: page.description }}
            />
          )}
          <motion.div variants={item}>
            <motion.button
              type="button"
              onClick={onStart}
              data-cfm-btn-start
              whileHover={{ y: -2, scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="space-btn-primary space-btn-primary--lg"
            >
              <span className="space-btn-play" aria-hidden="true">▶</span> {startLabel}
            </motion.button>
          </motion.div>
          <SpecialPageCtaSection ctas={page.ctas} />
        </motion.div>
      </main>
    </div>
  );
}
