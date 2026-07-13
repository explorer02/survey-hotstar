'use client';

import { useState, useMemo, useEffect } from 'react';
import type { ReactElement } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useSurveySDK } from '@explorer02/cfm-survey-sdk';
import type { Survey } from '@explorer02/cfm-survey-sdk';
import Footer from '@/components/Footer';
import Question from '@/components/Question';
import SpaceScene from '@/components/SpaceScene';
import AppRail from '@/components/AppRail';
import SurveyStickyChrome from '@/components/SurveyStickyChrome';
import IntroPage from './IntroPage';
import EndPage from './EndPage';
import PausedPage from './PausedPage';
import SurveyUnavailable from '@/components/SurveyUnavailable';
import { buildSurveySdkOptions, EFFECTIVE_CUSTOM_FIELD_VALUES } from '@/lib/surveySdkOptions';
import { getSurveyInstanceId } from '@/lib/surveyInstanceId';

/**
 * Map a survey-fetch Error to a user-facing screen. A missing / invalid /
 * unauthorized survey reads as "not found"; anything else (network, timeout,
 * server) reads as a retryable error.
 */
function classifyFetchError(error: Error): 'not-found' | 'error' {
  return /not[\s-]?found|404|no survey|does not exist|invalid|unauthor/i.test(error.message)
    ? 'not-found'
    : 'error';
}

