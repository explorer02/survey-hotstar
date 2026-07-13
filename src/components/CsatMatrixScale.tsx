import React, { useState } from 'react';
import type { CsatQuestion, RatingMatrixQuestion, MatrixRowAnswers, ScaleColumn } from '@explorer02/cfm-survey-sdk';
import { QUESTION_TYPE, shouldShowMatrixStatementLabels } from '@explorer02/cfm-survey-sdk';
import { getEmojiForIndex, getCsatStarIcons } from '@/lib/surveyUi/icons';
import {
  csatAnchorLabelPillStyle,
  csatColumnLabelStyle,
  csatMatrixColumnLabelStyle,
  ratingAnchorLabelPillStyle,
  ratingColumnLabelStyle,
  ratingMatrixColumnLabelStyle,
  stackAnchorLabelLines,
} from '@/lib/surveyUi/labelStyles';
import { columnSubmitValue, isMatrixCellSelected, nonNaScaleColumns } from '@/lib/surveyUi/scaleValues';
import {
  matrixRadioRingStyle,
  matrixRadioDotStyle,
  matrixNumberedCellStyle,
  unselectedOpacityStyle,
  emojiSizeStyle,
  matrixStatementRowsContainerStyle,
  matrixRowBackgroundStyle,
  focusRingVar,
  mcqSelectedAccentVar,
  mcqSelectedBgVar,
  matrixCarouselDotVar,
} from '@/lib/surveyUi/selectionStyles';
import { CustomSliderTrack } from './CustomSliderTrack';
import MatrixDropdown from './MatrixDropdown';

type CsatMatrixQuestion = CsatQuestion | RatingMatrixQuestion;

function matrixNumberLabelScope(question: CsatMatrixQuestion): 'csat' | 'rating' {
  return question.type === QUESTION_TYPE.RATING_MATRIX ? 'rating' : 'csat';
}

function matrixColumnLabelStyleFor(question: CsatMatrixQuestion) {
  return question.type === QUESTION_TYPE.RATING_MATRIX
    ? ratingColumnLabelStyle()
    : csatColumnLabelStyle();
}

function matrixHeaderColumnLabelStyleFor(question: CsatMatrixQuestion) {
  return question.type === QUESTION_TYPE.RATING_MATRIX
    ? ratingMatrixColumnLabelStyle()
    : csatMatrixColumnLabelStyle();
}

function matrixAnchorLabelStyleFor(question: CsatMatrixQuestion) {
  return question.type === QUESTION_TYPE.RATING_MATRIX
    ? ratingAnchorLabelPillStyle()
    : csatAnchorLabelPillStyle();
}

function stripHtmlLabel(label: string): string {
  return label.replace(/<[^>]*>/g, '').trim();
}

function MatrixAnchorLabelCell({
  label,
  anchorLabelStyle,
}: {
  label: string;
  anchorLabelStyle: React.CSSProperties;
}) {
  return (
    <div style={{ fontSize: '13px', fontWeight: 500, textAlign: 'center', ...anchorLabelStyle }}>
      {stackAnchorLabelLines(label).map((line, li) => (
        <span key={li} style={{ display: 'block' }}>{line}</span>
      ))}
    </div>
  );
}

function MatrixColumnLabelCell({
  labelHtml,
  columnLabelStyle,
}: {
  labelHtml: string;
  columnLabelStyle: React.CSSProperties;
}) {
  const plain = stripHtmlLabel(labelHtml);
  return (
    <div style={{ fontSize: '13px', fontWeight: 500, textAlign: 'center', lineHeight: 1.2, ...columnLabelStyle }}>
      {stackAnchorLabelLines(plain).map((line, li) => (
        <span key={li} style={{ display: 'block' }}>{line}</span>
      ))}
    </div>
  );
}

type CsatMatrixScaleProps = {
  question: CsatQuestion | RatingMatrixQuestion;
  selectedValue?: MatrixRowAnswers;
  onSelect: (value: MatrixRowAnswers) => void;
};

