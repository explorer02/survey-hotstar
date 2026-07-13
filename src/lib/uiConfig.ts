/**
 * Read branding from survey-ui-config.json — copy to src/lib/uiConfig.ts
 *
 * NEVER declare a global UI_CONFIG in SurveyPage or components.
 * Import this module or the JSON directly after Phase 6c apply.
 */
import type { CustomFieldValueMap } from '@explorer02/cfm-survey-sdk';
import surveyUiConfig from '../../survey-ui-config.json';

export type SurveyUiConfigJson = typeof surveyUiConfig;

/** Wizard live preview overrides — no-op in production builds. */
export type LiveLayoutFlags = {
  showHeader?: boolean;
  showFooter?: boolean;
  showProgressBar?: boolean;
  showLanguageSwitcher?: boolean;
  showQuestionNumbers?: boolean;
  showCompanyName?: boolean;
  showFooterLogo?: boolean;
};

export type LiveChromePatch = {
  companyName?: string;
  logoUrl?: string | null;
  headerDescription?: { show?: boolean; text?: string };
  layoutFlags?: LiveLayoutFlags;
  buttonLabels?: { next?: string; back?: string; submit?: string };
  copyrightText?: string;
  footerLinkColumns?: {
    show: boolean;
    heading: string;
    links: { label: string; url: string }[];
  }[];
  footerSocial?: {
    showLinkedIn?: boolean;
    linkedInUrl?: string;
    showInstagram?: boolean;
    instagramUrl?: string;
    showX?: boolean;
    xUrl?: string;
  };
  footerContactSupport?: { show?: boolean; phone?: string; email?: string };
};

let liveChromePatch: LiveChromePatch | null = null;

export function applyLiveChromePatch(patch: LiveChromePatch | null): void {
  if (patch === null) {
    liveChromePatch = null;
    return;
  }
  liveChromePatch = { ...(liveChromePatch ?? {}), ...patch };
}

export function getSurveyUiConfig(): SurveyUiConfigJson {
  return surveyUiConfig;
}

export function getCompanyName(): string {
  if (liveChromePatch?.companyName !== undefined) {
    return liveChromePatch.companyName.trim();
  }
  return surveyUiConfig.global?.companyName?.trim() ?? '';
}

export function getLogoFileName(): string | null {
  const fileName = surveyUiConfig.global?.logo?.fileName as string | null | undefined;
  if (typeof fileName !== 'string') return null;
  const trimmed = fileName.trim();
  return trimmed ? trimmed : null;
}

/** Transparent placeholder copied to public/ — wizard replaces via same data-cfm-logo img. */
export const LOGO_PLACEHOLDER_FILE = 'logo-placeholder.svg';

/** Logo src for Header/Footer img — always returns a path (placeholder when no fileName). */
export function getLogoSrc(options?: { staticExport?: boolean }): string {
  if (liveChromePatch?.logoUrl) return liveChromePatch.logoUrl;
  const fileName = getLogoFileName() ?? LOGO_PLACEHOLDER_FILE;
  return options?.staticExport !== false ? `./${fileName}` : `/${fileName}`;
}

export function shouldShowCompanyName(): boolean {
  if (liveChromePatch?.layoutFlags?.showCompanyName !== undefined) {
    return Boolean(liveChromePatch.layoutFlags.showCompanyName);
  }
  return surveyUiConfig.global?.header?.showCompanyName !== false;
}

export function shouldShowHeaderDescription(): boolean {
  const live = liveChromePatch?.headerDescription;
  if (live?.show !== undefined) {
    return live.show === true && Boolean((live.text ?? getHeaderDescription()).trim());
  }
  const header = surveyUiConfig.global?.header as
    | { showDescription?: boolean; descriptionText?: string }
    | undefined;
  return header?.showDescription === true && Boolean(header.descriptionText?.trim());
}

export function getHeaderDescription(): string {
  if (liveChromePatch?.headerDescription?.text !== undefined) {
    return liveChromePatch.headerDescription.text.trim();
  }
  const header = surveyUiConfig.global?.header as { descriptionText?: string } | undefined;
  return header?.descriptionText?.trim() ?? '';
}

