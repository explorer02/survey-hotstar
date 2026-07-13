/**
 * useSurveySDK runtime options from survey-ui-config.json — copy to src/lib/surveySdkOptions.ts
 *
 * Wire in SurveyPage:
 *   import { buildSurveySdkOptions, EFFECTIVE_CUSTOM_FIELD_VALUES } from '@/lib/surveySdkOptions';
 *   import { getSurveyInstanceId } from '@/lib/surveyInstanceId';
 *
 *   const surveyOptions = useMemo(
 *     () => buildSurveySdkOptions({
 *       instanceId: getSurveyInstanceId(),
 *       language: selectedLanguage,
 *       customFieldValues: EFFECTIVE_CUSTOM_FIELD_VALUES,
 *     }),
 *     [selectedLanguage],
 *   );
 */
import type { CustomFieldValueMap } from '@explorer02/cfm-survey-sdk';
import { CUSTOM_FIELD_VALUES } from './customFieldValues';
import { resolveCustomFieldValues, resolveSurveySdkRuntimeOptions } from './uiConfig';

export interface BuildSurveySdkOptionsInput {
  instanceId: string;
  language?: string;
  customFieldValues?: CustomFieldValueMap;
}

/** Module-scope stable ref for hook options only (do not create per render). */
export const EFFECTIVE_CUSTOM_FIELD_VALUES = resolveCustomFieldValues(CUSTOM_FIELD_VALUES);

/** Stable useSurveySDK options from wizard Tokens step + survey-ui-config.json. */
export function buildSurveySdkOptions(input: BuildSurveySdkOptionsInput) {
  const runtime = resolveSurveySdkRuntimeOptions();
  return {
    instanceId: input.instanceId,
    ...(input.language ? { language: input.language } : {}),
    placeholders: runtime.placeholders,
    customFieldValues: input.customFieldValues ?? EFFECTIVE_CUSTOM_FIELD_VALUES,
    debug: runtime.debug,
    savePartialResponse: runtime.savePartialResponse,
  } as const;
}
