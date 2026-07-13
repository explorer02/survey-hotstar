/**
 * Label item styling for matrix / slider tick labels (wizard Question Types step).
 * Copy to `src/lib/surveyUi/labelStyles.ts`.
 */
import type { CSSProperties } from 'react';

type LabelPillScope = 'matrix' | 'csat' | 'rating' | 'hint' | 'sliderTick';

const PILL_SCOPE_VARS: Record<LabelPillScope, { color: string; bg: string }> = {
  matrix: {
    color: '--cfm-matrix-column-label-color',
    bg: '--cfm-matrix-column-label-bg',
  },
  csat: {
    color: '--cfm-csat-column-label-color',
    bg: '--cfm-csat-column-label-bg',
  },
  rating: {
    color: '--cfm-rating-column-label-color',
    bg: '--cfm-rating-column-label-bg',
  },
  hint: {
    color: '--cfm-hint-label-color',
    bg: '--cfm-hint-label-bg',
  },
  sliderTick: {
    color: '--cfm-slider-tick-label-color',
    bg: '--cfm-slider-tick-label-bg',
  },
};

export function columnLabelPillStyle(scope: LabelPillScope): CSSProperties {
  const vars = PILL_SCOPE_VARS[scope];
  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px 10px',
    borderRadius: 'var(--cfm-border-radius, 6px)',
    textAlign: 'center',
    lineHeight: 1.2,
    whiteSpace: 'nowrap',
    color: `var(${vars.color}, #4b5563)`,
    backgroundColor: `var(${vars.bg}, transparent)`,
  };
}

export function hintLabelStyle(): CSSProperties {
  return columnLabelPillStyle('hint');
}

export function matrixColumnLabelStyle(): CSSProperties {
  return columnLabelPillStyle('matrix');
}

export function csatColumnLabelStyle(): CSSProperties {
  return columnLabelPillStyle('csat');
}

export function ratingColumnLabelStyle(): CSSProperties {
  return columnLabelPillStyle('rating');
}

export function sliderTickLabelStyle(): CSSProperties {
  return columnLabelPillStyle('sliderTick');
}

function matrixColumnLabelWrapStyle(scope: 'csat' | 'rating'): CSSProperties {
  return {
    ...columnLabelPillStyle(scope),
    whiteSpace: 'normal',
    wordBreak: 'normal',
    overflowWrap: 'break-word',
    width: '100%',
  };
}

export function csatMatrixColumnLabelStyle(): CSSProperties {
  return matrixColumnLabelWrapStyle('csat');
}

export function ratingMatrixColumnLabelStyle(): CSSProperties {
  return matrixColumnLabelWrapStyle('rating');
}

/** Split multi-word anchor labels into stacked lines for equal-width matrix headers. */
export function stackAnchorLabelLines(label: string): string[] {
  const trimmed = label.trim();
  if (!trimmed) return [''];
  const words = trimmed.split(/\s+/);
  if (words.length <= 1) return [trimmed];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')].filter(Boolean);
}

/** CSAT matrix anchor pills — stacked text, column-aligned, wizard color/bg vars. */
export function csatAnchorLabelPillStyle(): CSSProperties {
  return {
    ...columnLabelPillStyle('csat'),
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    whiteSpace: 'normal',
    width: '100%',
    padding: '3px 6px',
    wordBreak: 'normal',
    overflowWrap: 'break-word',
    lineHeight: 1.15,
  };
}

/** Rating matrix anchor pills — stacked text, column-aligned, wizard color/bg vars. */
export function ratingAnchorLabelPillStyle(): CSSProperties {
  return {
    ...columnLabelPillStyle('rating'),
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    whiteSpace: 'normal',
    width: '100%',
    padding: '3px 6px',
    wordBreak: 'normal',
    overflowWrap: 'break-word',
    lineHeight: 1.15,
  };
}
