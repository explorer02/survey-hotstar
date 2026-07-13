'use client';

import type {
  SurveyQuestion,
  AnswerValue,
  RankOrderAnswers,
  HeatmapAnswer,
  HeatmapQuestion,
  UseSurveySDKReturn,
} from '@explorer02/cfm-survey-sdk';
import { QUESTION_TYPE, ACTIONS, buildMcqOptionLevelKey } from '@explorer02/cfm-survey-sdk';
import { showQuestionNumbersInChrome, resolveTextFieldPlaceholder } from '@/lib/uiConfig';
import { hintLabelStyle } from '@/lib/surveyUi/labelStyles';
import SpaceNpsScale from './SpaceNpsScale';
import { CsatMatrixScale } from './CsatMatrixScale';
import { SliderMatrixScale } from './SliderMatrixScale';
import { LikertMatrixScale } from './LikertMatrixScale';
import { FileUploadScale } from './FileUploadScale';
import { HeatmapScale } from './HeatmapScale';
import { RankOrderScale } from './RankOrderScale';
import McqOtherInput from './McqOtherInput';

type QuestionProps = {
  question: SurveyQuestion;
  selectedValue?: AnswerValue;
  /** Full answers map — needed to read MCQ option-level "Other" text by key. */
  allAnswers: Record<string, AnswerValue>;
  validationError?: string;
  onSelect: (answerValue: AnswerValue) => void;
  onAction: UseSurveySDKReturn['onAction'];
};

/** Pick a browse-genre glyph from an option's text, Hotstar category style. */
function genreIcon(label: string): string {
  const s = label.replace(/<[^>]+>/g, '').toLowerCase();
  if (/cricket|sport|football|kabaddi|match|tennis|hockey/.test(s)) return '🏏';
  if (/movie|film|cinema/.test(s)) return '🎬';
  if (/serial|tv|show|series|drama|soap/.test(s)) return '📺';
  if (/original|special|exclusive|premiere/.test(s)) return '⭐';
  if (/news|headline|current/.test(s)) return '📰';
  if (/music|song|concert|award/.test(s)) return '🎵';
  if (/kid|child|cartoon|anime/.test(s)) return '🧸';
  if (/document|nature|wildlife|reality/.test(s)) return '🎞️';
  return '▶';
}

/** Hotstar browse-tile choice — poster-style icon thumbnail + label + check. */
function GenreTile({
  name,
  multiple,
  isSelected,
  label,
  onToggle,
}: {
  name: string;
  multiple: boolean;
  isSelected: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <label className={`cfm-mcq-option hs-tile${isSelected ? ' hs-tile--selected' : ''}`}>
      <input
        type={multiple ? 'checkbox' : 'radio'}
        name={name}
        checked={isSelected}
        onChange={onToggle}
        className="sr-only"
      />
      <span className="hs-tile-poster" aria-hidden="true">
        <span className="hs-tile-icon">{genreIcon(label)}</span>
        <span className="hs-tile-check">
          <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
      <span className="hs-tile-label" dangerouslySetInnerHTML={{ __html: label }} />
    </label>
  );
}

