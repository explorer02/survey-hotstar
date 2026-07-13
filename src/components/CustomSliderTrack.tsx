import React from 'react';
import { getEmojiForIndex } from '@/lib/surveyUi/icons';

type CustomSliderTrackProps = {
  min: number;
  max: number;
  htmlStep: number;
  value: number;
  disabled: boolean;
  displayValues?: boolean;
  hasSelectedValue: boolean;
  sliderType?: 'graphics';
  graphicsScope?: 'csat' | 'rating';
  ticks?: number;
  tickLabels?: string[];
  reverseScaleOrder?: boolean;
  onChange: (v: number) => void;
};

const sliderTrackVar = 'var(--cfm-slider-track, #e20074)';
const sliderThumbVar = 'var(--cfm-slider-thumb, #e20074)';
const sliderRailVar = 'var(--cfm-nps-track-bar, #e5e7eb)';
const sliderTickVar = 'var(--cfm-slider-tick, #d1d5db)';
const disabledColor = '#9ca3af';

function resolveTrackColors(
  disabled: boolean,
  sliderType: CustomSliderTrackProps['sliderType'],
  graphicsScope: CustomSliderTrackProps['graphicsScope'],
): { railColor: string; fillColor: string; thumbColor: string } {
  if (disabled) {
    return { railColor: disabledColor, fillColor: disabledColor, thumbColor: disabledColor };
  }

  if (sliderType === 'graphics') {
    if (graphicsScope === 'rating') {
      return {
        railColor: 'var(--cfm-rating-graphics-track, #e5e7eb)',
        fillColor: 'var(--cfm-rating-graphics-thumb, var(--cfm-primary, #e20074))',
        thumbColor: 'var(--cfm-rating-graphics-thumb, var(--cfm-primary, #e20074))',
      };
    }
    return {
      railColor: 'var(--cfm-csat-graphics-track, #e5e7eb)',
      fillColor: 'var(--cfm-csat-graphics-thumb, var(--cfm-csat-accent, #e20074))',
      thumbColor: 'var(--cfm-csat-graphics-thumb, var(--cfm-csat-accent, #e20074))',
    };
  }

  return {
    railColor: sliderRailVar,
    fillColor: sliderTrackVar,
    thumbColor: sliderThumbVar,
  };
}

export function CustomSliderTrack({
  min,
  max,
  htmlStep,
  value,
  disabled,
  displayValues,
  hasSelectedValue,
  sliderType,
  graphicsScope = 'csat',
  ticks,
  tickLabels,
  reverseScaleOrder,
  onChange
}: CustomSliderTrackProps) {
  const [isHovered, setIsHovered] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  
  const percentage = ((value - min) / (max - min)) * 100;
  const tickIndex = Math.min(
    Math.max(0, Math.round(value)),
    tickLabels && tickLabels.length > 0 ? tickLabels.length - 1 : Math.round(value)
  );
  const tooltipLabel = tickLabels?.[tickIndex];
  const tooltipText = tooltipLabel
    ? tooltipLabel.replace(/<[^>]*>/g, '')
    : String(Math.round(value));

  const { railColor, fillColor, thumbColor } = resolveTrackColors(disabled, sliderType, graphicsScope);
  
  return (
    <div 
      style={{ position: 'relative', height: '32px', display: 'flex', alignItems: 'center', margin: '0 16px', opacity: disabled ? 0.5 : 1 }}
      onMouseEnter={() => !disabled && setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setIsDragging(false); }}
    >
      <div style={{ 
        position: 'absolute', top: '50%', left: 0, right: 0, transform: 'translateY(-50%)',
        height: '4px', borderRadius: '2px', backgroundColor: railColor 
      }} />
      
      <div style={{ 
        position: 'absolute', top: '50%', left: 0, width: `${percentage}%`, transform: 'translateY(-50%)',
        height: '4px', borderRadius: '2px', backgroundColor: fillColor,
        transition: isDragging ? 'none' : 'width 0.15s ease-in-out'
      }} />

      {/* Ticks on track */}
      {ticks && ticks > 1 && Array.from({ length: ticks }).map((_, idx) => {
        const tickPct = (idx / (ticks - 1)) * 100;
        return (
          <div 
            key={idx}
            style={{
              position: 'absolute',
              top: '50%',
              left: `${tickPct}%`,
              transform: 'translate(-50%, -50%)',
              width: '1px',
              height: '8px',
              backgroundColor: sliderTickVar,
              pointerEvents: 'none'
            }}
          />
        );
      })}

      <input
        type="range"
        min={min} max={max} step={htmlStep} value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        onMouseDown={() => !disabled && setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onTouchStart={() => !disabled && setIsDragging(true)}
        onTouchEnd={() => setIsDragging(false)}
        style={{
          position: 'absolute', top: '50%', left: '-16px', right: '-16px', width: 'calc(100% + 32px)', height: '100%',
          transform: 'translateY(-50%)', opacity: 0, cursor: disabled ? 'not-allowed' : 'pointer', zIndex: 10, margin: 0,
        }}
      />

      {sliderType === 'graphics' ? (
        <div style={{
          position: 'absolute', top: '50%', left: `${percentage}%`,
          transform: 'translate(-50%, -50%)',
          transition: isDragging ? 'none' : 'left 0.15s ease-in-out',
          pointerEvents: 'none', zIndex: 11,
          opacity: disabled ? 0.5 : 1
        }}>
          {getEmojiForIndex(
            reverseScaleOrder
              ? (ticks || 10) - 1 - Math.min((ticks || 10) - 1, Math.max(0, Math.round(((value - min) / (max - min)) * ((ticks || 10) - 1))))
              : Math.min((ticks || 10) - 1, Math.max(0, Math.round(((value - min) / (max - min)) * ((ticks || 10) - 1)))), 
            ticks || 10
          ) as React.ReactNode}
        </div>
      ) : (
        <div style={{
          position: 'absolute', top: '50%', left: `${percentage}%`,
          transform: 'translate(-50%, -50%)', 
          width: '18px', 
          height: '18px',
          borderRadius: '50%', 
          backgroundColor: 'var(--cfm-card-bg, #ffffff)',
          border: `2.5px solid ${thumbColor}`,
          boxShadow: (isHovered || isDragging) && !disabled 
            ? '0 0 0 6px rgba(226, 0, 116, 0.2), 0 1px 3px rgba(0,0,0,0.2)' 
            : '0 1px 3px rgba(0,0,0,0.2)', 
          pointerEvents: 'none',
          transition: isDragging ? 'none' : 'left 0.15s ease-in-out, box-shadow 0.15s, border-color 0.2s',
          boxSizing: 'border-box'
        }} />
      )}

      {(isHovered || isDragging) && !disabled && (
        <div style={{
          position: 'absolute', bottom: '100%', left: `${percentage}%`,
          transform: 'translate(-50%, -10px)',
          backgroundColor: '#1f2937', color: '#fff', fontSize: '13px', fontWeight: 600,
          padding: '4px 10px', borderRadius: '6px', pointerEvents: 'none',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          zIndex: 20
        }}>
          {tooltipText}
          <div style={{
            position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)',
            borderWidth: '5px', borderStyle: 'solid',
            borderColor: '#1f2937 transparent transparent transparent'
          }} />
        </div>
      )}
    </div>
  );
}
