/**
 * Selection styling helpers — inline styles so wizard tokens apply without Tailwind scanning.
 * Source: packages/sdk/templates/docs/survey-ui/bundle/lib/surveyUi/selectionStyles.ts
 */
import type { CSSProperties } from 'react';

/** Solid selected cell fill (numbered badges, matrix cells). */
export const cellSelectedVar = 'var(--cfm-matrix-selected, var(--cfm-accent, var(--cfm-primary, #e20074)))';
/** Light annulus fill between outer ring and inner dot — not the accent color. */
export const annulusFillVar =
  'var(--cfm-nps-selected-fill, var(--cfm-selected-bg, var(--cfm-secondary, #fbe8f3)))';
export const focusRingVar = 'var(--cfm-input-focus-ring, var(--cfm-primary, #e20074))';
export const mcqSelectedAccentVar = focusRingVar;
export const mcqSelectedBgVar = 'var(--cfm-mcq-selected-bg, var(--cfm-secondary, #fdf2f8))';
export const matrixCarouselDotVar = 'var(--cfm-matrix-carousel-dot, #2563eb)';

function readMcqOptionStyle(): string {
  if (typeof document === 'undefined') return 'outlined';
  const root = document.documentElement;
  return (
    root.getAttribute('data-cfm-mcq-style') ||
    getComputedStyle(root).getPropertyValue('--cfm-mcq-option-style').trim() ||
    'outlined'
  );
}

export function mcqOptionCardStyle(isSelected: boolean): CSSProperties {
  const optionStyle = readMcqOptionStyle();
  const base: CSSProperties = {
    borderRadius: 'var(--cfm-mcq-border-radius, 8px)',
    background: isSelected ? mcqSelectedBgVar : 'var(--cfm-card-bg, #fff)',
    padding: 'var(--cfm-mcq-card-padding, 16px 20px)',
    marginBottom: 'var(--cfm-mcq-option-gap, 8px)',
  };

  if (optionStyle === 'filled') {
    return {
      ...base,
      background: isSelected ? mcqSelectedBgVar : 'var(--cfm-mcq-filled-bg, var(--cfm-secondary, #f9fafb))',
    };
  }

  if (optionStyle === 'minimal') {
    return {
      ...base,
      boxShadow: 'none',
      background: isSelected ? mcqSelectedBgVar : 'transparent',
    };
  }

  return base;
}

export function mcqCheckboxControlStyle(isSelected: boolean): CSSProperties {
  return {
    display: 'flex',
    height: '20px',
    width: '20px',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '4px',
    border: `1px solid ${isSelected ? focusRingVar : '#9ca3af'}`,
    backgroundColor: isSelected ? cellSelectedVar : '#fff',
    transition: 'all 0.15s',
  };
}

export function mcqRadioOuterStyle(isSelected: boolean): CSSProperties {
  return {
    display: 'flex',
    height: '20px',
    width: '20px',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    border: isSelected ? `2px solid ${focusRingVar}` : '1px solid #9ca3af',
    backgroundColor: isSelected ? annulusFillVar : '#fff',
    transition: 'all 0.15s',
  };
}

export function mcqRadioInnerStyle(): CSSProperties {
  return {
    height: '10px',
    width: '10px',
    borderRadius: '50%',
    backgroundColor: focusRingVar,
  };
}

const unselectedRing = '#d1d5db';
const unselectedDot = '#d1d5db';

export function scaleRadioRingStyle(
  isSelected: boolean,
  opts: { pill?: boolean; size?: string } = {},
): CSSProperties {
  const { pill = false, size = 'var(--cfm-nps-cell-size, 32px)' } = opts;
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: size,
    height: size,
    borderRadius: pill ? '9999px' : '50%',
    border: `2px solid ${isSelected ? focusRingVar : unselectedRing}`,
    backgroundColor: isSelected ? annulusFillVar : '#fff',
    transition: 'all 0.15s',
    boxSizing: 'border-box',
  };
}

