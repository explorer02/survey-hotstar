'use client';

import React, { useMemo } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type {
  RankOrderAnswers,
  RankOrderOption,
  RankOrderOptionDisplay,
  RankOrderQuestion,
} from '@explorer02/cfm-survey-sdk';

type RankOrderScaleProps = {
  question: RankOrderQuestion;
  selectedValue?: RankOrderAnswers;
  onRankSet: (optionId: string, rank?: number) => void;
  onRankReorder: (orderedOptionIds: string[]) => void;
};

function getOptionRank(answers: RankOrderAnswers, optionId: string): number | undefined {
  const rank = answers[optionId];
  return typeof rank === 'number' && Number.isFinite(rank) ? rank : undefined;
}

function getOrderedOptionIdsFromRanks(answers: RankOrderAnswers, optionIds: string[]): string[] {
  return [...optionIds]
    .filter(optionId => getOptionRank(answers, optionId) !== undefined)
    .sort((leftOptionId, rightOptionId) => {
      const leftRank = getOptionRank(answers, leftOptionId) ?? Number.MAX_SAFE_INTEGER;
      const rightRank = getOptionRank(answers, rightOptionId) ?? Number.MAX_SAFE_INTEGER;
      return leftRank - rightRank;
    });
}

type RankOrderOptionRowProps = {
  option: RankOrderOption;
  optionDisplay: RankOrderOptionDisplay;
  rankSelect?: React.ReactNode;
  trailingControls?: React.ReactNode;
  dragHandle?: React.ReactNode;
  rankBadge?: number;
};

function RankOrderOptionContent({
  option,
  optionDisplay,
}: {
  option: RankOrderOption;
  optionDisplay: RankOrderOptionDisplay;
}) {
  const imageUrl = option.imageUrl || option.previewImageUrl;

  if (optionDisplay === 'imageOnly') {
    return (
      <div className="flex flex-1 items-center">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={option.optionLabel || 'Option image'}
            className="h-24 w-24 rounded-md object-cover"
          />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-md bg-gray-100 text-xs text-gray-400">
            No image
          </div>
        )}
      </div>
    );
  }

  if (optionDisplay === 'textOnly') {
    return (
      <span
        className="flex-1 text-[15px] font-medium leading-tight text-gray-900"
        dangerouslySetInnerHTML={{ __html: option.optionLabel }}
      />
    );
  }

  return (
    <div className="flex flex-1 items-center gap-4">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={option.optionLabel || 'Option image'}
          className="h-14 w-14 shrink-0 rounded-md object-cover"
        />
      ) : (
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-gray-100 text-xs text-gray-400">
          No image
        </div>
      )}
      <span
        className="text-[15px] font-medium leading-tight text-gray-900"
        dangerouslySetInnerHTML={{ __html: option.optionLabel }}
      />
    </div>
  );
}

function RankOrderOptionRow({
  option,
  optionDisplay,
  rankSelect,
  trailingControls,
  dragHandle,
  rankBadge,
}: RankOrderOptionRowProps) {
  return (
    <div
      className="cfm-rank-item flex items-center rounded-lg border transition-colors"
      style={{
        borderColor: 'var(--cfm-rank-option-border, #e5e5e5)',
        gap: 'var(--cfm-rank-item-gap, 12px)',
        padding: 'var(--cfm-rank-item-padding, 12px 16px)',
      }}
    >
      {rankSelect}
      {dragHandle}
      {rankBadge !== undefined && (
        <span
          className="cfm-rank-badge flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
          style={{
            backgroundColor: 'var(--cfm-rank-badge-bg, #fdf2f8)',
            color: 'var(--cfm-rank-badge-text, var(--cfm-rank-badge, #e20074))',
          }}
        >
          {rankBadge}
        </span>
      )}
      <RankOrderOptionContent option={option} optionDisplay={optionDisplay} />
      {trailingControls}
    </div>
  );
}

function DropdownRankLayout({ question, selectedValue, onRankSet }: RankOrderScaleProps) {
  const rankAnswers = selectedValue ?? {};
  const rankChoices = question.options.map((_, index) => index + 1);

  const handleRankChange = (optionId: string, rawValue: string) => {
    const nextRank = rawValue === '' ? undefined : Number(rawValue);
    onRankSet(optionId, nextRank);
  };

  return (
    <div className="space-y-3">
      {question.options.map(option => {
        const currentRank = rankAnswers[option.id];

        return (
          <RankOrderOptionRow
            key={option.id}
            option={option}
            optionDisplay={question.optionDisplay}
            rankSelect={
              <select
                aria-label={`Rank for ${option.optionLabel || option.id}`}
                value={currentRank ?? ''}
                onChange={event => handleRankChange(option.id, event.target.value)}
                className="cfm-rank-select h-10 w-16 shrink-0 rounded border bg-white px-2 text-sm outline-none focus:ring-1"
                style={{ borderColor: 'var(--cfm-rank-select-border, #d1d5db)' }}
              >
                <option value="">-</option>
                {rankChoices.map(rank => (
                  <option key={rank} value={rank}>
                    {rank}
                  </option>
                ))}
              </select>
            }
          />
        );
      })}
    </div>
  );
}

