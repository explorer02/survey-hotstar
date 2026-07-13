import React, { useState, useRef, useEffect } from 'react';
import type { ScaleColumn } from '@explorer02/cfm-survey-sdk';
import { columnSubmitValue } from '@/lib/surveyUi/scaleValues';
import {
  focusRingVar,
  mcqSelectedAccentVar,
  mcqSelectedBgVar,
  cellSelectedVar,
} from '@/lib/surveyUi/selectionStyles';

type MatrixDropdownProps = {
  options: ScaleColumn[];
  value: string | number | null | Array<string | number | null> | undefined;
  onChange: (val: string | number | null | Array<string | number | null>) => void;
  multiple?: boolean;
  placeholder?: string;
};

const cardBgVar = 'var(--cfm-card-bg, #fff)';
const cardBorderVar = 'var(--cfm-card-border-color, #d1d5db)';

export default function MatrixDropdown({
  options,
  value,
  onChange,
  multiple = false,
  placeholder = 'Select Answer',
}: MatrixDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const multiValues: Array<string | number | null> = Array.isArray(value) ? value : [];
  const selectedOptionSingle = !multiple
    ? options.find(o => columnSubmitValue(o) === value)
    : null;

  const toggleMultiOption = (val: string | number | null) => {
    if (val === null) {
      if (multiValues.includes(null)) onChange([]);
      else onChange([null]);
      return;
    }

    let nextVals = multiValues.filter(v => v !== null);
    if (nextVals.includes(val)) {
      nextVals = nextVals.filter(v => v !== val);
    } else {
      nextVals = [...nextVals, val];
    }
    onChange(nextVals);
  };

  const removeMultiOption = (e: React.MouseEvent, val: string | number | null) => {
    e.stopPropagation();
    onChange(multiValues.filter(v => v !== val));
  };

  const renderTrigger = () => {
    if (multiple) {
      return (
        <div
          onClick={() => setIsOpen(!isOpen)}
          style={{
            display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px',
            width: '100%', padding: '10px 14px', backgroundColor: cardBgVar,
            border: `1px solid ${isOpen ? focusRingVar : cardBorderVar}`, borderRadius: '8px',
            cursor: 'pointer', transition: 'all 0.2s', minHeight: '44px',
            boxShadow: isOpen ? '0 0 0 3px rgba(226, 0, 116, 0.1)' : '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          {multiValues.length === 0 ? (
            <span style={{ fontSize: '15px', color: 'var(--cfm-input-placeholder, #6b7280)', flex: 1 }}>{placeholder}</span>
          ) : (
            multiValues.map(v => {
              const opt = options.find(o => columnSubmitValue(o) === v);
              return (
                <div
                  key={String(v)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    backgroundColor: '#f3f4f6', padding: '4px 8px', borderRadius: '4px',
                    fontSize: '14px', color: '#374151', fontWeight: 500,
                  }}
                >
                  <span dangerouslySetInnerHTML={{ __html: opt?.label || String(v) }} />
                  <div
                    onClick={e => removeMultiOption(e, v)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#e5e7eb',
                      color: '#6b7280', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold',
                    }}
                  >
                    &times;
                  </div>
                </div>
              );
            })
          )}
          <div style={{ marginLeft: 'auto' }}>
            <svg
              style={{ width: '18px', height: '18px', color: '#6b7280', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      );
    }

    return (
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          width: '100%', padding: '14px 16px', backgroundColor: cardBgVar,
          border: `1px solid ${isOpen ? focusRingVar : cardBorderVar}`, borderRadius: '8px',
          cursor: 'pointer', transition: 'all 0.2s',
          boxShadow: isOpen ? '0 0 0 3px rgba(226, 0, 116, 0.1)' : '0 1px 2px rgba(0,0,0,0.05)',
        }}
      >
        <span
          style={{ fontSize: '15px', color: selectedOptionSingle ? 'var(--cfm-text, #111827)' : 'var(--cfm-input-placeholder, #6b7280)', fontWeight: selectedOptionSingle ? 500 : 400 }}
          dangerouslySetInnerHTML={{ __html: selectedOptionSingle ? selectedOptionSingle.label : placeholder }}
        />
        <svg
          style={{ width: '18px', height: '18px', color: '#6b7280', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    );
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', userSelect: 'none' }}>
      {renderTrigger()}

      {isOpen && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0,
          backgroundColor: cardBgVar, border: '1px solid #e5e5e5', borderRadius: '8px',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
          zIndex: 50, overflow: 'hidden', maxHeight: '280px', overflowY: 'auto',
        }}>
          {options.map(col => {
            const submitValue = columnSubmitValue(col);
            const isSelected = multiple ? multiValues.includes(submitValue) : value === submitValue;
            const isNaSelected = multiple && multiValues.includes(null);
            const isDisabled = multiple && isNaSelected && submitValue !== null;

            return (
              <div
                key={col.id}
                style={{
                  padding: '12px 16px', cursor: isDisabled ? 'not-allowed' : 'pointer', transition: 'background-color 0.15s',
                  backgroundColor: isSelected ? mcqSelectedBgVar : cardBgVar,
                  opacity: isDisabled ? 0.5 : 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px',
                }}
                onMouseEnter={e => { if (!isDisabled) e.currentTarget.style.backgroundColor = mcqSelectedBgVar; }}
                onMouseLeave={e => { if (!isDisabled) e.currentTarget.style.backgroundColor = isSelected ? mcqSelectedBgVar : cardBgVar; }}
                onClick={e => {
                  e.preventDefault();
                  if (isDisabled) return;
                  if (multiple) {
                    toggleMultiOption(submitValue);
                  } else {
                    onChange(submitValue);
                    setIsOpen(false);
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                  {multiple && (
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: '18px', height: '18px', borderRadius: '4px',
                      border: isSelected ? `2px solid ${focusRingVar}` : `2px solid ${cardBorderVar}`,
                      backgroundColor: isSelected ? cellSelectedVar : cardBgVar,
                      flexShrink: 0, transition: 'all 0.15s',
                    }}>
                      {isSelected && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </div>
                  )}
                  <span style={{ fontSize: '15px', fontWeight: isSelected ? 600 : 400, color: isSelected ? mcqSelectedAccentVar : '#374151', userSelect: 'none' }}
                        dangerouslySetInnerHTML={{ __html: col.label }} />
                </div>
                {!multiple && isSelected && (
                  <svg style={{ width: '18px', height: '18px', color: mcqSelectedAccentVar, flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
