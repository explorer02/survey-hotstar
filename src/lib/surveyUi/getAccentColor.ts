/** NPS traffic-light color palette for the 11-point (0–10) rating scale. */
export const SCALE_COLORS: readonly string[] = [
  '#e2001a',
  '#e4251b',
  '#ec610a',
  '#f18b00',
  '#f7b200',
  '#fcd900',
  '#d2dc00',
  '#9fca00',
  '#6bb300',
  '#339a00',
  '#008000',
] as const;

export function getAccentColor(value: number): string {
  return SCALE_COLORS[value] ?? '#e20074';
}

/** Traffic-light badge color for DOM bridge (must match React render palette). */
export function getTrafficBadgeColor(index: number): string {
  return SCALE_COLORS[index] ?? '#9ca3af';
}
