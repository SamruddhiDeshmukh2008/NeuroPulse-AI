export function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
    ghost:
      'px-4 py-2 rounded-xl font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:bg-gray-100 dark:hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all duration-200',
  };

  return (
    <button className={`${base[variant] || base.primary} ${className}`} {...props}>
      {children}
    </button>
  );
}
