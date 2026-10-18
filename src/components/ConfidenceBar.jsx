import { formatPercentage } from '../utils/formatters';

export function ConfidenceBar({ confidence }) {
  const pct = Math.round(confidence * 100);

  let barColor = 'from-green-400 to-green-500';
  if (pct < 50) barColor = 'from-red-400 to-red-500';
  else if (pct < 75) barColor = 'from-amber-400 to-amber-500';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-[var(--color-text)]">Model Confidence</span>
        <span className="font-semibold text-[var(--color-text)]">{formatPercentage(confidence)}</span>
      </div>
      <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Confidence: ${pct}%`}
        />
      </div>
    </div>
  );
}