export default function Question({
  question,
  selectedValue,
  allAnswers,
  validationError,
  onSelect,
  onAction,
}: QuestionProps) {
  const showNumbers = showQuestionNumbersInChrome();

  return (
    <section id={question.id} className="cfm-question-card space-question-card">
      <h2 className="space-question-title">
        <span
          data-cfm-question-number
          className="space-question-number"
          style={{
            display: question.questionNumber != null && showNumbers ? undefined : 'none',
          }}
        >
          {question.questionNumber != null
            ? String(question.questionNumber).padStart(2, '0')
            : ''}
        </span>
        <span dangerouslySetInnerHTML={{ __html: question.questionText }} />
        <span
          data-cfm-required
          className="space-question-required"
          title="Required"
          style={{ display: question.required ? undefined : 'none' }}
        >
          ✦
        </span>
      </h2>
      {question.questionDescription && (
        <div
          className="space-question-description"
          dangerouslySetInnerHTML={{ __html: question.questionDescription }}
        />
      )}

      {question.type === QUESTION_TYPE.NPS_SCALE && (
        <div className="space-y-3">
          {(question.minLabel || question.midLabel || question.maxLabel) && (
            <div className="relative h-6 w-full text-xs font-semibold">
              <span
                data-cfm-hint-min
                className="absolute left-0 top-0 max-w-[30%] text-left leading-tight"
                style={hintLabelStyle()}
                dangerouslySetInnerHTML={{ __html: question.minLabel ?? '' }}
              />
              {question.midLabel && (
                <span
                  className="absolute top-0 max-w-[40%] -translate-x-1/2 text-center leading-tight"
                  style={{
                    ...hintLabelStyle(),
                    left: `${
                      question.midLabelIndex !== undefined && question.options.length > 1
                        ? (question.midLabelIndex / (question.options.length - 1)) * 100
                        : 50
                    }%`,
                  }}
                  dangerouslySetInnerHTML={{ __html: question.midLabel }}
                />
              )}
              <span
                data-cfm-hint-max
                className="absolute right-0 top-0 max-w-[30%] text-right leading-tight"
                style={hintLabelStyle()}
                dangerouslySetInnerHTML={{ __html: question.maxLabel ?? '' }}
              />
            </div>
          )}
          <SpaceNpsScale
            questionId={question.id}
            options={question.options}
            selectedValue={selectedValue}
            onSelect={onSelect}
          />
        </div>
      )}

      {question.type === QUESTION_TYPE.MCQ && (() => {
        const isMultiple = question.selectionMode === 'multiple';
        const effectiveValue =
          selectedValue ??
          (isMultiple ? question.defaultOptionIds : question.defaultOptionIds?.[0]);

        // Normalize to a selected-id list so single and multiple share one map.
        const selectedIds: string[] = Array.isArray(effectiveValue)
          ? effectiveValue.filter((id): id is string => typeof id === 'string')
          : typeof effectiveValue === 'string'
            ? [effectiveValue]
            : [];

        const handleMultiToggle = (optionId: string) => {
          const next = selectedIds.includes(optionId)
            ? selectedIds.filter(id => id !== optionId)
            : question.maxSelections && selectedIds.length >= question.maxSelections
              ? selectedIds
              : [...selectedIds, optionId];
          onSelect(next);
        };

        // Option-level "Other" text lives under a separate key, not question.id.
        const otherTextFor = (optionId: string) => {
          const stored = allAnswers[buildMcqOptionLevelKey(question.id, optionId)];
          return typeof stored === 'string' ? stored : '';
        };

        return (
          <>
            <div className="hs-tile-grid">
              {question.options.map(option => (
                <GenreTile
                  key={option.id}
                  name={question.id}
                  multiple={isMultiple}
                  isSelected={selectedIds.includes(option.id)}
                  label={option.optionLabel}
                  onToggle={() =>
                    isMultiple ? handleMultiToggle(option.id) : onSelect(option.id)
                  }
                />
              ))}
            </div>
            {/* "Other" typed inputs live below the grid so a full-width field
                never distorts the tile layout — shown only while selected. */}
            {question.options.map(option =>
              selectedIds.includes(option.id) && option.otherOption ? (
                <McqOtherInput
                  key={`other-${option.id}`}
                  questionId={question.id}
                  optionId={option.id}
                  config={option.otherOption}
                  value={otherTextFor(option.id)}
                  onAction={onAction}
                />
              ) : null,
            )}
          </>
        );
      })()}

      {question.type === QUESTION_TYPE.RANK_ORDER && (
        <RankOrderScale
          question={question}
          selectedValue={
            typeof selectedValue === 'object' && selectedValue !== null && !Array.isArray(selectedValue)
              ? (selectedValue as RankOrderAnswers)
              : undefined
          }
          onRankSet={(optionId, rank) =>
            onAction({
              type: ACTIONS.RANK_ORDER_SET_RANK,
              payload: { questionId: question.id, optionId, rank },
            })
          }
          onRankReorder={orderedOptionIds =>
            onAction({
              type: ACTIONS.RANK_ORDER_REORDER,
              payload: { questionId: question.id, orderedOptionIds },
            })
          }
        />
      )}

      {question.type === QUESTION_TYPE.TEXTFIELD && (() => {
        const maxChars = question.maxCharacterCount ?? 1000;
        const used = typeof selectedValue === 'string' ? selectedValue.length : 0;
        const remaining = Math.max(0, maxChars - used);
        const low = remaining < maxChars * 0.15;
        return (
          <div className="space-textfield-wrap">
            <textarea
              data-cfm-textfield
              rows={question.inputVariant === 'long' ? 5 : 2}
              value={(selectedValue as string) ?? ''}
              onChange={e => onSelect(e.target.value)}
              placeholder={resolveTextFieldPlaceholder(question.placeholder)}
              className="space-textfield w-full outline-none"
            />
            <span className={`space-textfield-counter${low ? ' space-textfield-counter--low' : ''}`}>
              {remaining} left
            </span>
          </div>
        );
      })()}

      {question.type === QUESTION_TYPE.CFM_MATRIX && (
        <LikertMatrixScale
          question={question as typeof question & { type: typeof QUESTION_TYPE.CFM_MATRIX }}
          selectedValue={typeof selectedValue === 'object' && selectedValue !== null && !Array.isArray(selectedValue) ? selectedValue : {}}
          onSelect={onSelect}
        />
      )}

      {(question.type === QUESTION_TYPE.CSAT_MATRIX ||
        question.type === QUESTION_TYPE.RATING_MATRIX) && (
        <CsatMatrixScale
          question={question as Extract<SurveyQuestion, { type: typeof QUESTION_TYPE.CSAT_MATRIX | typeof QUESTION_TYPE.RATING_MATRIX }>}
          selectedValue={typeof selectedValue === 'object' && selectedValue !== null && !Array.isArray(selectedValue) ? selectedValue : {}}
          onSelect={onSelect}
        />
      )}

      {question.type === QUESTION_TYPE.SLIDER_MATRIX && (
        <SliderMatrixScale
          question={question as typeof question & { type: typeof QUESTION_TYPE.SLIDER_MATRIX }}
          selectedValue={typeof selectedValue === 'object' && selectedValue !== null && !Array.isArray(selectedValue) ? selectedValue : {}}
          onSelect={onSelect}
        />
      )}

      {question.type === QUESTION_TYPE.FILE_UPLOAD && (
        <FileUploadScale question={question} selectedValue={selectedValue} onSelect={onSelect} />
      )}

      {question.type === QUESTION_TYPE.HEATMAP && (
        <HeatmapScale
          question={question as HeatmapQuestion}
          selectedValue={Array.isArray(selectedValue) ? (selectedValue as HeatmapAnswer) : undefined}
          onSelect={onSelect}
        />
      )}

      {question.type === QUESTION_TYPE.TEXT_AND_MEDIA && question.media?.url && (
        <div
          className={`mt-4 flex w-full ${
            question.media.alignment === 'TOP_CENTER' || question.media.alignment === 'BOTTOM_CENTER'
              ? 'justify-center'
              : question.media.alignment === 'TOP_RIGHT' || question.media.alignment === 'BOTTOM_RIGHT'
                ? 'justify-end'
                : 'justify-start'
          }`}
        >
          <div
            className="flex flex-col gap-2"
            style={{
              width: 'var(--cfm-media-max-width, 100%)',
              maxWidth: 'var(--cfm-media-max-width, 100%)',
            }}
          >
            {question.media.mimeType?.startsWith('video/') || question.media.mimeType === 'VIDEO' ? (
              <video
                controls
                src={question.media.url}
                className="max-w-full shadow-sm"
                style={{ borderRadius: 'var(--cfm-media-radius, 6px)' }}
              />
            ) : (
              <img
                src={question.media.url}
                alt={question.media.title || ''}
                className="max-w-full shadow-sm"
                style={{ borderRadius: 'var(--cfm-media-radius, 6px)' }}
              />
            )}
            {question.media.title && (
              <p
                className="text-center"
                style={{
                  color: 'var(--cfm-media-caption-color, #6b7280)',
                  fontSize: 'var(--cfm-media-caption-size, 14px)',
                }}
              >
                {question.media.title}
              </p>
            )}
          </div>
        </div>
      )}

      {validationError && (
        <div className="cfm-validation-shake space-validation" role="alert">
          <span className="space-validation-icon" aria-hidden="true">
            ⚠
          </span>
          {/* SDK-provided validation errors (required / min-max / Other) are HTML strings. */}
          <p
            className="space-validation-text"
            dangerouslySetInnerHTML={{ __html: validationError }}
          />
        </div>
      )}
    </section>
  );
}
