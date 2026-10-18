import { AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';

const config = {
  Low: {
    bg: 'bg-green-50 dark:bg-green-950/30',
    border: 'border-green-200 dark:border-green-800',
    text: 'text-green-700 dark:text-green-400',
    icon: CheckCircle,
    label: 'Low Risk',
  },
  Medium: {
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    border: 'border-amber-200 dark:border-amber-800',
    text: 'text-amber-700 dark:text-amber-400',
    icon: AlertCircle,
    label: 'Medium Risk',
  },
  High: {
    bg: 'bg-red-50 dark:bg-red-950/30',
    border: 'border-red-200 dark:border-red-800',
    text: 'text-red-700 dark:text-red-400',
    icon: AlertTriangle,
    label: 'High Risk',
  },
};

export function RiskBadge({ level, size = 'md' }) {
  const c = config[level] || config.Low;
  const Icon = c.icon;
  const sizeClasses = size === 'lg' ? 'px-5 py-2.5 text-base' : 'px-3 py-1.5 text-sm';

  return (
    <span
      className={`inline-flex items-center gap-2 font-semibold rounded-full border ${c.bg} ${c.border} ${c.text} ${sizeClasses}`}
      role="status"
      aria-label={`Risk level: ${c.label}`}
    >
      <Icon size={size === 'lg' ? 20 : 16} />
      {c.label}
    </span>
  );
}
