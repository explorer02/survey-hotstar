'use client';

import type { AnswerValue, NpsScalePoint } from '@explorer02/cfm-survey-sdk';
import {
  scaleRadioRingStyle,
  scaleRadioDotStyle,
  npsNumberBadgeStyle,
} from '@/lib/surveyUi/selectionStyles';
import {
  getAccentColor,
  isScaleAnswerSelected,
  npsValueFromOption,
  resolveNumberLabelColor,
  starValueFromOption,
} from '@/lib/surveyUi/scaleValues';
import { getEmojiForIndex } from '@/lib/surveyUi/icons';

type RatingScaleProps = {
  questionId: string;
  options: NpsScalePoint[];
  selectedValue?: AnswerValue;
  onSelect: (value: AnswerValue) => void;
  variant?: 'nps' | 'star';
  buttonStyle?: 'standard' | 'numbered' | 'emoji' | 'pill';
  showScaleNumbers?: boolean;
};

export default function RatingScale({
  questionId,
  options,
  selectedValue,
  onSelect,
  variant = 'nps',
  buttonStyle = 'numbered',
  showScaleNumbers = true,
}: RatingScaleProps) {
  const resolvedOptions = options.map((option, index) => {
    const value =
      variant === 'star'
        ? starValueFromOption(option, index)
        : npsValueFromOption(option as NpsScalePoint, index);
    const numericValue = typeof value === 'number' ? value : index;
    const color =
      variant === 'nps'
        ? resolveNumberLabelColor(numericValue, getAccentColor(numericValue), 'nps')
        : 'var(--cfm-star-color, var(--cfm-csat-accent, var(--cfm-primary, #e20074)))';
    return { id: option.id, label: option.optionLabel, value, color, numericValue };
  });

  const columnCount = resolvedOptions.length;
  const gridStyle = {
    display: 'grid' as const,
    gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
    gap: 'var(--cfm-nps-cell-gap, 2px)',
  };
  const showNumberBadges = showScaleNumbers && buttonStyle === 'numbered';
  const usePillCells = buttonStyle === 'pill';

  if (buttonStyle === 'emoji') {
    return (
      <div role="radiogroup" className="w-full overflow-x-auto" data-cfm-nps-area>
        <div className="min-w-0" style={gridStyle}>
          {resolvedOptions.map((option, index) => {
            const isSelected = isScaleAnswerSelected(selectedValue, option.value);
            return (
              <label
                key={`${questionId}-${option.value}`}
                title={option.label}
                className="flex cursor-pointer justify-center"
              >
                <input
                  type="radio"
                  name={questionId}
                  checked={isSelected}
                  onChange={() => onSelect(option.value)}
                  className="sr-only"
                />
                <div
                  style={{
                    ...scaleRadioRingStyle(isSelected, {
                      pill: false,
                      size: 'var(--cfm-csat-emoji-size, 40px)',
                    }),
                    fontSize: 'var(--cfm-csat-emoji-size, 24px)',
                  }}
                >
                  {getEmojiForIndex(index, columnCount)}
                </div>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div role="radiogroup" className="w-full overflow-x-auto" data-cfm-nps-area>
      {showNumberBadges && (
        <div className="mb-3 min-w-0" style={gridStyle}>
          {resolvedOptions.map(option => {
            const isSelected = isScaleAnswerSelected(selectedValue, option.value);
            return (
              <div key={`${questionId}-badge-${option.value}`} className="flex justify-center">
                <div
                  className={`flex items-center justify-center rounded-[3px] text-[10px] font-bold shadow-sm sm:text-xs${isSelected ? ' cfm-cell-selected' : ''}`}
                  style={{
                    width: 'var(--cfm-nps-cell-size, 24px)',
                    height: 'var(--cfm-nps-cell-size, 24px)',
                    ...npsNumberBadgeStyle(option.color, isSelected),
                  }}
                  data-cfm-number-badge={option.numericValue}
                  data-cfm-nps-badge
                  title={option.label}
                >
                  {option.numericValue}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div
        className="relative w-full rounded-md px-1 py-2"
        style={{ background: 'var(--cfm-nps-track-bar, #f2f2f2)' }}
      >
        <div className="min-w-0" style={gridStyle}>
          {resolvedOptions.map(option => {
            const isSelected = isScaleAnswerSelected(selectedValue, option.value);
            return (
              <label
                key={`${questionId}-${option.value}`}
                title={option.label}
                className="flex cursor-pointer justify-center"
              >
                <input
                  type="radio"
                  name={questionId}
                  checked={isSelected}
                  onChange={() => onSelect(option.value)}
                  className="sr-only"
                />
                <div
                  className="flex items-center justify-center rounded-full border-2 transition-all"
                  style={scaleRadioRingStyle(isSelected, {
                    size: 'var(--cfm-nps-cell-size, 40px)',
                    pill: usePillCells,
                  })}
                >
                  <div style={scaleRadioDotStyle(isSelected, { pill: usePillCells })} />
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