export function scaleRadioDotStyle(
  isSelected: boolean,
  opts: { pill?: boolean } = {},
): CSSProperties {
  const { pill = false } = opts;
  return {
    borderRadius: '50%',
    width: pill ? '40%' : '33%',
    height: pill ? '40%' : '33%',
    backgroundColor: isSelected ? focusRingVar : unselectedDot,
  };
}

export function matrixRadioRingStyle(isSelected: boolean, size = '18px'): CSSProperties {
  return {
    display: 'flex',
    width: size,
    height: size,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    margin: '0 auto',
    border: `2px solid ${isSelected ? focusRingVar : unselectedRing}`,
    backgroundColor: isSelected ? annulusFillVar : '#fff',
    transition: 'all 0.15s',
    boxSizing: 'border-box',
  };
}

export function matrixRadioDotStyle(isSelected: boolean, size = '8px'): CSSProperties {
  return {
    width: size,
    height: size,
    borderRadius: '50%',
    backgroundColor: isSelected ? focusRingVar : 'transparent',
  };
}

export function scaleCellSelectedStyle(isSelected: boolean): CSSProperties {
  return isSelected
    ? {
        border: `2px solid ${focusRingVar}`,
        backgroundColor: cellSelectedVar,
        color: '#fff',
      }
    : {};
}

export function npsNumberBadgeStyle(backgroundColor: string, isSelected: boolean): CSSProperties {
  const base: CSSProperties = {
    color: '#ffffff',
    boxSizing: 'border-box',
  };
  if (isSelected) {
    return {
      ...base,
      border: `2px solid ${focusRingVar}`,
      backgroundColor: cellSelectedVar,
    };
  }
  return {
    ...base,
    backgroundColor,
    border: 'none',
  };
}

export function matrixNumberedCellStyle(
  index: number,
  isSelected: boolean,
  scope: 'csat' | 'rating' = 'csat',
): CSSProperties {
  const numberTextColor = `var(--cfm-${scope}-matrix-number-text-color, var(--cfm-matrix-number-text-color, #ffffff))`;
  const base: CSSProperties = {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'all 0.15s',
  };

  if (isSelected) {
    return {
      ...base,
      border: `2px solid ${focusRingVar}`,
      backgroundColor: cellSelectedVar,
      color: numberTextColor,
    };
  }

  return {
    ...base,
    border: '1px solid #d1d5db',
    backgroundColor: `var(--cfm-${scope}-number-color-${index}, #9ca3af)`,
    color: numberTextColor,
    ...unselectedOpacityStyle(scope),
  };
}

export function unselectedOpacityStyle(scope: 'csat' | 'rating' = 'csat'): CSSProperties {
  if (scope === 'rating') {
    return { opacity: 'var(--cfm-star-unselected-opacity, var(--cfm-csat-unselected-opacity, 0.5))' };
  }
  return { opacity: 'var(--cfm-csat-unselected-opacity, 0.5)' };
}

export function matrixStatementRowsContainerStyle(): CSSProperties {
  return {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--cfm-matrix-statement-row-gap, 0px)',
  };
}

export function matrixRowBackgroundStyle(rowIdx: number): CSSProperties {
  let zebraOn = false;
  if (typeof document !== 'undefined') {
    zebraOn =
      getComputedStyle(document.documentElement).getPropertyValue('--cfm-matrix-zebra-enabled').trim() ===
      '1';
  }
  const useZebra = zebraOn && rowIdx % 2 === 0;
  return {
    backgroundColor: useZebra ? 'var(--cfm-zebra-row, rgba(255, 255, 255, 0.05))' : 'transparent',
    borderBottom: '1px solid var(--cfm-card-border-color, #22315c)',
  };
}

export function emojiSizeStyle(): CSSProperties {
  return {
    fontSize: 'var(--cfm-csat-emoji-size, 28px)',
    lineHeight: 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  };
}
