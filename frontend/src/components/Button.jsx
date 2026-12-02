/**
 * components/Button.jsx
 *
 * Editorial button with animated diagonal arrow (↗) option.
 * Preserves all existing props: variant ('primary' | 'ghost' | 'danger' | 'accent'),
 * size ('sm' | 'md'), full, loading, disabled, type, onClick, className.
 */

import Spinner from './Spinner.jsx';

export default function Button({
  children,
  variant = 'primary',
  size,
  full = false,
  loading = false,
  disabled = false,
  arrow = false,
  type = 'button',
  onClick,
  className = '',
  ...rest
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size === 'sm' ? 'btn-sm' : '',
    full ? 'btn-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      {...rest}
    >
      {loading && <Spinner />}
      <span className="btn-label">{children}</span>
      {arrow && !loading && (
        <span className="btn-arrow-box" aria-hidden="true">
          <span className="btn-arrow-icon btn-arrow-out">↗</span>
          <span className="btn-arrow-icon btn-arrow-in">↗</span>
        </span>
      )}
    </button>
  );
}
