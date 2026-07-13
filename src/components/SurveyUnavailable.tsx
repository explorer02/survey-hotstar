'use client';

import { motion } from 'framer-motion';

type SurveyUnavailableProps = {
  /** `not-found`: no survey to show. `error`: the fetch failed. */
  variant: 'not-found' | 'error';
  /** Raw error message — surfaced only when `debug` is on. */
  detail?: string;
  debug?: boolean;
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

const COPY = {
  'not-found': {
    title: 'Survey not found',
    description:
      "We couldn't find a survey at this link. It may have been closed or moved, or the link may be incomplete. Please double-check the link you were given.",
  },
  error: {
    title: 'Signal lost',
    description:
      "We couldn't load the survey right now. Check your connection and try again in a moment.",
  },
} as const;

/**
 * Themed fallback for when no survey can be shown — the fetch failed
 * (`variant="error"`) or there is no survey to render (`variant="not-found"`).
 * Agent-authored Tier 2 screen; renders inside SurveyPage's MotionConfig +
 * SpaceScene backdrop. Reads only documented hook state via props — no SDK
 * wiring, dispatch, or answer shapes touched.
 */
export default function SurveyUnavailable({ variant, detail, debug }: SurveyUnavailableProps) {
  const copy = COPY[variant];

  return (
    <div className="flex min-h-screen flex-col">
      <main className="relative z-[1] mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <motion.div variants={container} initial="hidden" animate="show" className="w-full">
          <motion.div
            variants={item}
            className="space-status-emblem"
            data-variant={variant}
            aria-hidden="true"
          >
            {variant === 'error' ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9v4" />
                <path d="M12 17h.01" />
              </svg>
            ) : (
              // Satellite signal arcs crossed out — "no signal / can't be found".
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 11a9 9 0 0 1 9 9" />
                <path d="M4 4a16 16 0 0 1 16 16" />
                <circle cx="5" cy="19" r="1.5" />
                <path d="m2 2 20 20" />
              </svg>
            )}
          </motion.div>

          <motion.h1 variants={item} className="space-status-title">
            {copy.title}
          </motion.h1>

          <motion.p variants={item} className="space-status-desc">
            {copy.description}
          </motion.p>

          {variant === 'error' && (
            <motion.div variants={item} className="space-status-actions">
              <button
                type="button"
                className="space-btn-primary"
                onClick={() => window.location.reload()}
              >
                <span className="space-status-retry-icon" aria-hidden="true">
                  ↻
                </span>
                Try again
              </button>
            </motion.div>
          )}

          {debug && detail && (
            <motion.p variants={item} className="space-status-detail" data-testid="survey-error-detail">
              {detail}
            </motion.p>
          )}
        </motion.div>
      </main>
    </div>
  );
}
