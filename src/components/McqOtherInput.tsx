'use client';

import { useId, type ChangeEvent } from 'react';
import { ACTIONS } from '@explorer02/cfm-survey-sdk';
import type { McqOtherOptionConfig, UseSurveySDKReturn } from '@explorer02/cfm-survey-sdk';

type McqOtherInputProps = {
  questionId: string;
  optionId: string;
  config: McqOtherOptionConfig;
  /** Current option-level text — allAnswers[buildMcqOptionLevelKey(questionId, optionId)]. */
  value: string;
  onAction: UseSurveySDKReturn['onAction'];
};

/**
 * Typed free-text input revealed when an MCQ "Other" option is selected.
 *
 * Selecting the option is a normal MCQ answer (CHANGE with option.id); the text
 * typed here is a *separate* option-level answer stored under
 * `buildMcqOptionLevelKey(questionId, optionId)` via MCQ_OTHER_TEXT_CHANGE. The
 * SDK clears the text automatically when the option is deselected, so we never
 * clear it here.
 *
 * contentType branches: TEXT / NUMERIC / EMAIL are plain inputs (storage is a
 * plain string). PHONE_NUMBER / POSTAL_CODE / DATE would use dedicated pickers
 * (react-international-phone / react-datepicker) per 01-components/21-mcq-other
 * -input.md — the live survey uses only TEXT, so those deps are intentionally
 * not installed and those types degrade to a plain text field.
 *
 * Validation errors surface through the question-shell banner in Question.tsx
 * (state.validationErrors[questionId], shown only after NEXT) — never from
 * config.errorMessage, which is SDK-internal validation metadata.
 */
export default function McqOtherInput({
  questionId,
  optionId,
  config,
  value,
  onAction,
}: McqOtherInputProps) {
  const inputId = useId();
  // Plain string only — placeholder is an attribute, never HTML.
  const placeholder = config.placeholder || config.helpText || '';

  const emit = (event: ChangeEvent<HTMLInputElement>) =>
    onAction({
      type: ACTIONS.MCQ_OTHER_TEXT_CHANGE,
      payload: { questionId, optionId, text: event.target.value },
    });

  const commonProps = {
    id: inputId,
    className: 'space-mcq-other-input',
    value,
    placeholder,
    onChange: emit,
  };

  let control;
  switch (config.contentType) {
    case 'NUMERIC':
      control = <input type="text" inputMode="decimal" {...commonProps} />;
      break;
    case 'EMAIL':
      control = <input type="email" inputMode="email" autoComplete="off" {...commonProps} />;
      break;
    case 'TEXT':
      control = <input type="text" maxLength={config.maxCharacters} {...commonProps} />;
      break;
    // PHONE_NUMBER / POSTAL_CODE / DATE: pickers not installed (survey is TEXT
    // only) — fall back to a plain field so the option still records a value.
    default:
      control = <input type="text" {...commonProps} />;
      break;
  }

  return (
    <div className="space-mcq-other">
      {config.label && (
        <label
          htmlFor={inputId}
          className="space-mcq-other-label"
          dangerouslySetInnerHTML={{ __html: config.label }}
        />
      )}
      {control}
    </div>
  );
}