type SortableRankItemProps = {
  option: RankOrderOption;
  optionDisplay: RankOrderOptionDisplay;
  rank: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  isFirst: boolean;
  isLast: boolean;
};

function SortableRankItem({
  option,
  optionDisplay,
  rank,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: SortableRankItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: option.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.85 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <RankOrderOptionRow
        option={option}
        optionDisplay={optionDisplay}
        rankBadge={rank}
        dragHandle={
          <button
            type="button"
            aria-label={`Drag to reorder ${option.optionLabel || option.id}`}
            className="flex h-10 w-8 shrink-0 cursor-grab items-center justify-center rounded active:cursor-grabbing"
            style={{ color: 'var(--cfm-rank-handle, #9ca3af)' }}
            {...attributes}
            {...listeners}
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden="true">
              <circle cx="7" cy="6" r="1.5" />
              <circle cx="13" cy="6" r="1.5" />
              <circle cx="7" cy="10" r="1.5" />
              <circle cx="13" cy="10" r="1.5" />
              <circle cx="7" cy="14" r="1.5" />
              <circle cx="13" cy="14" r="1.5" />
            </svg>
          </button>
        }
        trailingControls={
          <div className="flex shrink-0 flex-col gap-1">
            <button
              type="button"
              aria-label={`Move ${option.optionLabel || option.id} up`}
              disabled={isFirst}
              onClick={onMoveUp}
              className="rounded border border-gray-300 px-2 py-1 text-xs text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Up
            </button>
            <button
              type="button"
              aria-label={`Move ${option.optionLabel || option.id} down`}
              disabled={isLast}
              onClick={onMoveDown}
              className="rounded border border-gray-300 px-2 py-1 text-xs text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Down
            </button>
          </div>
        }
      />
    </div>
  );
}

function DragDropRankLayout({ question, selectedValue, onRankReorder }: RankOrderScaleProps) {
  const rankAnswers = selectedValue ?? {};
  const optionIds = question.options.map(option => option.id);

  const orderedOptionIds = useMemo(() => {
    const rankedIds = getOrderedOptionIdsFromRanks(rankAnswers, optionIds);
    const unrankedIds = optionIds.filter(optionId => !rankedIds.includes(optionId));
    return rankedIds.length > 0 ? [...rankedIds, ...unrankedIds] : optionIds;
  }, [rankAnswers, optionIds]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const updateOrder = (nextOrder: string[]) => {
    onRankReorder(nextOrder);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = orderedOptionIds.indexOf(String(active.id));
    const newIndex = orderedOptionIds.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    updateOrder(arrayMove(orderedOptionIds, oldIndex, newIndex));
  };

  const moveOption = (optionId: string, direction: 'up' | 'down') => {
    const currentIndex = orderedOptionIds.indexOf(optionId);
    if (currentIndex === -1) {
      return;
    }

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= orderedOptionIds.length) {
      return;
    }

    updateOrder(arrayMove(orderedOptionIds, currentIndex, targetIndex));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={orderedOptionIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {orderedOptionIds.map((optionId, index) => {
            const option = question.options.find(item => item.id === optionId);
            if (!option) {
              return null;
            }

            return (
              <SortableRankItem
                key={option.id}
                option={option}
                optionDisplay={question.optionDisplay}
                rank={index + 1}
                isFirst={index === 0}
                isLast={index === orderedOptionIds.length - 1}
                onMoveUp={() => moveOption(option.id, 'up')}
                onMoveDown={() => moveOption(option.id, 'down')}
              />
            );
          })}
        </div>
      </SortableContext>
    </DndContext>
  );
}

export function RankOrderScale({ question, selectedValue, onRankSet, onRankReorder }: RankOrderScaleProps) {
  if (question.interactionMode === 'dragAndDrop') {
    return (
      <DragDropRankLayout
        question={question}
        selectedValue={selectedValue}
        onRankSet={onRankSet}
        onRankReorder={onRankReorder}
      />
    );
  }

  return (
    <DropdownRankLayout
      question={question}
      selectedValue={selectedValue}
      onRankSet={onRankSet}
      onRankReorder={onRankReorder}
    />
  );
}
