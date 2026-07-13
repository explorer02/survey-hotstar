'use client';

import React, { useState } from 'react';
import type { HeatmapAnswer, HeatmapQuestion } from '@explorer02/cfm-survey-sdk';
import {
  createNewSpot,
  findSpotNearClick,
  getNormalizedClickFromImage,
} from '../lib/surveyUi/heatmapCoords';

function postPreviewHeatmapPin(x: number, y: number): void {
  if (typeof window === 'undefined' || window.parent === window) return;
  try {
    window.parent.postMessage({ type: 'CFM_HEATMAP_PIN', pin: { x, y } }, '*');
  } catch {
    /* ignore */
  }
}

type HeatmapScaleProps = {
  question: HeatmapQuestion;
  selectedValue?: HeatmapAnswer;
  onSelect: (answer: HeatmapAnswer) => void;
};

function HeatmapSpot({ spot }: { spot: { id: string; x: number; y: number } }) {
  return (
    <div
      className="cfm-pin absolute rounded-full transition-transform duration-150 ease-out"
      style={{
        left: `${spot.x * 100}%`,
        top: `${spot.y * 100}%`,
        width: 'var(--cfm-heatmap-pin-size, 16px)',
        height: 'var(--cfm-heatmap-pin-size, 16px)',
        transform: 'translate(-50%, -50%)',
        backgroundColor: 'var(--cfm-heatmap-pin, #F97316)',
        border: '2px solid var(--cfm-heatmap-pin-border, #FFFFFF)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
      }}
    />
  );
}

export function HeatmapScale({ question, selectedValue = [], onSelect }: HeatmapScaleProps) {
  const [isImageReady, setIsImageReady] = useState(false);
  const spots = selectedValue ?? [];
  const spotLabel = question.maxClicksAllowed === 1 ? 'spot' : 'spots';

  function handleImageClick(event: React.MouseEvent<HTMLImageElement>) {
    if (!isImageReady) {
      return;
    }

    const imageElement = event.currentTarget;
    const rect = imageElement.getBoundingClientRect();
    const { x, y } = getNormalizedClickFromImage(event, imageElement);
    const nearSpot = findSpotNearClick(x, y, spots, rect);

    if (nearSpot) {
      const updated = spots.filter(spot => spot.id !== nearSpot.id);
      onSelect(updated);
      return;
    }

    if (spots.length >= question.maxClicksAllowed) {
      return;
    }

    onSelect([...spots, createNewSpot(x, y)]);
    postPreviewHeatmapPin(x, y);
  }

  function handleImageLoad() {
    setIsImageReady(true);
  }

  function handleImageError() {
    setIsImageReady(false);
  }

  return (
    <div className="mt-4 flex w-full flex-col items-center">
      <div className="relative inline-block max-w-full">
        {!isImageReady && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-md bg-gray-100">
            <span className="text-sm text-gray-500">Loading image...</span>
          </div>
        )}
        <img
          src={question.imageUrl}
          alt=""
          draggable={false}
          onLoad={handleImageLoad}
          onError={handleImageError}
          onClick={handleImageClick}
          className="block max-w-full h-auto select-none rounded-md"
          style={{ cursor: isImageReady ? 'crosshair' : 'default' }}
        />
        {isImageReady && (
          <div className="pointer-events-none absolute inset-0">
            {spots.map(spot => (
              <HeatmapSpot key={spot.id} spot={spot} />
            ))}
          </div>
        )}
      </div>

      <p className="mt-3 flex items-start gap-2 text-sm text-gray-500">
        <span aria-hidden="true" className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-gray-400 text-[10px] font-semibold text-gray-500">
          i
        </span>
        <span>
          You can select up to {question.maxClicksAllowed} {spotLabel}. To change your selection,
          simply click on the same spot again to remove it.
        </span>
      </p>
    </div>
  );
}
