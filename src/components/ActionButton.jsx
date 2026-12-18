import './ActionButton.css';

export function ActionButton({
  children,
  variant = 'secondary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  ...rest
}) {
  const classes = [
    'action-button',
    `action-button--${variant}`,
    size === 'sm' ? 'action-button--sm' : '',
    fullWidth ? 'action-button--full' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading ? 'true' : undefined}
      {...rest}
    >
      {loading && <span className="action-button__spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
