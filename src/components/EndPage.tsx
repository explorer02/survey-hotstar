'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import type { SpecialPage } from '@explorer02/cfm-survey-sdk';
import SpecialPageCtaSection from '@/components/SpecialPageCtaSection';
import { launchSpaceCelebration } from '@/lib/spaceCelebration';

type EndPageProps = {
  page: SpecialPage;
  endPageId?: string;
  debug?: boolean;
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.25 } },
};

const item = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

/**
 * End + terminal pages (end, submitted, expired, quota_fulfilled).
 * Space mission-complete treatment: orbit-ring emblem, gradient headline,
 * transmission status row, star-confetti celebration. Copy comes from
 * state.specialPage as-is; the email-capture CTA is intentionally not
 * rendered (SpecialPageCtaSection still handles redirect CTAs).
 * No Header/Footer — content-phase chrome only.
 */
export default function EndPage({ page, endPageId, debug }: EndPageProps) {
  useEffect(() => {
    let cancel: (() => void) | undefined;
    const launch = window.setTimeout(() => {
      cancel = launchSpaceCelebration();
    }, 450);
    return () => {
      window.clearTimeout(launch);
      cancel?.();
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <main className="relative z-[1] mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
        <motion.div variants={container} initial="hidden" animate="show" className="w-full">
          <motion.div
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 190, damping: 15, delay: 0.1 }}
            className="space-end-emblem-wrap"
          >
            <div className="space-end-emblem hs-end-badge">
              <span className="space-end-emblem-icon" aria-hidden="true">▶</span>
              <span className="space-end-ring space-end-ring--1" aria-hidden="true" />
              <span className="space-end-ring space-end-ring--2" aria-hidden="true" />
            </div>
          </motion.div>

          <motion.div variants={item} className="space-end-status">
            <span className="space-end-status-dot" aria-hidden="true" />
            Feedback received
          </motion.div>

          <motion.h1
            variants={item}
            data-cfm-thank-you
            className="space-end-title"
            dangerouslySetInnerHTML={{ __html: page.header }}
          />

          {page.description && (
            <motion.div
              variants={item}
              className="space-end-description"
              dangerouslySetInnerHTML={{ __html: page.description }}
            />
          )}

          <motion.div variants={item} className="space-end-divider" aria-hidden="true">
            <span>✦</span>
          </motion.div>

          <motion.div variants={item}>
            <SpecialPageCtaSection ctas={page.ctas ? { ...page.ctas, sendEmailResponse: undefined } : undefined} />
          </motion.div>

          {debug && endPageId && (
            <p className="mt-6 text-xs text-gray-500" data-testid="end-page-id">
              Selected end page: {endPageId}
            </p>
          )}
        </motion.div>
      </main>
    </div>
  );
}
