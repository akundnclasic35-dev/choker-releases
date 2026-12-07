'use client';

import { forwardRef, HTMLAttributes } from 'react';

export type SkeletonVariant = 'card' | 'list' | 'grid' | 'avatar' | 'text' | 'button' | 'input';

const variantClasses: Record<SkeletonVariant, string> = {
  card: 'rounded-xl',
  list: 'rounded-lg h-16',
  grid: 'rounded-lg aspect-square',
  avatar: 'rounded-full',
  text: 'rounded h-4',
  button: 'rounded-lg h-10 w-24',
  input: 'rounded-lg h-10',
};

const variantWidths: Record<SkeletonVariant, string> = {
  card: 'w-full',
  list: 'w-full',
  grid: 'w-full',
  avatar: '',
  text: 'w-3/4',
  button: '',
  input: 'w-full',
};

const variantHeights: Record<SkeletonVariant, string> = {
  card: 'h-48',
  list: '',
  grid: '',
  avatar: '',
  text: '',
  button: '',
  input: '',
};

export interface SkeletonProps extends Omit<HTMLAttributes<HTMLDivElement>, 'size'> {
  variant: SkeletonVariant;
  animation?: 'pulse' | 'shimmer';
  width?: string;
  height?: string;
  count?: number;
  size?: string;
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  ({ variant = 'card', animation = 'pulse', width, height, count = 1, className = '', ...props }, ref) => {
    const baseClasses = `
      bg-surface-elevated
      ${animation === 'pulse' ? 'animate-pulse' : 'animate-shimmer'}
      ${variantClasses[variant]}
      ${variantWidths[variant]}
      ${variantHeights[variant]}
      ${width ? `w-[${width}]` : ''}
      ${height ? `h-[${height}]` : ''}
      ${className}
    `;

    const items = Array.from({ length: count }, (_, i) => (
      <div key={i} ref={i === 0 ? ref : undefined} className={baseClasses} {...props} aria-hidden="true" />
    ));

    return <>{items}</>;
  }
);

Skeleton.displayName = 'Skeleton';

export interface SkeletonCardProps {
  lines?: number;
  avatar?: boolean;
  image?: boolean;
  className?: string;
}

export function SkeletonCard({ lines = 3, avatar = true, image = true, className = '' }: SkeletonCardProps) {
  return (
    <div className={`bg-surface rounded-xl shadow-card p-4 space-y-3 ${className}`} aria-hidden="true" role="status" aria-label="Loading room card">
      {image && (
        <Skeleton variant="grid" animation="shimmer" className="aspect-video" />
      )}
      <div className="flex items-start gap-3">
        {avatar && <Skeleton variant="avatar" size="medium" animation="shimmer" />}
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" width="60%" animation="shimmer" />
          <Skeleton variant="text" width="40%" animation="shimmer" />
          {Array.from({ length: Math.max(0, lines - 2) }, (_, i) => (
            <Skeleton key={i} variant="text" width="80%" animation="shimmer" />
          ))}
        </div>
      </div>
    </div>
  );
}

export interface SkeletonListProps {
  items?: number;
  avatar?: boolean;
  lines?: number;
  className?: string;
}

export function SkeletonList({ items = 5, avatar = true, lines = 2, className = '' }: SkeletonListProps) {
  return (
    <div className={`space-y-3 ${className}`} aria-hidden="true" role="status" aria-label="Loading list">
      {Array.from({ length: items }, (_, i) => (
        <div key={i} className="flex items-start gap-3">
          {avatar && <Skeleton variant="avatar" size="medium" animation="pulse" />}
          <div className="flex-1 space-y-1.5">
            <Skeleton variant="text" width="50%" animation="pulse" />
            {Array.from({ length: Math.max(0, lines - 1) }, (_, j) => (
              <Skeleton key={j} variant="text" width="70%" animation="pulse" />
            ))}
          </div>
          <Skeleton variant="text" width="15%" animation="pulse" />
        </div>
      ))}
    </div>
  );
}

export interface SkeletonGridProps {
  items?: number;
  className?: string;
}

export function SkeletonGrid({ items = 6, className = '' }: SkeletonGridProps) {
  return (
    <div className={`grid grid-cols-2 sm:grid-cols-3 gap-4 ${className}`} aria-hidden="true" role="status" aria-label="Loading grid">
      {Array.from({ length: items }, (_, i) => (
        <Skeleton key={i} variant="grid" animation="shimmer" />
      ))}
    </div>
  );
}

export interface SkeletonAvatarProps {
  size?: 'small' | 'medium' | 'large' | 'xl';
  animation?: 'pulse' | 'shimmer';
  className?: string;
}

export function SkeletonAvatar({ size = 'medium', animation = 'pulse', className = '' }: SkeletonAvatarProps) {
  const sizeClasses = {
    small: 'h-8 w-8',
    medium: 'h-10 w-10',
    large: 'h-12 w-12',
    xl: 'h-16 w-16',
  };

  return (
    <div
      className={`
        ${sizeClasses[size]}
        rounded-full
        bg-surface-elevated
        ${animation === 'pulse' ? 'animate-pulse' : 'animate-shimmer'}
        ${className}
      `}
      aria-hidden="true"
    />
  );
}