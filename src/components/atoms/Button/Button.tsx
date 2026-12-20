import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { iconProps, type LucideIcon } from '../shared/icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'sm';

export interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'className' | 'style' | 'children'
> {
  /** Starts with a verb and names the result: "Save tender", not "OK". */
  children: ReactNode;
  variant?: ButtonVariant;
  /** md is 40px high; sm is 32px, inside cards, tables and filter bars. */
  size?: ButtonSize;
  /** Optional 16px icon before the label. */
  icon?: LucideIcon;
  /** A request is running: the button is disabled, shows a spinner and loadingLabel. */
  loading?: boolean;
  /** Label while loading, for example "Saving…". */
  loadingLabel?: string;
  /** Fill the width of the parent, for example the TenderCard footer on mobile. */
  fullWidth?: boolean;
}

const VARIANT: Record<ButtonVariant, string> = {
  primary:
    'border-primary-600 bg-primary-600 text-on-primary enabled:hover:border-primary-700 enabled:hover:bg-primary-700',
  secondary: 'border-primary-600 bg-surface text-primary-600 enabled:hover:bg-primary-100',
  ghost: 'border-transparent bg-transparent text-ink enabled:hover:bg-surface-muted',
  danger: 'border-danger bg-danger text-on-primary enabled:hover:opacity-90',
};

const SIZE: Record<ButtonSize, string> = {
  md: 'h-10 px-4',
  sm: 'h-8 px-3',
};

/** Layer both labels in one grid cell, so the width does not change while loading. */
const STACKED = 'col-start-1 row-start-1';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: IconSvg,
  loading = false,
  loadingLabel,
  fullWidth = false,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  const showLoadingLabel = loading && Boolean(loadingLabel);
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border text-label',
        'transition-colors duration-fast',
        'disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-ink-subtle disabled:shadow-none',
        VARIANT[variant],
        SIZE[size],
        fullWidth ? 'flex w-full' : '',
      )}
    >
      {loading ? (
        <span className="nv-spinner" aria-hidden="true" />
      ) : (
        IconSvg && <IconSvg {...iconProps('md')} aria-hidden="true" />
      )}
      <span className="grid justify-items-center">
        <span
          className={cn(STACKED, showLoadingLabel && 'invisible')}
          aria-hidden={showLoadingLabel || undefined}
        >
          {children}
        </span>
        {loadingLabel && (
          <span
            className={cn(STACKED, !showLoadingLabel && 'invisible')}
            aria-hidden={!showLoadingLabel || undefined}
          >
            {loadingLabel}
          </span>
        )}
      </span>
    </button>
  );
}
