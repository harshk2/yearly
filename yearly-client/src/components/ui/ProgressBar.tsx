interface ProgressBarProps {
  /** 0–100 */
  value: number;
  label: string;
}

/** Quiet sage progress track reused by goals and the yearly overview. */
function ProgressBar({ value, label }: ProgressBarProps) {
  const width = Math.max(0, Math.min(100, value));

  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(width)}
      aria-label={label}
    >
      <span className="progress__fill" style={{ width: `${width}%` }} />
    </div>
  );
}

export default ProgressBar;
