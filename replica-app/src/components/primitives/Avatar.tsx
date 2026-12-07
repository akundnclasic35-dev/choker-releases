'use client';

import { forwardRef, ImgHTMLAttributes, ReactNode } from 'react';

export interface AvatarProps extends ImgHTMLAttributes<HTMLImageElement> {
  name?: string;
  fallback?: string;
  size?: 'xs' | 'small' | 'medium' | 'large' | 'xl' | 'xlarge';
  src?: string;
  status?: 'online' | 'offline' | 'busy' | 'live' | 'recording' | 'speaking' | 'muted';
  statusPosition?: 'bottom-right' | 'top-right';
  border?: boolean;
}

const sizeClasses = {
  xs: 'h-6 w-6 text-[10px]',
  small: 'h-8 w-8 text-xs',
  medium: 'h-10 w-10 text-sm',
  large: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
  xlarge: 'h-20 w-20 text-xl',
};

const statusSizeClasses = {
  xs: 'h-1.5 w-1.5',
  small: 'h-2 w-2',
  medium: 'h-2.5 w-2.5',
  large: 'h-3 w-3',
  xl: 'h-4 w-4',
  xlarge: 'h-4 w-4',
};

const statusColor = {
  online: 'bg-success',
  offline: 'bg-border',
  live: 'bg-danger animate-pulse',
  recording: 'bg-warning animate-pulse',
  busy: 'bg-warning animate-pulse',
  speaking: 'bg-accent',
  muted: 'bg-text-muted',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getColorFromName(name: string): string {
  const colors = [
    'bg-red-500',
    'bg-orange-500',
    'bg-amber-500',
    'bg-green-500',
    'bg-emerald-500',
    'bg-teal-500',
    'bg-cyan-500',
    'bg-sky-500',
    'bg-blue-500',
    'bg-indigo-500',
    'bg-violet-500',
    'bg-purple-500',
    'bg-fuchsia-500',
    'bg-pink-500',
    'bg-rose-500',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ name, fallback, size = 'medium', src, status, statusPosition = 'bottom-right', border = false, className = '', alt, ...props }, ref) => {
    const displayName = name ?? fallback;
    const initials = displayName ? getInitials(displayName) : '?';
    const bgColor = displayName ? getColorFromName(displayName) : 'bg-muted';
    const hasImage = Boolean(src);

    return (
      <div
        ref={ref}
        className={`
          relative inline-flex shrink-0
          ${sizeClasses[size]}
          ${border ? 'ring-2 ring-bg' : ''}
          ${className}
        `}
        {...props}
      >
        {hasImage ? (
          <img
            src={src}
            alt={alt || name || 'Avatar'}
            className="h-full w-full rounded-full object-cover"
            loading="lazy"
          />
        ) : (
          <div
            className={`
              h-full w-full rounded-full
              flex items-center justify-center
              font-semibold text-on-accent
              ${bgColor}
            `}
            aria-label={name || 'User avatar'}
          >
            {initials}
          </div>
        )}
        {status && (
          <span
            className={`
              absolute rounded-full ring-2 ring-bg
              ${statusSizeClasses[size]}
              ${statusColor[status]}
              ${statusPosition === 'bottom-right' ? 'bottom-0 right-0' : 'top-0 right-0'}
            `}
            aria-label={`Status: ${status}`}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

export interface AvatarGroupProps {
  avatars: Array<{ name?: string; src?: string; size?: 'small' | 'medium' | 'large' }>;
  max?: number;
  size?: 'small' | 'medium' | 'large' | 'xl';
  className?: string;
}

export function AvatarGroup({ avatars, max = 5, size = 'medium', className = '' }: AvatarGroupProps) {
  const visible = avatars.slice(0, max);
  const remaining = avatars.length - max;

  return (
    <div className={`
      flex -space-x-2
      ${className}
    `} role="group" aria-label={`${avatars.length} participants`}>
      {visible.map((avatar, index) => (
        <Avatar
          key={index}
          name={avatar.name}
          src={avatar.src}
          size={size}
          border
        />
      ))}
      {remaining > 0 && (
        <div
          className={`
            ${sizeClasses[size]}
            rounded-full
            bg-surface
            border-2 border-bg
            flex items-center justify-center
            text-xs font-medium text-muted
          `}
          aria-label={`${remaining} more participants`}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}