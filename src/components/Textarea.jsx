export function Textarea({
  label,
  id,
  error,
  maxLength,
  value = '',
  className = '',
  ...props
}) {
  const charCount = value.length;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-[var(--color-text)]">
          {label}
        </label>
      )}
      <textarea
        id={id}
        value={value}
        maxLength={maxLength}
        className={`input-base min-h-[160px] resize-y ${error ? 'border-red-400 focus:ring-red-500/50 focus:border-red-500' : ''}`}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      <div className="flex items-center justify-between">
        {error ? (
          <p id={`${id}-error`} className="text-sm text-red-500 flex items-center gap-1" role="alert">
            <span className="inline-block w-1 h-1 rounded-full bg-red-500" />
            {error}
          </p>
        ) : (
          <span />
        )}
        {maxLength && (
          <span
            className={`text-xs font-mono ${
              charCount > maxLength * 0.9 ? 'text-red-500' : 'text-[var(--color-text-secondary)]'
            }`}
          >
            {charCount}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}
