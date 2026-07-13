import type { MouseEvent } from 'react';
import type { HeatmapClickPoint } from '@explorer02/cfm-survey-sdk';

export const SPOT_HIT_RADIUS_PX = 14;

export function roundCoordinate(value: number): number {
  return Math.round(value * 100000) / 100000;
}

export function getNormalizedClickFromImage(
  event: MouseEvent,
  imageElement: HTMLImageElement
): { x: number; y: number } {
  const rect = imageElement.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    return { x: 0, y: 0 };
  }

  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;

  return {
    x: roundCoordinate(Math.min(1, Math.max(0, x))),
    y: roundCoordinate(Math.min(1, Math.max(0, y))),
  };
}

export function findSpotNearClick(
  clickX: number,
  clickY: number,
  spots: HeatmapClickPoint[],
  imageRect: DOMRect
): HeatmapClickPoint | undefined {
  const clickPixelX = clickX * imageRect.width;
  const clickPixelY = clickY * imageRect.height;

  for (const spot of spots) {
    const spotPixelX = spot.x * imageRect.width;
    const spotPixelY = spot.y * imageRect.height;
    const distance = Math.hypot(spotPixelX - clickPixelX, spotPixelY - clickPixelY);

    if (distance <= SPOT_HIT_RADIUS_PX) {
      return spot;
    }
  }

  return undefined;
}

export function createNewSpot(x: number, y: number): HeatmapClickPoint {
  return { id: crypto.randomUUID(), x, y };
}
