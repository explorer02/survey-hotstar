import type { SurveyLanguage } from '@explorer02/cfm-survey-sdk';
import SurveyLogoImage from '../lib/surveyUi/SurveyLogoImage';
import { getCompanyName, getLogoSrc } from '../lib/uiConfig';
import LanguageSelector from './LanguageSelector';

type HeaderProps = {
  /** When true, omits shadow — use inside `SurveyStickyChrome`. */
  embedded?: boolean;
  languages?: SurveyLanguage[];
  selectedLanguage?: string;
  onLanguageChange?: (code: string) => void;
};

/**
 * Slim mission-bar header (space theme). Keeps the data-cfm-logo /
 * data-cfm-company hooks; the placeholder logo image stays mounted but
 * hidden — the wordmark carries the brand. The right slot shows the
 * language switcher when the survey is multilingual, else a status chip.
 */
export default function Header({
  embedded = false,
  languages,
  selectedLanguage,
  onLanguageChange,
}: HeaderProps) {
  const companyName = getCompanyName() || 'Hotstar';
  const logoSrc = getLogoSrc();
  const showLanguage = Boolean(languages && languages.length > 1 && onLanguageChange);

  return (
    <header className={`cfm-header space-header relative w-full ${embedded ? 'z-20' : 'z-10'}`}>
      <div className="space-header-inner">
        <div className="space-header-brand">
          <SurveyLogoImage
            data-cfm-logo
            src={logoSrc}
            alt={companyName}
            width={30}
            height={30}
            priority
            className="space-header-logo object-contain"
            style={{ background: 'transparent' }}
          />
          <span data-cfm-company className="space-header-wordmark">
            {companyName}
          </span>
        </div>

        {showLanguage ? (
          <LanguageSelector
            languages={languages!}
            selectedLanguage={selectedLanguage ?? languages![0].code}
            onChange={onLanguageChange!}
            align="right"
          />
        ) : (
          <div className="space-header-status hs-header-chip" aria-hidden="true">
            <span className="hs-header-chip-star">★</span>
            <span className="space-header-status-text">Rate&nbsp;&amp;&nbsp;Review</span>
          </div>
        )}
      </div>
    </header>
  );
}
