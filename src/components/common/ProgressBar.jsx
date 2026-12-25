// Pure CSS ilerleme çubuğu
export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  valueLabel,
  tone = 'primary',
  size = 'md',
}) {
  const safeMax = max > 0 ? max : 100;
  const percent = Math.max(0, Math.min(100, (value / safeMax) * 100));

  return (
    <div className="progress-block">
      {(label || valueLabel) && (
        <div className="progress-header">
          <span className="progress-label">{label}</span>
          {valueLabel && (
            <span className="progress-value tabular-nums">{valueLabel}</span>
          )}
        </div>
      )}

      <div
        className={`progress-track progress-${size}`}
        role="progressbar"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`progress-fill progress-fill-${tone}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}