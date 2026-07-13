/**
 * Custom space-theme NPS scale — one row of glowing selectable cells.
 * Data contract matches RatingScale: options come render-ready from the
 * hook, value resolution reuses scaleValues helpers, answers dispatch via
 * onSelect(value) → CHANGE. Presentation is fully custom (Tier 2).
 */
import type { AnswerValue, NpsScalePoint } from '@explorer02/cfm-survey-sdk';
import { npsValueFromOption, isScaleAnswerSelected } from '@/lib/surveyUi/scaleValues';

type SpaceNpsScaleProps = {
  questionId: string;
  options: NpsScalePoint[];
  selectedValue?: AnswerValue;
  onSelect: (value: AnswerValue) => void;
};

export default function SpaceNpsScale({
  questionId,
  options,
  selectedValue,
  onSelect,
}: SpaceNpsScaleProps) {
  const resolved = options.map((option, index) => {
    const value = npsValueFromOption(option, index);
    return {
      id: option.id,
      value,
      numericValue: typeof value === 'number' ? value : index,
      label: option.optionLabel,
    };
  });

  const max = Math.max(...resolved.map(o => o.numericValue), 1);

  return (
    <div role="radiogroup" aria-label="NPS scale" data-cfm-nps-area className="space-nps">
      {resolved.map(option => {
        const isSelected = isScaleAnswerSelected(selectedValue, option.numericValue);
        // Standard NPS buckets, scaled to the number of points
        const ratio = option.numericValue / max;
        const segment = ratio <= 0.6 ? 'detractor' : ratio <= 0.8 ? 'passive' : 'promoter';
        return (
          <button
            key={`${questionId}-${option.numericValue}`}
            type="button"
            role="radio"
            aria-checked={isSelected}
            title={option.label}
            className={`space-nps-cell space-nps-cell--${segment}${isSelected ? ' space-nps-cell--selected' : ''}`}
            onClick={() => onSelect(option.value)}
          >
            {option.numericValue}
          </button>
        );
      })}
    </div>
  );
}
