'use client';

import { forwardRef, ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'icon-only';
  size?: 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm' | 'icon-md';
  loading?: boolean;
  children?: ReactNode;
  icon?: ReactNode;
  iconPosition?: 'start' | 'end';
}

const sizeClasses = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
  icon: 'h-8 w-8 p-0',
  'icon-sm': 'h-7 w-7 p-0',
  'icon-md': 'h-8 w-8 p-0',
};

const variantClasses = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover active:bg-accent/90',
  secondary: 'bg-surface text-text border border-border hover:bg-surface-elevated active:bg-border',
  ghost: 'bg-transparent text-text hover:bg-surface active:bg-border',
  danger: 'bg-danger text-text-inverse hover:bg-danger/90 active:bg-danger',
  'icon-only': 'bg-transparent text-text hover:bg-surface active:bg-border p-0',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled,
    children,
    className = '',
    icon,
    iconPosition,
    ...props
  }, ref) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        className={`
          inline-flex items-center justify-center gap-2
          font-semibold rounded-lg
          transition-colors duration-[var(--motion-fast)] ease-[var(--motion-ease)]
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg
          disabled:opacity-50 disabled:cursor-not-allowed
          ${sizeClasses[size]}
          ${variantClasses[variant]}
          ${className}
        `}
        disabled={isDisabled}
        aria-busy={loading}
        aria-disabled={isDisabled}
        {...props}
      >
        {loading && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        {!loading && icon && iconPosition === 'start' && <span className="flex-shrink-0">{icon}</span>}
        {!loading && children}
        {!loading && icon && iconPosition === 'end' && <span className="flex-shrink-0">{icon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';