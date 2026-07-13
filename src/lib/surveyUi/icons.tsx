'use client';

import React from 'react';
import {
  FaFaceAngry,
  FaFaceSadTear,
  FaFaceFrown,
  FaFaceFrownOpen,
  FaFaceMeh,
  FaFaceSmile,
  FaFaceSmileBeam,
  FaFaceGrin,
  FaFaceGrinWide,
  FaFaceGrinStars,
} from 'react-icons/fa6';
import { FaStar, FaRegStar } from 'react-icons/fa';

const EMOJI_COLORS = [
  '#dc2626',
  '#e04832',
  '#ea580c',
  '#f59e0b',
  '#eab308',
  '#a3a323',
  '#84cc16',
  '#65a30d',
  '#22c55e',
  '#16a34a',
  '#059669',
] as const;

const FACE_ICONS = [
  FaFaceAngry,
  FaFaceSadTear,
  FaFaceFrown,
  FaFaceFrownOpen,
  FaFaceMeh,
  FaFaceMeh,
  FaFaceSmile,
  FaFaceSmileBeam,
  FaFaceGrin,
  FaFaceGrinWide,
  FaFaceGrinStars,
] as const;

export const CsatEmojiSet: Record<number, React.ReactNode> = {};
for (let i = 0; i < 11; i++) {
  const Icon = FACE_ICONS[i];
  const color = EMOJI_COLORS[i];
  CsatEmojiSet[i + 1] = React.createElement(Icon as React.ElementType, {
    className: 'transition-transform',
    style: { color, fontSize: 'var(--cfm-csat-emoji-size, 28px)' },
  });
}

const EMOJI_SCALES: Record<number, number[]> = {
  3: [3, 6, 8],
  4: [3, 4, 7, 9],
  5: [3, 4, 6, 7, 9],
  6: [3, 4, 6, 7, 9, 11],
};

export function getEmojiForIndex(index: number, total: number): React.ReactNode {
  if (total <= 1) return CsatEmojiSet[6];

  if (EMOJI_SCALES[total]) {
    const key = EMOJI_SCALES[total][index];
    if (key) return CsatEmojiSet[key];
  }

  const percent = index / (total - 1);
  const key = Math.min(11, Math.max(1, Math.round(percent * 10) + 1));
  return CsatEmojiSet[key];
}

export const CsatEmojiMapping: Record<number, React.ReactNode> = {
  1: CsatEmojiSet[1],
  2: CsatEmojiSet[4],
  3: CsatEmojiSet[6],
  4: CsatEmojiSet[8],
  5: CsatEmojiSet[11],
};

export function getCsatStarIcons(scope: 'csat' | 'rating' = 'csat'): {
  filled: React.ReactNode;
  empty: React.ReactNode;
} {
  const filledColor =
    scope === 'rating'
      ? 'var(--cfm-star-color, var(--cfm-csat-accent, var(--cfm-primary, #e20074)))'
      : 'var(--cfm-csat-accent, var(--cfm-primary, #e20074))';
  const emptyColor = 'var(--cfm-card-border-color, #d1d5db)';
  const size = 'var(--cfm-csat-emoji-size, 28px)';
  return {
    filled: React.createElement(FaStar as React.ElementType, {
      style: { color: filledColor, fontSize: size },
    }),
    empty: React.createElement(FaRegStar as React.ElementType, {
      style: { color: emptyColor, fontSize: size },
    }),
  };
}

/** @deprecated Use getCsatStarIcons() for wizard token support */
export const CsatStarIcons = getCsatStarIcons('csat');
