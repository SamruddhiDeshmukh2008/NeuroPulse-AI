import { Phone, ExternalLink } from 'lucide-react';

const helplines = [
  { name: 'iCall', number: '9152987821', note: 'Mon–Sat, 8am–10pm' },
  { name: 'Vandrevala Foundation', number: '1860-2662-345', note: '24/7' },
  { name: 'AASRA', number: '9820466726', note: '24/7' },
];

export function HelplineCard({ className = '' }) {
  return (
    <div
      className={`p-5 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 ${className}`}
      role="complementary"
      aria-label="Crisis helplines"
    >
      <div className="flex items-center gap-2 mb-3">
        <Phone className="text-red-500" size={20} />
        <h3 className="font-bold text-red-700 dark:text-red-400">Need immediate help?</h3>
      </div>
      <p className="text-sm text-red-600 dark:text-red-300 mb-4">
        If you or someone you know is in crisis, please reach out to a helpline:
      </p>
      <ul className="space-y-3">
        {helplines.map((h) => (
          <li key={h.name} className="flex items-center justify-between">
            <div>
              <span className="font-semibold text-sm text-[var(--color-text)]">{h.name}</span>
              <span className="text-xs text-[var(--color-text-secondary)] ml-2">({h.note})</span>
            </div>
            <a
              href={`tel:${h.number}`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 dark:text-red-400 hover:underline focus:outline-none focus:ring-2 focus:ring-red-500/50 rounded"
            >
              {h.number}
              <ExternalLink size={14} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
