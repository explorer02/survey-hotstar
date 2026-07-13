/**
 * Portable custom field values template — copy to src/lib/customFieldValues.ts
 *
 * Populate keys from:
 * 1. Survey logic rules where conditionEntity.entityType === 'CUSTOM_FIELD'
 * 2. Question copy tokens {{_c_…}} in questionText / questionRichText / display variants
 *
 * Values come from CRM/transaction context — NOT from survey respondent UI.
 * Pass the same stable map to useSurveySDK({ options: { customFieldValues } }) only —
 * the hook resolves placeholders and logic internally (do not pass to Question).
 *
 * See: docs/00-integration/custom-field-logic-and-navigation.md
 *      docs/00-integration/placeholders-and-custom-fields-wiring.md
 *      docs/00-integration/client-lib-folder.md
 */

import type { CustomFieldValueMap } from '@explorer02/cfm-survey-sdk';

/**
 * fieldType → client value shape:
 *
 * | fieldType              | Value shape                          | Example |
 * |------------------------|--------------------------------------|---------|
 * | TEXT / TEXT_MULTI      | string                               | 'abc' |
 * | TEXTAREA               | string                               | 'long text' |
 * | NUMBER                 | number or numeric string             | 2 or '0' |
 * | PICKLIST               | string (option id)                   | 'uuid-option-id' |
 * | PICKLIST_MULTISELECT   | string[] (option ids)                | ['id-a', 'id-b'] |
 * | DATETIME               | epoch ms (number or numeric string)  | 1781029800000 |
 *
 * Missing keys are treated as empty for logic evaluation.
 */
export const CUSTOM_FIELD_VALUES: CustomFieldValueMap = {
  // Example — skip SLIDER page when CASE_SENSITIVE_TEXT equals 'abc' (integration-test survey):
  // '_c_67199096d294be011a2b4773': 'abc',

  // '_c_6a436c1244764c9d4a6ce2fc': 'var2',              // TEXT
  // '_c_6a436c3644764c9d4a6ce3f5': 2,                   // NUMBER
  // '_c_6a436c9e44764c9d4a6ce717': 'option-id-uuid',     // PICKLIST
  // '_c_6a436cbb44764c9d4a6ce7e5': ['option-id'],        // PICKLIST_MULTISELECT
  // '_c_6a4386dc44208eb8b08a9056': 1781029800000,        // DATETIME epoch ms
};
