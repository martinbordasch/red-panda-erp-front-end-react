import './ActionButton.css';

export function ActionButton({
  children,
  variant = 'secondary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  subtle = false,
  fullWidth = false,
  className = '',
  ...rest
}) {
  const variantClass =
    variant === 'destructive' && subtle
      ? 'action-button--destructive-subtle'
      : `action-button--${variant}`;

  const classes = [
    'action-button',
    variantClass,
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