export function getFooterSocial(): {
  showLinkedIn: boolean;
  linkedInUrl: string;
  showInstagram: boolean;
  instagramUrl: string;
  showX: boolean;
  xUrl: string;
} {
  const live = liveChromePatch?.footerSocial;
  if (live) {
    return {
      showLinkedIn: live.showLinkedIn === true,
      linkedInUrl: live.linkedInUrl?.trim() ?? '',
      showInstagram: live.showInstagram === true,
      instagramUrl: live.instagramUrl?.trim() ?? '',
      showX: live.showX === true,
      xUrl: live.xUrl?.trim() ?? '',
    };
  }
  const social = (
    surveyUiConfig.global?.footer as
      | {
          social?: {
            showLinkedIn?: boolean;
            linkedInUrl?: string;
            showInstagram?: boolean;
            instagramUrl?: string;
            showX?: boolean;
            xUrl?: string;
          };
        }
      | undefined
  )?.social;
  return {
    showLinkedIn: social?.showLinkedIn === true,
    linkedInUrl: social?.linkedInUrl?.trim() ?? '',
    showInstagram: social?.showInstagram === true,
    instagramUrl: social?.instagramUrl?.trim() ?? '',
    showX: social?.showX === true,
    xUrl: social?.xUrl?.trim() ?? '',
  };
}

export function getFooterContactSupport(): { show: boolean; phone: string; email: string } {
  const live = liveChromePatch?.footerContactSupport;
  if (live) {
    return {
      show: live.show === true,
      phone: live.phone?.trim() ?? '',
      email: live.email?.trim() ?? '',
    };
  }
  const contact = (
    surveyUiConfig.global?.footer as
      | { contactSupport?: { show?: boolean; phone?: string; email?: string } }
      | undefined
  )?.contactSupport;
  return {
    show: contact?.show === true,
    phone: contact?.phone?.trim() ?? '',
    email: contact?.email?.trim() ?? '',
  };
}

export function getSurveyTitle(): string {
  return surveyUiConfig.global?.surveyTitle?.trim() ?? '';
}

export function getThankYouMessage(): string {
  return surveyUiConfig.global?.thankYouMessage?.trim() ?? '';
}

export function getBrowserTabTitle(): string {
  return surveyUiConfig.global?.browserTabTitle?.trim() ?? getSurveyTitle();
}

export function getButtonLabels(): { next: string; back: string; submit: string } {
  const live = liveChromePatch?.buttonLabels;
  if (live) {
    return {
      next: live.next?.trim() || 'Next',
      back: live.back?.trim() || 'Back',
      submit: live.submit?.trim() || 'Submit',
    };
  }
  const buttons = surveyUiConfig.global?.buttons;
  return {
    next: buttons?.next?.trim() || 'Next',
    back: buttons?.back?.trim() || 'Back',
    submit: buttons?.submit?.trim() || 'Submit',
  };
}

export function getFooterCopyright(): string {
  if (liveChromePatch?.copyrightText !== undefined) {
    return liveChromePatch.copyrightText.trim();
  }
  return surveyUiConfig.global?.footer?.copyrightText?.trim() ?? '';
}

export function getFooterLinks(): { label: string; url: string }[] {
  return getFooterLinkColumns().flatMap((col) => (col.show !== false ? col.links : []));
}

export function getFooterLinkColumns(): {
  show: boolean;
  heading: string;
  links: { label: string; url: string }[];
}[] {
  const live = liveChromePatch?.footerLinkColumns;
  if (Array.isArray(live) && live.length > 0) return live;
  const columns = surveyUiConfig.global?.footer?.linkColumns;
  if (Array.isArray(columns) && columns.length > 0) return columns;
  const links = (
    surveyUiConfig.global?.footer as { links?: { label: string; url: string }[] } | undefined
  )?.links;
  if (Array.isArray(links) && links.length > 0) {
    return [{ show: true, heading: '', links }];
  }
  return [];
}

function readLiveDomFlag(attr: string): boolean | undefined {
  if (typeof window === 'undefined') return undefined;
  const value = document.documentElement.getAttribute(attr);
  if (value === '0') return false;
  if (value === '1') return true;
  return undefined;
}

function resolveLiveLayoutFlag(
  live: boolean | undefined,
  domAttr: string,
  cssVar: string | null,
  configFallback: boolean,
): boolean {
  if (live !== undefined) return live;
  const fromDom = readLiveDomFlag(domAttr);
  if (fromDom !== undefined) return fromDom;
  if (cssVar) return readLiveChromeFlag(cssVar, configFallback);
  return configFallback;
}

