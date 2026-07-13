import type { AnswerValue, NpsScalePoint, ScaleColumn } from '@explorer02/cfm-survey-sdk';
import { getAccentColor } from './getAccentColor';

export type NumberLabelScope = 'nps' | 'csat' | 'rating' | 'slider';

function stripHtml(label: string): string {
  return label.replace(/<[^>]*>/g, '').trim();
}

function readCssVar(name: string): string {
  if (typeof document === 'undefined') return '';
  const root = document.documentElement;
  return (
    root.style.getPropertyValue(name).trim() ||
    getComputedStyle(root).getPropertyValue(name).trim()
  );
}

export function resolveNumberLabelColor(
  index: number,
  fallback = '',
  scope?: NumberLabelScope,
): string {
  if (typeof document === 'undefined') return fallback || getAccentColor(index);

  const scopedPrefix = scope ? `--cfm-${scope}-` : null;
  const mode = scopedPrefix
    ? readCssVar(`${scopedPrefix}number-label-mode`) || 'traffic'
    : readCssVar('--cfm-number-label-mode') || 'traffic';

  if (mode === 'monochrome') {
    if (scopedPrefix) {
      return readCssVar(`${scopedPrefix}number-mono-color`) || fallback || '#9CA3AF';
    }
    return readCssVar('--cfm-number-mono-color') || fallback || '#9CA3AF';
  }
  if (mode === 'individual') {
    if (scopedPrefix) {
      return readCssVar(`${scopedPrefix}number-color-${index}`) || fallback || '#9CA3AF';
    }
    return readCssVar(`--cfm-number-color-${index}`) || fallback || '#9CA3AF';
  }
  return fallback || getAccentColor(index);
}

export function nonNaScaleColumns(columns: ScaleColumn[]): ScaleColumn[] {
  return columns.filter(col => col.id !== 'na');
}

export function starValueFromOption(option: NpsScalePoint, index: number): number {
  const label = stripHtml(option.optionLabel);
  const numeric = Number(label);
  return Number.isFinite(numeric) && label !== '' ? numeric : index;
}

export function npsValueFromIndex(index: number): number {
  return index;
}

export function npsValueFromOption(option: NpsScalePoint, index: number): number {
  const label = stripHtml(option.optionLabel);
  const numeric = Number(label);
  return Number.isFinite(numeric) && label !== '' ? numeric : index;
}

/** Loose match for NPS/star stored answers (number) vs derived option values. */
export function isScaleAnswerSelected(
  selectedValue: AnswerValue | undefined,
  optionValue: number,
): boolean {
  if (selectedValue === undefined || selectedValue === null) return false;
  if (typeof selectedValue === 'number') return selectedValue === optionValue;
  if (typeof selectedValue === 'string') {
    const parsed = Number(stripHtml(selectedValue));
    return Number.isFinite(parsed) && parsed === optionValue;
  }
  return false;
}

/** Loose match for matrix cell answers — column id, label, or numeric label. */
export function isMatrixCellSelected(
  storedValue: string | number | null | Array<string | number | null> | undefined,
  column: { id: string; label: string },
): boolean {
  if (storedValue === undefined || storedValue === null) return false;

  if (Array.isArray(storedValue)) {
    return storedValue.some(v => isMatrixCellSelected(v, column));
  }

  const submitValue = matrixColumnStoredValue(column);
  if (submitValue === null) return storedValue === null;
  if (storedValue === submitValue) return true;
  if (String(storedValue) === String(submitValue)) return true;

  const labelText = stripHtml(column.label);
  if (labelText && String(storedValue) === labelText) return true;

  const numericLabel = Number(labelText);
  if (Number.isFinite(numericLabel) && labelText !== '') {
    if (storedValue === numericLabel) return true;
    if (Number(storedValue) === numericLabel) return true;
  }

  return false;
}

/** Matches SDK `matrixColumnStoredValue` — scale-matrix answers store column ids. */
export function matrixColumnStoredValue(column: { id: string; label: string }): string | null {
  return column.id === 'na' ? null : column.id;
}

/** @deprecated Use matrixColumnStoredValue — kept as alias for matrix UI call sites. */
export function columnSubmitValue(column: { id: string; label: string }): string | null {
  return matrixColumnStoredValue(column);
}

export function columnAccentColor(column: { id: string; label: string }): string | undefined {
  const numeric = Number(column.label);
  if (Number.isFinite(numeric) && column.label.trim() !== '') {
    return getAccentColor(numeric);
  }
  return undefined;
}

export function tickColorFromIndex(
  index: number,
  total: number,
  scope: NumberLabelScope = 'slider',
): string {
  const resolved = resolveNumberLabelColor(index, '', scope);
  if (resolved) return resolved;
  if (total <= 1) return '#e20074';
  const hue = Math.round((index / (total - 1)) * 120);
  return `hsl(${hue}, 90%, 40%)`;
}

export { getAccentColor } from './getAccentColor';