const pageTransition = {
  initial: { opacity: 0, y: 28, scale: 0.995 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -24, scale: 0.995 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
};

const questionEntrance = (index: number) => ({
  initial: { opacity: 0, y: 36 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay: 0.1 + index * 0.09, ease: [0.22, 1, 0.36, 1] as const },
});

type SurveyContentProps = {
  survey: Survey;
  state: ReturnType<typeof useSurveySDK>['state'];
  submitSurveyResults: ReturnType<typeof useSurveySDK>['submitSurveyResults'];
  onAction: ReturnType<typeof useSurveySDK>['onAction'];
  selectedLanguage?: string;
  onLanguageChange: (language: string) => void;
};

function SurveyContent({
  survey,
  state,
  submitSurveyResults,
  onAction,
  selectedLanguage,
  onLanguageChange,
}: SurveyContentProps) {
  useEffect(() => {
    const onScroll = () => onAction({ type: 'SCROLL' });
    window.addEventListener('scroll', onScroll, { passive: true, once: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [onAction]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id) {
            onAction({
              type: 'RECORD_QUESTION_VIEW',
              payload: { questionIds: [entry.target.id] },
            });
          }
        }
      },
      { threshold: 0.5 },
    );

    state.currentQuestions.forEach(q => {
      const el = document.getElementById(q.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [state.currentQuestions, onAction]);

  const navCta = state.navCta ?? {
    backLabel: 'Back',
    primaryLabel: state.primaryButtonType === 'submit' ? 'Submit' : 'Next',
    submittingLabel: 'Submitting...',
  };
  const { backLabel, primaryLabel, submittingLabel } = navCta;

  return (
    <div className="flex min-h-screen flex-col">
      <div className="relative z-[1] flex min-h-screen flex-col">
        <SurveyStickyChrome
          progressPercentage={state.progressPercentage}
          languages={survey.languages}
          selectedLanguage={selectedLanguage ?? survey.language}
          onLanguageChange={onLanguageChange}
        />

        <main
          className="mx-auto w-full flex-1 px-4 py-10 sm:px-6 lg:px-8"
          style={{ maxWidth: 'var(--cfm-max-width, 896px)' }}
        >
          <div
            className="cfm-survey-content space-y-10"
            style={{ backgroundColor: 'var(--cfm-layout-bg, transparent)' }}
          >
            {state.currentQuestions.map((question, index) => (
              <motion.div key={question.id} {...questionEntrance(index)}>
                <Question
                  question={question}
                  selectedValue={state.answers[question.id]}
                  allAnswers={state.answers}
                  validationError={state.validationErrors[question.id]}
                  onSelect={answerValue =>
                    onAction({ type: 'CHANGE', payload: { questionId: question.id, answerValue } })
                  }
                  onAction={onAction}
                />
              </motion.div>
            ))}
          </div>

          {submitSurveyResults.error && (
            <p className="mt-6 text-sm text-red-600">{submitSurveyResults.error.message}</p>
          )}

          <div className="mt-10 flex items-center justify-between gap-4">
            <div>
              {state.canGoBack && (
                <motion.button
                  type="button"
                  data-cfm-btn-back
                  onClick={() => onAction({ type: 'PREVIOUS' })}
                  whileHover={{ x: -3 }}
                  whileTap={{ scale: 0.96 }}
                  className="space-btn-ghost"
                >
                  ← {backLabel}
                </motion.button>
              )}
            </div>

            <motion.button
              type="button"
              data-cfm-btn-next
              onClick={() => onAction({ type: 'NEXT' })}
              disabled={submitSurveyResults.isLoading}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              className="space-btn-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitSurveyResults.isLoading ? submittingLabel : primaryLabel}
              <span className="space-btn-arrow" aria-hidden="true">→</span>
            </motion.button>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

function StatusScreen({ children }: { children: ReactElement }) {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="relative z-[1] flex flex-1 flex-col items-center justify-center gap-6">
        {children}
      </main>
    </div>
  );
}

export default function SurveyPage() {
  const [selectedLanguage, setSelectedLanguage] = useState<string | undefined>(undefined);

  const surveyOptions = useMemo(
    () =>
      buildSurveySdkOptions({
        instanceId: getSurveyInstanceId(),
        language: selectedLanguage,
        customFieldValues: EFFECTIVE_CUSTOM_FIELD_VALUES,
      }),
    [selectedLanguage],
  );

  const { surveyQueryResults, submitSurveyResults, state, onAction } = useSurveySDK({
    options: surveyOptions,
  });

  const survey = surveyQueryResults.data;

  let routeKey = 'content';
  let page: ReactElement | null = null;

  if (surveyQueryResults.isLoading) {
    routeKey = 'loading';
    page = (
      <StatusScreen>
        <>
          <div className="space-loader" />
          <p className="text-sm tracking-widest uppercase" style={{ color: 'var(--cfm-text-muted, #6b7280)' }}>
            Loading your survey…
          </p>
        </>
      </StatusScreen>
    );
  } else if (surveyQueryResults.error) {
    const variant = classifyFetchError(surveyQueryResults.error);
    routeKey = variant === 'not-found' ? 'not-found' : 'error';
    page = (
      <SurveyUnavailable
        variant={variant}
        detail={surveyQueryResults.error.message}
        debug={surveyOptions.debug}
      />
    );
  } else if (!survey) {
    routeKey = 'not-found';
    page = <SurveyUnavailable variant="not-found" debug={surveyOptions.debug} />;
  } else if (state.phase.kind === 'intro' && state.specialPage) {
    routeKey = 'intro';
    page = (
      <IntroPage
        page={state.specialPage}
        languages={survey.languages}
        selectedLanguage={selectedLanguage ?? survey.language}
        onLanguageChange={setSelectedLanguage}
        onStart={() => onAction({ type: 'START' })}
      />
    );
  } else if (state.phase.kind === 'paused' && state.specialPage) {
    routeKey = 'paused';
    page = <PausedPage page={state.specialPage} />;
  } else if (state.phase.kind === 'end' && state.specialPage) {
    routeKey = 'end';
    page = (
      <EndPage
        page={state.specialPage}
        endPageId={state.phase.endPageId}
        debug={surveyOptions.debug}
      />
    );
  } else if (state.phase.kind === 'submitted' && state.specialPage) {
    routeKey = 'submitted';
    page = <EndPage page={state.specialPage} />;
  } else if (state.phase.kind === 'expired' && state.specialPage) {
    routeKey = 'expired';
    page = <EndPage page={state.specialPage} />;
  } else if (state.phase.kind === 'quota_fulfilled' && state.specialPage) {
    routeKey = 'quota';
    page = <EndPage page={state.specialPage} />;
  } else {
    routeKey = `content-${state.currentPageIndex}`;
    page = (
      <SurveyContent
        survey={survey!}
        state={state}
        submitSurveyResults={submitSurveyResults}
        onAction={onAction}
        selectedLanguage={selectedLanguage}
        onLanguageChange={setSelectedLanguage}
      />
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {/* Scene lives outside AnimatePresence so it never unmounts between
          phases — no background flash during page transitions. */}
      <SpaceScene />
      <AppRail />
      <AnimatePresence mode="wait">
        <motion.div key={routeKey} {...pageTransition}>
          {page}
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}