export function getLayoutFlags(): LiveLayoutFlags & { showHeader: boolean; showFooter: boolean; showProgressBar: boolean; showLanguageSwitcher: boolean; showQuestionNumbers: boolean; showCompanyName: boolean; showFooterLogo: boolean } {
  const layout = surveyUiConfig.global?.layout ?? {};
  const header = surveyUiConfig.global?.header ?? {};
  const footer = surveyUiConfig.global?.footer ?? {};
  const live = liveChromePatch?.layoutFlags ?? {};
  return {
    showHeader: resolveLiveLayoutFlag(
      live.showHeader,
      'data-cfm-show-header',
      null,
      layout.showHeader !== false,
    ),
    showFooter: resolveLiveLayoutFlag(
      live.showFooter,
      'data-cfm-show-footer',
      null,
      layout.showFooter !== false,
    ),
    showProgressBar: resolveLiveLayoutFlag(
      live.showProgressBar,
      'data-cfm-show-progress',
      null,
      layout.showProgressBar !== false,
    ),
    showLanguageSwitcher: resolveLiveLayoutFlag(
      live.showLanguageSwitcher,
      'data-cfm-show-language',
      null,
      layout.showLanguageSwitcher === true,
    ),
    showQuestionNumbers: resolveLiveLayoutFlag(
      live.showQuestionNumbers,
      'data-cfm-show-question-numbers',
      '--cfm-show-question-numbers',
      layout.showQuestionNumbers !== false,
    ),
    showCompanyName: resolveLiveLayoutFlag(
      live.showCompanyName,
      'data-cfm-show-company',
      '--cfm-header-show-company',
      header.showCompanyName !== false,
    ),
    showFooterLogo: resolveLiveLayoutFlag(
      live.showFooterLogo,
      'data-cfm-show-footer-logo',
      null,
      footer.showLogo !== false,
    ),
  };
}

function readLiveChromeFlag(cssVar: string, configFallback: boolean): boolean {
  if (typeof window === 'undefined') return configFallback;
  const root = document.documentElement;
  const live =
    root.style.getPropertyValue(cssVar).trim() ||
    getComputedStyle(root).getPropertyValue(cssVar).trim();
  if (live === '0') return false;
  if (live === '1') return true;
  return configFallback;
}

/** Wizard live preview reads --cfm-show-question-numbers; production uses survey-ui-config.json. */
export function showQuestionNumbersInChrome(): boolean {
  const flags = getLayoutFlags();
  return readLiveChromeFlag('--cfm-show-question-numbers', flags.showQuestionNumbers);
}

export function getPlaceholders(): Record<string, string> {
  return { ...(surveyUiConfig.placeholders ?? {}) };
}

const SDK_PLACEHOLDER_ALIASES: Record<string, string> = {
  firstName: 'FIRST_NAME',
  lastName: 'LAST_NAME',
  email: 'EMAIL_ADDRESS',
};

/** Wizard storage keys (firstName) → SDK token keys (FIRST_NAME) for useSurveySDK placeholders. */
export function resolveSdkPlaceholders(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(getPlaceholders())) {
    const sdkKey = SDK_PLACEHOLDER_ALIASES[key] ?? key.toUpperCase().replace(/\s+/g, '_');
    out[sdkKey] = value;
  }
  return out;
}

/** Runtime hook options from survey-ui-config.json Tokens step. */
export function resolveSurveySdkRuntimeOptions(): {
  placeholders: Record<string, string>;
  debug: boolean;
  savePartialResponse: false | true | { debounceMs: number };
} {
  return {
    placeholders: resolveSdkPlaceholders(),
    debug: isDebugEnabled(),
    savePartialResponse: resolveSavePartialResponse(),
  };
}

function coerceCustomFieldValue(raw: string): string | number | string[] {
  const trimmed = raw.trim();
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (Array.isArray(parsed) && parsed.every((x) => typeof x === 'string')) {
        return parsed;
      }
    } catch {
      /* use string */
    }
  }
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const n = Number(trimmed);
    if (Number.isFinite(n)) return n;
  }
  return raw;
}

