import type { SurveyLanguage } from '@explorer02/cfm-survey-sdk';
import Header from '@/components/Header';
import ProgressBar from '@/components/ProgressBar';

type SurveyStickyChromeProps = {
  progressPercentage: number;
  languages?: SurveyLanguage[];
  selectedLanguage?: string;
  onLanguageChange?: (code: string) => void;
};

export default function SurveyStickyChrome({
  progressPercentage,
  languages,
  selectedLanguage,
  onLanguageChange,
}: SurveyStickyChromeProps) {
  return (
    <div className="cfm-sticky-chrome space-sticky-chrome sticky top-0 z-30">
      <Header
        embedded
        languages={languages}
        selectedLanguage={selectedLanguage}
        onLanguageChange={onLanguageChange}
      />
      <div className="mx-auto w-full px-4 pb-3 sm:px-6 lg:px-8" style={{ maxWidth: 'var(--cfm-max-width, 64rem)' }}>
        <div data-cfm-progress>
          <ProgressBar progressPercentage={progressPercentage} />
        </div>
      </div>
    </div>
  );
}
