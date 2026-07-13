type ProgressBarProps = {
  progressPercentage: number;
};

/**
 * Hotstar-style video seek bar: a "watched" gradient fill with a round
 * scrubber knob riding the play-head and a live percentage readout, styled
 * like an OTT player's timeline. Track/fill colors stay on config tokens.
 */
export default function ProgressBar({ progressPercentage }: ProgressBarProps) {
  const width = Math.min(100, Math.max(0, progressPercentage));

  return (
    <div
      className="space-progress w-full"
      role="progressbar"
      aria-valuenow={Math.round(width)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span className="hs-scrubber-play" aria-hidden="true">▶</span>
      <div
        className="cfm-progress space-progress-track hs-scrubber-track"
        style={{ backgroundColor: 'var(--cfm-progress-track, #131a33)' }}
      >
        <div
          className="cfm-progress-fill space-progress-fill hs-scrubber-fill"
          style={{ width: `${width}%` }}
        >
          <span className="space-progress-comet hs-scrubber-knob" aria-hidden="true" />
        </div>
      </div>
      <span className="space-progress-readout hs-scrubber-readout">{Math.round(width)}%</span>
    </div>
  );
}
