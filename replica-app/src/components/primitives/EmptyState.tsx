'use client';

import { forwardRef, HTMLAttributes, ReactNode } from 'react';
import { Button } from './Button';

export type EmptyStateVariant = 'illustration' | 'with-action' | 'simple';

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  variant?: EmptyStateVariant;
  title: string;
  description?: string;
  action?: ReactNode | { label: string; onClick: () => void };
  actionLabel?: string;
  onAction?: () => void;
  illustration?: ReactNode;
  className?: string;
}

const variantClasses = {
  illustration: 'py-12',
  'with-action': 'py-10',
  simple: 'py-8',
};

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ variant = 'illustration', title, description, action, actionLabel, onAction, illustration, className = '', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`
          flex flex-col items-center justify-center text-center
          w-full
          ${variantClasses[variant]}
          ${className}
        `}
        {...props}
      >
        {illustration && (
          <div className="mb-6 text-text-muted/50 flex-shrink-0" aria-hidden="true">
            {illustration}
          </div>
        )}
        <h2 className="text-xl font-semibold text-text mb-2">{title}</h2>
        {description && (
          <p className="text-sm text-text-muted max-w-xs mx-auto mb-6 leading-relaxed">
            {description}
          </p>
        )}
        {action ? (
          typeof action === 'object' && 'label' in action && 'onClick' in action ? (
            <div className="w-full max-xs">
              <Button variant="primary" size="md" onClick={action.onClick}>
                {action.label}
              </Button>
            </div>
          ) : (
            <div className="w-full max-xs">{action}</div>
          )
        ) : actionLabel && onAction ? (
          <div className="w-full max-xs">
            <Button variant="primary" size="md" onClick={onAction}>
              {actionLabel}
            </Button>
          </div>
        ) : null}
      </div>
    );
  }
);

EmptyState.displayName = 'EmptyState';

export interface EmptyStateIllustrationProps {
  type: 'rooms' | 'chat' | 'notifications' | 'friends' | 'gifts' | 'search' | 'profile' | 'generic';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function EmptyStateIllustration({ type, size = 'md', className = '' }: EmptyStateIllustrationProps) {
  const sizeClasses = {
    sm: 'h-20 w-20',
    md: 'h-32 w-32',
    lg: 'h-40 w-40',
  };

  const illustrations: Record<EmptyStateIllustrationProps['type'], JSX.Element> = {
    rooms: (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={sizeClasses[size]}
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="1.5" strokeDasharray="8 4" />
        <path d="M32 16v16M32 48v-16M16 32h16M48 32h-16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="32" r="8" fill="currentColor" opacity="0.3" />
      </svg>
    ),
    chat: (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={sizeClasses[size]}
        aria-hidden="true"
      >
        <path d="M8 44c0-6.6 5.4-12 12-12h28c6.6 0 12 5.4 12 12v4H8v-4z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M16 32h8M32 32h8M40 32h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M48 28l-8 8 8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    notifications: (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={sizeClasses[size]}
        aria-hidden="true"
      >
        <path d="M32 8L10 22v28a4 4 0 0 0 4 4h36a4 4 0 0 0 4-4V22L32 8z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M32 18v16M32 42v-16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="32" r="4" fill="currentColor" opacity="0.3" />
      </svg>
    ),
    friends: (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={sizeClasses[size]}
        aria-hidden="true"
      >
        <circle cx="22" cy="20" r="10" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 36c0-6.6 5.4-12 12-12s12 5.4 12 12" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="42" cy="20" r="10" stroke="currentColor" strokeWidth="1.5" />
        <path d="M32 36c0-6.6 5.4-12 12-12s12 5.4 12 12" stroke="currentColor" strokeWidth="1.5" />
        <line x1="32" y1="20" x2="32" y2="36" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 2" />
      </svg>
    ),
    gifts: (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={sizeClasses[size]}
        aria-hidden="true"
      >
        <path d="M20 28h24v24H20V28z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M32 12v16M20 28l6-6 6 6 6-6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M32 28v20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="32" cy="48" r="4" fill="currentColor" />
      </svg>
    ),
    search: (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={sizeClasses[size]}
        aria-hidden="true"
      >
        <circle cx="26" cy="26" r="14" stroke="currentColor" strokeWidth="1.5" />
        <line x1="42" y1="42" x2="54" y2="54" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M26 18v8M26 42v-8M18 26h8M42 26h-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    profile: (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={sizeClasses[size]}
        aria-hidden="true"
      >
        <circle cx="32" cy="20" r="12" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 52c0-13.2 10.8-24 24-24s24 10.8 24 24" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="32" cy="44" r="4" fill="currentColor" opacity="0.3" />
      </svg>
    ),
    generic: (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={sizeClasses[size]}
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="1.5" strokeDasharray="8 4" />
        <path d="M32 24v8M32 40v-8M24 32h8M40 32h-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  };

  return (
    <div className={className} aria-hidden="true">
      {illustrations[type]}
    </div>
  );
}

export function EmptyStateWithAction({
  type = 'generic',
  title,
  description,
  actionLabel,
  onAction,
  size = 'md',
  variant = 'illustration',
  className = '',
}: {
  type?: EmptyStateIllustrationProps['type'];
  title: string;
  description?: string;
  actionLabel: string;
  onAction: () => void;
  size?: 'sm' | 'md' | 'lg';
  variant?: EmptyStateVariant;
  className?: string;
}) {
  return (
    <EmptyState variant={variant} title={title} description={description} className={className}>
      <EmptyStateIllustration type={type} size={size} />
      <Button variant="primary" size="md" onClick={onAction}>
        {actionLabel}
      </Button>
    </EmptyState>
  );
}