// ── SUB-COMPONENT: Vertical Layout (Dropdown, Selectbox, Radio list) ────────
type VerticalListProps = {
  question: CsatMatrixQuestion;
  scaleColumns: ScaleColumn[];
  selectedValue: MatrixRowAnswers;
  onCellSelect: (rowId: string, colValue: any) => void;
  isDropdown: boolean;
  isSelectBox: boolean;
};

function CsatMatrixVerticalList({
  question,
  scaleColumns,
  selectedValue,
  onCellSelect,
  isDropdown,
  isSelectBox
}: VerticalListProps) {
  const { statementRows, hasNotApplicableOption: hasNotApplicable } = question;

  return (
    <div style={matrixStatementRowsContainerStyle()}>
      {statementRows.map(row => (
        <div key={row.id} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 500, color: 'var(--cfm-text, #eaf2ff)', lineHeight: 1.6, margin: 0 }}>
            <span dangerouslySetInnerHTML={{ __html: row.statementText }} />
          </h3>

          {isDropdown ? (
            <MatrixDropdown
              value={selectedValue[row.id]}
              options={scaleColumns}
              onChange={(val) => onCellSelect(row.id, val)}
              placeholder="Select..."
            />
          ) : isSelectBox ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {scaleColumns.map(col => {
                const submitValue = columnSubmitValue(col);
                const isSelected = isMatrixCellSelected(selectedValue[row.id], col);
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => onCellSelect(row.id, submitValue)}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-start',
                      borderRadius: '8px', border: `1px solid ${isSelected ? focusRingVar : 'var(--cfm-card-border-color, #d1d5db)'}`,
                      padding: '14px 18px', cursor: 'pointer', transition: 'all 0.15s',
                      backgroundColor: isSelected ? mcqSelectedBgVar : 'var(--cfm-card-bg, #fff)',
                      color: isSelected ? mcqSelectedAccentVar : 'var(--cfm-text, #cdd8f0)',
                      fontWeight: isSelected ? 600 : 400, fontSize: '15px', textAlign: 'left',
                    }}
                  >
                    <span dangerouslySetInnerHTML={{ __html: col.label }} />
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {scaleColumns.map(col => {
                const submitValue = columnSubmitValue(col);
                const isSelected = isMatrixCellSelected(selectedValue[row.id], col);
                return (
                  <label
                    key={col.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '16px',
                      borderRadius: '8px', border: `1px solid ${isSelected ? focusRingVar : 'var(--cfm-card-border-color, #e5e5e5)'}`,
                      padding: '16px 20px', cursor: 'pointer', transition: 'all 0.15s',
                      backgroundColor: isSelected ? mcqSelectedBgVar : 'var(--cfm-card-bg, #fff)',
                    }}
                  >
                    <input type="radio" name={`${question.id}-${row.id}`}
                      value={submitValue === null ? '' : submitValue} checked={isSelected}
                      onChange={() => onCellSelect(row.id, submitValue)}
                      style={{ position: 'absolute', width: 0, height: 0, opacity: 0 }}
                    />
                    <div style={matrixRadioRingStyle(isSelected, '20px')}>
                      <div style={matrixRadioDotStyle(isSelected, '10px')} />
                    </div>
                    <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--cfm-text, #eaf2ff)' }}
                      dangerouslySetInnerHTML={{ __html: col.label }} />
                  </label>
                );
              })}
            </div>
          )}

          {hasNotApplicable && (
            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', userSelect: 'none' }}>
              <input type="checkbox" checked={selectedValue[row.id] === null}
                onChange={() => onCellSelect(row.id, selectedValue[row.id] === null ? undefined : null)}
                style={{ width: '16px', height: '16px', accentColor: focusRingVar, cursor: 'pointer' }} />
              <span style={{ fontSize: '14px', fontWeight: 500, ...matrixColumnLabelStyleFor(question) }}>Not Applicable</span>
            </label>
          )}
        </div>
      ))}
    </div>
  );
}