/** Merge wizard JSON customFields over module defaults — stable ref for hook + Question. */
export function resolveCustomFieldValues(
  base: CustomFieldValueMap = {},
): CustomFieldValueMap {
  const out: CustomFieldValueMap = { ...base };
  const customFields = (surveyUiConfig as { customFields?: Record<string, string> }).customFields ?? {};
  for (const [key, value] of Object.entries(customFields)) {
    out[key] = coerceCustomFieldValue(String(value));
  }
  return out;
}

export function isDebugEnabled(): boolean {
  return surveyUiConfig.debug?.enabled === true;
}

/** Maps survey-ui-config.json → useSurveySDK options.savePartialResponse */
export function resolveSavePartialResponse(): false | true | { debounceMs: number } {
  const partialSave = (
    surveyUiConfig as { partialSave?: { enabled?: boolean; debounceMs?: number } }
  ).partialSave;
  if (!partialSave?.enabled) return false as const;
  const debounceMs = partialSave.debounceMs ?? 1500;
  if (debounceMs === 1500) return true;
  return { debounceMs };
}

export type NpsButtonStyle = 'standard' | 'numbered' | 'emoji' | 'pill';

function readLiveNpsButtonStyle(): NpsButtonStyle | null {
  if (typeof window === 'undefined') return null;
  const root = document.documentElement;
  const attr = root.getAttribute('data-cfm-nps-button-style');
  if (attr === 'standard' || attr === 'numbered' || attr === 'emoji' || attr === 'pill') {
    return attr;
  }
  const live =
    root.style.getPropertyValue('--cfm-nps-button-style').trim() ||
    getComputedStyle(root).getPropertyValue('--cfm-nps-button-style').trim();
  if (live === 'standard' || live === 'numbered' || live === 'emoji' || live === 'pill') {
    return live;
  }
  return null;
}

/** Wizard bridge + survey-ui-config.json override API `buttonStyle` for NPS cells. */
export function resolveNpsButtonStyle(questionStyle?: string): NpsButtonStyle {
  const live = readLiveNpsButtonStyle();
  if (live) return live;

  if (
    questionStyle === 'standard' ||
    questionStyle === 'numbered' ||
    questionStyle === 'emoji' ||
    questionStyle === 'pill'
  ) {
    return questionStyle;
  }

  const fromJson = (
    surveyUiConfig.questionTypes as { NPS_SCALE?: { buttonStyle?: string } } | undefined
  )?.NPS_SCALE?.buttonStyle;
  if (
    fromJson === 'standard' ||
    fromJson === 'numbered' ||
    fromJson === 'emoji' ||
    fromJson === 'pill'
  ) {
    return fromJson;
  }
  return 'numbered';
}

function readLiveNpsHintText(kind: 'min' | 'max'): string | null {
  if (typeof window === 'undefined') return null;
  const root = document.documentElement;
  const cssVar = kind === 'min' ? '--cfm-hint-min-text' : '--cfm-hint-max-text';
  const fromCss =
    root.style.getPropertyValue(cssVar).trim() ||
    getComputedStyle(root).getPropertyValue(cssVar).trim();
  return fromCss || null;
}

function resolveNpsHintText(kind: 'min' | 'max', questionFallback: string): string {
  const fromCss = readLiveNpsHintText(kind);
  if (fromCss) return fromCss;
  if (questionFallback.trim()) return questionFallback;

  const nps = (
    surveyUiConfig.questionTypes as { NPS_SCALE?: { hintMinText?: string; hintMaxText?: string } } | undefined
  )?.NPS_SCALE;
  const fromJson = kind === 'min' ? nps?.hintMinText : nps?.hintMaxText;
  const trimmed = fromJson?.trim();
  return trimmed || questionFallback;
}

export function resolveNpsHintMinLabel(questionFallback = ''): string {
  return resolveNpsHintText('min', questionFallback);
}

export function resolveNpsHintMaxLabel(questionFallback = ''): string {
  return resolveNpsHintText('max', questionFallback);
}

/** API placeholder wins; then survey-ui-config TEXTFIELD.defaultPlaceholder; then fallback. */
export function resolveTextFieldPlaceholder(apiPlaceholder?: string): string {
  const fromApi = apiPlaceholder?.trim();
  if (fromApi) return fromApi;
  const fromConfig = (
    surveyUiConfig.questionTypes as { TEXTFIELD?: { defaultPlaceholder?: string } } | undefined
  )?.TEXTFIELD?.defaultPlaceholder?.trim();
  return fromConfig || 'Type your response here...';
}
