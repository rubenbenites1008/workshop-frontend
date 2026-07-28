import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?:     string;
  error?:     string;
  hint?:      string;
  leftIcon?:  ReactNode;
  rightIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, error, hint, leftIcon, rightIcon, className = '', id, ...rest }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-ink-secondary"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 text-ink-muted">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            className={[
              'w-full rounded border bg-surface-secondary px-3 py-2 text-sm text-ink-primary',
              'placeholder:text-ink-disabled',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-1 focus:ring-offset-surface',
              error
                ? 'border-red-500/70 focus:ring-red-500'
                : 'border-surface-border focus:border-brand-500/50',
              leftIcon  ? 'pl-9'  : '',
              rightIcon ? 'pr-9'  : '',
              'disabled:cursor-not-allowed disabled:opacity-50',
              className,
            ].join(' ')}
            {...rest}
          />

          {rightIcon && (
            <span className="pointer-events-none absolute right-3 text-ink-muted">
              {rightIcon}
            </span>
          )}
        </div>

        {error && (
          <p className="text-xs text-red-400">{error}</p>
        )}
        {hint && !error && (
          <p className="text-xs text-ink-muted">{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