// ── SUB-COMPONENT: Grid Layout (Visual choices: emojis, stars, numbers, slider) ─
type GridProps = {
  question: CsatMatrixQuestion;
  scaleColumns: ScaleColumn[];
  selectedValue: MatrixRowAnswers;
  onCellSelect: (rowId: string, colValue: any) => void;
  isEmoji: boolean;
  isStar: boolean;
  isNumbered: boolean;
  isGraphics: boolean;
};

function CsatMatrixGrid({
  question,
  scaleColumns,
  selectedValue,
  onCellSelect,
  isEmoji,
  isStar,
  isNumbered,
  isGraphics
}: GridProps) {
  const { statementRows, scaleAnchorLabels: labels, hasNotApplicableOption: hasNotApplicable, reverseScaleOrder } = question;
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);

  const showLabels = labels && labels.length > 0;
  const m = scaleColumns.length;
  const labelScope = matrixNumberLabelScope(question);
  const starIcons = getCsatStarIcons(labelScope);
  const anchorLabelStyle = matrixAnchorLabelStyleFor(question);
  const headerColumnLabelStyle = matrixHeaderColumnLabelStyleFor(question);
  // Single-statement matrices hide the row-label column (spine rule) — frees
  // the full width for the scale so long column labels don't clip.
  const showStatementLabels = shouldShowMatrixStatementLabels(question);
  const rowLabelWidth = showStatementLabels ? 'var(--cfm-matrix-row-width, 180px)' : '0px';

  return (
    <div style={{ width: '100%' }}>
      {/* Labels row */}
      {showLabels && m > 0 && (
        <div style={{ display: 'flex', alignItems: 'flex-end', marginBottom: '12px', minHeight: '32px' }}>
          <div style={{ width: rowLabelWidth, flexShrink: 0 }} />
          <div style={{ flex: 1, display: 'flex' }}>
            <div style={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: `repeat(${m}, 1fr)`,
              alignItems: 'flex-end',
              ...(isGraphics ? { margin: '0 40px' } : {}),
            }}>
              {labels!.slice(0, m).map((label, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'center', padding: '0 4px' }}>
                  <MatrixAnchorLabelCell label={label} anchorLabelStyle={anchorLabelStyle} />
                </div>
              ))}
            </div>
            {hasNotApplicable && <div style={{ width: '56px', flexShrink: 0 }} />}
          </div>
        </div>
      )}

      {/* Column Headers for non-graphics */}
      {!isGraphics && !showLabels && m > 0 && (
        <div style={{ display: 'flex', alignItems: 'flex-end', marginBottom: '16px', minHeight: '32px' }}>
          <div style={{ width: rowLabelWidth, flexShrink: 0 }} />
          <div style={{ flex: 1, display: 'flex' }}>
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: `repeat(${scaleColumns.length}, 1fr)` }}>
              {scaleColumns.map(col => (
                <div key={col.id} style={{ display: 'flex', justifyContent: 'center', padding: '0 4px' }}>
                  <MatrixColumnLabelCell labelHtml={col.label} columnLabelStyle={headerColumnLabelStyle} />
                </div>
              ))}
            </div>
            {hasNotApplicable && (
              <div style={{ width: '56px', flexShrink: 0, textAlign: 'center', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                N/A
              </div>
            )}
          </div>
        </div>
      )}

      {/* Grid Rows */}
      <div style={matrixStatementRowsContainerStyle()}>
        {statementRows.map((row, rowIdx) => (
          <div key={row.id} style={{
            display: 'flex', alignItems: 'center', borderRadius: '8px',
            padding: '12px 0', ...matrixRowBackgroundStyle(rowIdx),
          }}>
            {showStatementLabels && (
              <div style={{ width: rowLabelWidth, flexShrink: 0, padding: '0 16px' }}>
                <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--cfm-text, #eaf2ff)', lineHeight: 1.4 }}
                  dangerouslySetInnerHTML={{ __html: row.statementText }} />
              </div>
            )}

            {isGraphics ? (
              <div style={{ flex: 1, padding: '0 24px', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <CustomSliderTrack
                  min={0}
                  max={scaleColumns.length - 1}
                  htmlStep={1}
                  value={
                    selectedValue[row.id] !== undefined && selectedValue[row.id] !== null
                      ? scaleColumns.findIndex(c => isMatrixCellSelected(selectedValue[row.id], c))
                      : (reverseScaleOrder ? scaleColumns.length - 1 : 0)
                  }
                  disabled={selectedValue[row.id] === null}
                  hasSelectedValue={selectedValue[row.id] !== undefined && selectedValue[row.id] !== null}
                  sliderType="graphics"
                  graphicsScope={matrixNumberLabelScope(question)}
                  ticks={scaleColumns.length}
                  tickLabels={scaleColumns.map(col => col.label)}
                  reverseScaleOrder={reverseScaleOrder}
                  onChange={v => onCellSelect(row.id, columnSubmitValue(scaleColumns[v]))}
                />
              </div>
            ) : (
              <div style={{ flex: 1, display: 'grid', alignItems: 'center', gridTemplateColumns: `repeat(${scaleColumns.length}, 1fr)` }}>
                {scaleColumns.map((col, colIdx) => {
                  const submitValue = columnSubmitValue(col);
                  const isSelected = isMatrixCellSelected(selectedValue[row.id], col);
                  const cellKey = `${row.id}-${col.id}`;
                  const isHovered = hoveredCell === cellKey;
                  const displayIdx = reverseScaleOrder ? scaleColumns.length - 1 - colIdx : colIdx;

                  const EmojiNode = isEmoji ? (
                    <span style={emojiSizeStyle()}>{getEmojiForIndex(displayIdx, scaleColumns.length)}</span>
                  ) : null;
                  const StarNode = isStar
                    ? (isSelected ? starIcons.filled : starIcons.empty)
                    : null;

                  const RadioNode = (
                    <div style={matrixRadioRingStyle(isSelected)}>
                      <div style={matrixRadioDotStyle(isSelected)} />
                    </div>
                  );

                  return (
                    <div key={col.id} style={{ display: 'flex', justifyContent: 'center' }}>
                      <div
                        style={{ position: 'relative' }}
                        onMouseEnter={() => setHoveredCell(cellKey)}
                        onMouseLeave={() => setHoveredCell(null)}
                      >
                        <button
                          type="button"
                          onClick={() => onCellSelect(row.id, submitValue)}
                          className={isSelected ? 'selected' : undefined}
                          data-cfm-matrix-number-badge={isNumbered ? displayIdx + 1 : undefined}
                          data-cfm-badge-scope={isNumbered ? labelScope : undefined}
                          style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.15s', border: 'none', backgroundColor: 'transparent',
                            cursor: 'pointer', borderRadius: '6px',
                            ...(isEmoji ? {
                              padding: '6px',
                              transform: isSelected ? 'scale(1.1)' : isHovered ? 'scale(1.25)' : 'scale(1)',
                              ...(isSelected ? {
                                backgroundColor: mcqSelectedBgVar,
                                boxShadow: '0 0 0 2px var(--cfm-csat-ring-color, var(--cfm-csat-accent, var(--cfm-primary, #e20074)))',
                                borderRadius: '50%',
                              } : {}),
                            } : isStar ? {
                              padding: '4px',
                              transform: isHovered ? 'scale(1.1)' : 'scale(1)',
                              ...(isSelected ? {} : unselectedOpacityStyle(labelScope)),
                              } : isNumbered ? matrixNumberedCellStyle(displayIdx, isSelected, labelScope) : { padding: '8px', ...(!isSelected ? unselectedOpacityStyle(labelScope) : {}) }),
                          }}
                        >
                          {(EmojiNode ?? StarNode ?? (isNumbered ? (displayIdx + 1) : RadioNode)) as React.ReactNode}
                        </button>

                        {isHovered && (
                          <div style={{
                            position: 'absolute', bottom: '100%', left: '50%',
                            transform: 'translateX(-50%)', marginBottom: '8px',
                            whiteSpace: 'nowrap', borderRadius: '6px',
                            backgroundColor: '#1f2937', padding: '5px 10px',
                            fontSize: '12px', fontWeight: 500, color: '#fff',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                            zIndex: 50, pointerEvents: 'none',
                          }}>
                            {col.label}
                            <div style={{
                              position: 'absolute', top: '100%', left: '50%',
                              transform: 'translateX(-50%)',
                              borderWidth: '5px', borderStyle: 'solid',
                              borderColor: '#1f2937 transparent transparent transparent',
                            }} />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {hasNotApplicable && (
              <div style={{ width: '56px', flexShrink: 0, display: 'flex', justifyContent: 'center' }}>
                <label style={{ cursor: 'pointer' }}>
                  <input type="checkbox" checked={selectedValue[row.id] === null}
                    onChange={() => onCellSelect(row.id, selectedValue[row.id] === null ? undefined : null)}
                    style={{ width: '16px', height: '16px', accentColor: focusRingVar, cursor: 'pointer' }} />
                </label>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SUB-COMPONENT: Carousel Layout ─────────────────────────────────────────
type CarouselProps = {
  question: CsatMatrixQuestion;
  scaleColumns: ScaleColumn[];
  selectedValue: MatrixRowAnswers;
  onCellSelect: (rowId: string, colValue: any) => void;
  isEmoji: boolean;
  isStar: boolean;
  isNumbered: boolean;
  isGraphics: boolean;
};

function CsatMatrixCarousel({
  question,
  scaleColumns,
  selectedValue,
  onCellSelect,
  isEmoji,
  isStar,
  isNumbered,
  isGraphics
}: CarouselProps) {
  const { statementRows, scaleAnchorLabels: labels, hasNotApplicableOption: hasNotApplicable, reverseScaleOrder } = question;
  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0);
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);

  const row = statementRows[activeCarouselIndex];
  if (!row) return null;
  
  const showLabels = labels && labels.length > 0;
  const labelScope = matrixNumberLabelScope(question);
  const starIcons = getCsatStarIcons(labelScope);
  const anchorLabelStyle = matrixAnchorLabelStyleFor(question);
  const headerColumnLabelStyle = matrixHeaderColumnLabelStyleFor(question);
  const columnLabelStyle = matrixColumnLabelStyleFor(question);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--cfm-card-border-color, #22315c)', padding: '32px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', width: '100%', boxSizing: 'border-box' }}>
      <h3 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--cfm-text, #eaf2ff)', marginBottom: '32px', textAlign: 'center' }} dangerouslySetInnerHTML={{ __html: row.statementText }} />
      
      {showLabels && scaleColumns.length > 0 && (
        <div style={{
          width: '100%',
          maxWidth: '800px',
          display: 'grid',
          gridTemplateColumns: `repeat(${scaleColumns.length}, 1fr)`,
          alignItems: 'flex-end',
          minHeight: '32px',
          marginBottom: '16px',
          ...(isGraphics ? { margin: '0 40px 16px' } : {}),
        }}>
          {labels!.slice(0, scaleColumns.length).map((label, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'center', padding: '0 4px' }}>
              <MatrixAnchorLabelCell label={label} anchorLabelStyle={anchorLabelStyle} />
            </div>
          ))}
        </div>
      )}

      {isGraphics ? (
        <div style={{ width: '100%', maxWidth: '800px', marginBottom: '40px', padding: '0 24px' }}>
           <CustomSliderTrack
            min={0} max={scaleColumns.length - 1} htmlStep={1}
            value={
              selectedValue[row.id] !== undefined && selectedValue[row.id] !== null
                ? scaleColumns.findIndex(c => isMatrixCellSelected(selectedValue[row.id], c))
                : (reverseScaleOrder ? scaleColumns.length - 1 : 0)
            }
            disabled={selectedValue[row.id] === null}
            hasSelectedValue={selectedValue[row.id] !== undefined && selectedValue[row.id] !== null}
            sliderType="graphics"
            graphicsScope={matrixNumberLabelScope(question)}
            ticks={scaleColumns.length}
            tickLabels={scaleColumns.map(col => col.label)}
            reverseScaleOrder={reverseScaleOrder}
            onChange={v => onCellSelect(row.id, columnSubmitValue(scaleColumns[v]))}
          />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(120px, 1fr))`, gap: '20px 32px', width: '100%', maxWidth: '800px', marginBottom: '40px', justifyContent: 'center' }}>
          {scaleColumns.map((col, colIdx) => {
            const submitValue = columnSubmitValue(col);
            const isSelected = isMatrixCellSelected(selectedValue[row.id], col);
            const cellKey = `${row.id}-${col.id}`;
            const isHovered = hoveredCell === cellKey;
            const displayIdx = reverseScaleOrder ? scaleColumns.length - 1 - colIdx : colIdx;

            const EmojiNode = isEmoji ? (
              <span style={emojiSizeStyle()}>{getEmojiForIndex(displayIdx, scaleColumns.length)}</span>
            ) : null;
            const StarNode = isStar ? (isSelected ? starIcons.filled : starIcons.empty) : null;
            const RadioNode = (
              <div style={matrixRadioRingStyle(isSelected, '18px')}>
                <div style={matrixRadioDotStyle(isSelected, '8px')} />
              </div>
            );

            return (
              <div key={col.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                   onClick={() => onCellSelect(row.id, submitValue)}
                   onMouseEnter={() => setHoveredCell(cellKey)}
                   onMouseLeave={() => setHoveredCell(null)}>
                <button
                  type="button"
                  className={isSelected ? 'selected' : undefined}
                  data-cfm-matrix-number-badge={isNumbered ? displayIdx + 1 : undefined}
                  data-cfm-badge-scope={isNumbered ? labelScope : undefined}
                  style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s', border: 'none', backgroundColor: 'transparent',
                    cursor: 'pointer', borderRadius: '6px', pointerEvents: 'none',
                    ...(isEmoji ? {
                      padding: '6px', transform: isSelected ? 'scale(1.1)' : isHovered ? 'scale(1.25)' : 'scale(1)',
                      ...(isSelected ? { backgroundColor: mcqSelectedBgVar, boxShadow: '0 0 0 2px var(--cfm-csat-ring-color, var(--cfm-csat-accent, var(--cfm-primary, #e20074)))', borderRadius: '50%' } : {}),
                    } : isStar ? {
                      padding: '4px', transform: isHovered ? 'scale(1.1)' : 'scale(1)',
                      ...(isSelected ? {} : unselectedOpacityStyle(labelScope)),
                    } : isNumbered ? matrixNumberedCellStyle(displayIdx, isSelected, labelScope) : { padding: '8px', ...(!isSelected ? unselectedOpacityStyle(labelScope) : {}) }),
                  }}
                >
                  {(EmojiNode ?? StarNode ?? (isNumbered ? (displayIdx + 1) : RadioNode)) as React.ReactNode}
                </button>
                <MatrixColumnLabelCell labelHtml={col.label} columnLabelStyle={headerColumnLabelStyle} />
              </div>
            );
          })}
        </div>
      )}

      {hasNotApplicable && (
        <div style={{ marginBottom: '32px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={selectedValue[row.id] === null}
                   onChange={() => onCellSelect(row.id, selectedValue[row.id] === null ? undefined : null)}
                   style={{ width: '16px', height: '16px', accentColor: focusRingVar, cursor: 'pointer' }} />
            <span style={{ fontSize: '14px', fontWeight: 500, ...columnLabelStyle }}>N/A</span>
          </label>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button type="button" onClick={() => setActiveCarouselIndex(Math.max(0, activeCarouselIndex - 1))}
                disabled={activeCarouselIndex === 0}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px',
                  borderRadius: '50%', backgroundColor: 'transparent', border: 'none',
                  cursor: activeCarouselIndex === 0 ? 'not-allowed' : 'pointer', opacity: activeCarouselIndex === 0 ? 0.3 : 1, transition: 'opacity 0.2s'
                }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
        </button>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {statementRows.map((_, i) => (
            <button key={i} type="button" onClick={() => setActiveCarouselIndex(i)}
                    style={{
                      width: i === activeCarouselIndex ? '20px' : '8px', height: '8px', borderRadius: '4px',
                      backgroundColor: i === activeCarouselIndex ? matrixCarouselDotVar : 'var(--cfm-card-border-color, #d1d5db)', border: 'none', padding: 0,
                      cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                    }} />
          ))}
        </div>

        <button type="button" onClick={() => setActiveCarouselIndex(Math.min(statementRows.length - 1, activeCarouselIndex + 1))}
                disabled={activeCarouselIndex === statementRows.length - 1}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px',
                  borderRadius: '50%', backgroundColor: 'transparent', border: 'none',
                  cursor: activeCarouselIndex === statementRows.length - 1 ? 'not-allowed' : 'pointer', opacity: activeCarouselIndex === statementRows.length - 1 ? 0.3 : 1, transition: 'opacity 0.2s'
                }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
        </button>
      </div>
    </div>
  );
}

// ── ORCHESTRATOR COMPONENT: CsatMatrixScale ──────────────────────────────────
export function CsatMatrixScale({ question, selectedValue = {}, onSelect }: CsatMatrixScaleProps) {
  const { displayStyle, gridLayout } = question;

  const handleCellSelect = (rowId: string, colValue: string | number | null | undefined) => {
    if (colValue === undefined) {
      const next = { ...selectedValue };
      delete next[rowId];
      onSelect(next);
    } else {
      onSelect({ ...selectedValue, [rowId]: colValue });
    }
  };

  const isDropdown = displayStyle === 'dropdown';
  const isSelectBox = displayStyle === 'selectbox';
  const isEmoji = displayStyle === 'emoji';
  const isStar = displayStyle === 'star';
  const isNumbered = displayStyle === 'numbered';
  const isGraphics = displayStyle === 'graphics';
  const isStandardRadio = displayStyle === 'standard';

  const scaleColumns = nonNaScaleColumns(question.scaleColumns);

  if (gridLayout === 'carousel') {
    return (
      <CsatMatrixCarousel
        question={question}
        scaleColumns={scaleColumns}
        selectedValue={selectedValue}
        onCellSelect={handleCellSelect}
        isEmoji={isEmoji}
        isStar={isStar}
        isNumbered={isNumbered}
        isGraphics={isGraphics}
      />
    );
  }

  if (isDropdown || isSelectBox || isStandardRadio) {
    return (
      <CsatMatrixVerticalList
        question={question}
        scaleColumns={scaleColumns}
        selectedValue={selectedValue}
        onCellSelect={handleCellSelect}
        isDropdown={isDropdown}
        isSelectBox={isSelectBox}
      />
    );
  }

  return (
    <CsatMatrixGrid
      question={question}
      scaleColumns={scaleColumns}
      selectedValue={selectedValue}
      onCellSelect={handleCellSelect}
      isEmoji={isEmoji}
      isStar={isStar}
      isNumbered={isNumbered}
      isGraphics={isGraphics}
    />
  );
}
