import React from 'react';
import type { SliderMatrixQuestion, MatrixRowAnswers } from '@explorer02/cfm-survey-sdk';
import { hintLabelStyle, sliderTickLabelStyle } from '@/lib/surveyUi/labelStyles';
import { matrixStatementRowsContainerStyle, matrixRowBackgroundStyle } from '@/lib/surveyUi/selectionStyles';
import { CustomSliderTrack } from './CustomSliderTrack';

type SliderMatrixScaleProps = {
  question: SliderMatrixQuestion;
  selectedValue?: MatrixRowAnswers;
  onSelect: (value: MatrixRowAnswers) => void;
};

export function SliderMatrixScale({ question, selectedValue = {}, onSelect }: SliderMatrixScaleProps) {
  const {
    statementRows,
    scaleAnchorLabels: labels,
    ticks,
    enableInputBox,
    displayValues,
    hasNotApplicableOption: enableNotApplicable,
    sliderStyle,
  } = question;

  const tickCount = ticks.count;
  const tickValues = ticks.marks.map((mark, index) => ({
    value: mark.tickPosition,
    label: mark.tickLabel,
    colorIndex: index,
  }));
  const sliderType = sliderStyle === 'graphics' ? 'graphics' : undefined;

  const handleSliderChange = (rowId: string, val: number | 'N/A') => {
    onSelect({ ...selectedValue, [rowId]: val });
  };

  const baseRow = statementRows[0];
  const min = baseRow?.min ?? 0;
  const max = baseRow?.max ?? 10;
  const step = baseRow?.step ?? 1;

  const marks: number[] = [];
  if (tickCount && tickCount > 1) {
    const markStep = (max - min) / (tickCount - 1);
    for (let i = 0; i < tickCount; i++) {
      marks.push(Number((min + i * markStep).toFixed(2)));
    }
  } else {
    for (let i = min; i <= max; i += step) {
      marks.push(Number(i.toFixed(2)));
    }
  }

  const htmlStep = tickCount && tickCount > 1 ? (max - min) / (tickCount - 1) : step;

  const rowLabelWidth = 'var(--cfm-matrix-row-width, 25%)';
  // Single-statement sliders: the question title already carries the meaning,
  // so the auto-generated row label is noise — hide the label column entirely.
  const showRowLabels = statementRows.length > 1;

  const renderHeaderRow = () => {
    if ((!labels || labels.length === 0) && tickValues.length === 0) {
      return null;
    }
    // The scale numbers are a shared header, so they map to a value only when
    // there is a single slider row (the common case). Clicking a number sets
    // that row's answer — same wiring as dragging the slider.
    const clickRow = statementRows.length === 1 ? statementRows[0] : null;
    const clickRowVal = clickRow ? selectedValue[clickRow.id] : undefined;
    const setFromTick = (v: number) => {
      if (clickRow) handleSliderChange(clickRow.id, v);
    };
    const isTickSelected = (v: number) =>
      clickRow != null && typeof clickRowVal === 'number' && Math.round(clickRowVal) === Math.round(v);
    return (
      <div style={{
        display: 'flex', width: '100%', marginBottom: '4px', alignItems: 'flex-end',
        padding: '0 16px', boxSizing: 'border-box',
      }}>
        {showRowLabels && <div style={{ flex: `0 0 ${rowLabelWidth}`, paddingRight: '16px' }} />}

        <div style={{ flex: '1', position: 'relative' }}>
          {labels && labels.length > 0 && (
            <div className="cfm-slider-anchors" style={{
              position: 'relative', display: 'flex', justifyContent: 'space-between',
              margin: '0 16px', marginBottom: '16px', fontSize: '14px', fontWeight: 500,
            }}>
              {labels.map((lbl, idx) => {
                const isMin = idx === 0;
                const isMax = idx === labels.length - 1;
                const pos = isMin ? 'min' : isMax ? 'max' : 'mid';
                return (
                  <div key={idx} className={`cfm-slider-anchor cfm-slider-anchor--${pos}`} style={{ width: 0, display: 'flex', justifyContent: 'center' }}>
                    <span
                      style={hintLabelStyle()}
                      data-cfm-hint-min={isMin ? true : undefined}
                      data-cfm-hint-max={isMax ? true : undefined}
                      className={isMin ? 'cfm-hint-min' : isMax ? 'cfm-hint-max' : 'cfm-hint-mid'}
                    >
                      {lbl}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{
            position: 'relative', margin: '0 16px', marginBottom: '8px',
            color: 'var(--cfm-slider-tick-label-color, var(--cfm-hint-label-color, #6b7280))', fontSize: '14px', fontWeight: 400, height: '28px',
          }}>
            {tickValues.length > 0 ? (
              tickValues.map((tv, idx) => {
                const percentage = max !== min ? ((tv.value - min) / (max - min)) * 100 : 0;
                const sliceWidth = tickValues.length > 1 ? 100 / (tickValues.length - 1) : 100;
                return (
                  <div key={idx} style={{
                    position: 'absolute', left: `${percentage}%`, transform: 'translateX(-50%)',
                    width: `${sliceWidth}%`, display: 'flex', justifyContent: 'center',
                  }}>
                    {sliderType === 'graphics' ? (
                      <div style={{ wordBreak: 'break-word', textAlign: 'center', lineHeight: '1.2', fontWeight: 500, fontSize: '13px', ...sliderTickLabelStyle() }}>
                        {tv.label}
                      </div>
                    ) : (() => {
                      const isKey =
                        idx === 0 ||
                        idx === tickValues.length - 1 ||
                        idx === Math.floor((tickValues.length - 1) / 2);
                      const badgeCls = `cfm-slider-tick-badge${isKey ? ' cfm-slider-tick-badge--key' : ''}${
                        isTickSelected(tv.value) ? ' cfm-slider-tick-badge--selected' : ''
                      }`;
                      const badgeStyle: React.CSSProperties = {
                        backgroundColor: `var(--cfm-slider-number-color-${idx}, #9ca3af)`,
                        color: 'white', padding: '4px 8px', borderRadius: '4px',
                        fontWeight: 600, wordBreak: 'break-word', textAlign: 'center', lineHeight: '1.2',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                        minWidth: 'var(--cfm-slider-tick-size, 28px)',
                        minHeight: 'var(--cfm-slider-tick-size, 28px)',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      };
                      return clickRow ? (
                        <button
                          type="button"
                          data-cfm-slider-tick-badge={idx}
                          className={badgeCls}
                          aria-pressed={isTickSelected(tv.value)}
                          aria-label={`Set to ${String(tv.label).replace(/<[^>]*>/g, '')}`}
                          onClick={() => setFromTick(tv.value)}
                          style={{ ...badgeStyle, border: 'none', cursor: 'pointer' }}
                        >
                          {tv.label}
                        </button>
                      ) : (
                        <div data-cfm-slider-tick-badge={idx} className={badgeCls} style={badgeStyle}>
                          {tv.label}
                        </div>
                      );
                    })()}
                  </div>
                );
              })
            ) : (
              marks.map((m, idx) => {
                const percentage = max !== min ? ((m - min) / (max - min)) * 100 : 0;
                const sliceWidth = marks.length > 1 ? 100 / (marks.length - 1) : 100;
                const isKey = idx === 0 || idx === marks.length - 1 || idx === Math.floor((marks.length - 1) / 2);
                return (
                  <div key={idx} className={`cfm-slider-mark${isKey ? ' cfm-slider-mark--key' : ''}`} style={{
                    position: 'absolute', left: `${percentage}%`, transform: 'translateX(-50%)',
                    width: `${sliceWidth}%`, display: 'flex', justifyContent: 'center',
                  }}>
                    <span style={{ wordBreak: 'break-word', textAlign: 'center', lineHeight: '1.2' }}>{m}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {enableInputBox && <div style={{ width: '80px', marginLeft: '16px' }} />}
        {enableNotApplicable && (
          <div style={{ width: '40px', marginLeft: '16px', textAlign: 'center', fontSize: '13px', fontWeight: 600, color: 'var(--cfm-hint-label-color, #6b7280)', paddingBottom: '8px' }}>
            N/A
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={matrixStatementRowsContainerStyle()}>
      {renderHeaderRow()}

      {statementRows.map((row, rowIdx) => {
        const rowVal = selectedValue[row.id];
        const isNa = rowVal === 'N/A';
        const val = typeof rowVal === 'number' ? rowVal : isNa ? row.min : (row.defaultValue ?? row.min);

        return (
          <div key={row.id} className="cfm-matrix-row" style={{
            display: 'flex', width: '100%', alignItems: 'center',
            borderRadius: '12px', padding: '16px', boxSizing: 'border-box',
            ...matrixRowBackgroundStyle(rowIdx),
          }}>
            {showRowLabels && (
              <div style={{ flex: `0 0 ${rowLabelWidth}`, paddingRight: '16px', fontSize: '15px', color: 'var(--cfm-text, #111827)', wordWrap: 'break-word', display: 'flex', alignItems: 'center' }}>
                {row.statementText !== 'Question' && row.statementText !== '' ? (
                  <span dangerouslySetInnerHTML={{ __html: row.statementText }} />
                ) : null}
              </div>
            )}

            <div style={{ flex: '1' }}>
              <CustomSliderTrack
                min={row.min}
                max={row.max}
                htmlStep={htmlStep}
                value={val}
                disabled={isNa}
                displayValues={displayValues}
                hasSelectedValue={typeof rowVal === 'number'}
                sliderType={sliderType}
                ticks={tickCount}
                onChange={v => handleSliderChange(row.id, v)}
              />
            </div>

            {enableInputBox && (
              <div style={{
                marginLeft: '16px', width: '80px', display: 'flex', alignItems: 'stretch',
                border: '1px solid var(--cfm-card-border-color, #d1d5db)', borderRadius: '8px', overflow: 'hidden',
                backgroundColor: isNa ? '#e5e7eb' : 'var(--cfm-card-bg, #fff)', boxSizing: 'border-box',
              }}>
                <input
                  type="text"
                  value={isNa ? '' : Math.round(Number(val))}
                  disabled={isNa}
                  onChange={e => {
                    if (e.target.value === '') return;
                    let num = Number(e.target.value);
                    if (!isNaN(num)) {
                      if (num < row.min) num = row.min;
                      if (num > row.max) num = row.max;
                      handleSliderChange(row.id, num);
                    }
                  }}
                  style={{
                    width: '50px', padding: '8px', border: 'none',
                    fontSize: '14px', outline: 'none', backgroundColor: 'transparent', textAlign: 'center',
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', borderLeft: '1px solid var(--cfm-card-border-color, #d1d5db)', backgroundColor: '#f9fafb', width: '30px' }}>
                  <button
                    disabled={isNa}
                    onClick={() => {
                      const num = Number((Number(val) + htmlStep).toFixed(2));
                      if (num <= row.max) handleSliderChange(row.id, num);
                    }}
                    style={{ flex: 1, border: 'none', background: 'none', cursor: isNa ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--cfm-hint-label-color, #6b7280)' }}
                  >
                    <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 5L5 1L9 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </button>
                  <div style={{ height: '1px', backgroundColor: 'var(--cfm-card-border-color, #d1d5db)', width: '100%' }} />
                  <button
                    disabled={isNa}
                    onClick={() => {
                      const num = Number((Number(val) - htmlStep).toFixed(2));
                      if (num >= row.min) handleSliderChange(row.id, num);
                    }}
                    style={{ flex: 1, border: 'none', background: 'none', cursor: isNa ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--cfm-hint-label-color, #6b7280)' }}
                  >
                    <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </button>
                </div>
              </div>
            )}

            {enableNotApplicable && (
              <div style={{ marginLeft: '16px', width: '40px', display: 'flex', justifyContent: 'center' }}>
                <input
                  type="checkbox"
                  checked={isNa}
                  onChange={e => {
                    if (e.target.checked) {
                      handleSliderChange(row.id, 'N/A');
                    } else {
                      handleSliderChange(row.id, row.defaultValue ?? row.min);
                    }
                  }}
                  style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: 'var(--cfm-input-focus-ring, #e20074)' }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
