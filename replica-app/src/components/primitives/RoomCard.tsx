'use client';

import { forwardRef, ReactNode, HTMLAttributes } from 'react';
import { Image } from 'next/image';
import { Mic, Users, Lock, TrendingUp } from 'lucide-react';
import { Avatar } from './Avatar';
import { Chip } from './Chip';
import { Skeleton } from './Skeleton';

export type RoomCardVariant = 'default' | 'featured';

export interface RoomCardProps extends HTMLAttributes<HTMLArticleElement> {
  variant?: RoomCardVariant;
  coverUrl?: string;
  title: string;
  hostName: string;
  hostAvatar?: string;
  listenerCount: number;
  tags: string[];
  isLive?: boolean;
  isPrivate?: boolean;
  isFriendsOnly?: boolean;
  onClick?: () => void;
  className?: string;
}

const variantClasses = {
  default: 'w-72 sm:w-80 flex-shrink-0',
  featured: 'w-full',
};

const aspectRatios = {
  default: 'aspect-[4/5]',
  featured: 'aspect-video',
};

export const RoomCard = forwardRef<HTMLArticleElement, RoomCardProps>(
  (
    {
      variant = 'default',
      coverUrl,
      title,
      hostName,
      hostAvatar,
      listenerCount,
      tags,
      isLive = false,
      isPrivate = false,
      isFriendsOnly = false,
      onClick,
      className = '',
      ...props
    },
    ref
  ) => {
    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick?.();
      }
    };

    const tabIndex = onClick ? 0 : undefined;
    const role = onClick ? 'button' : 'article';

    return (
      <article
        ref={ref}
        role={role}
        tabIndex={tabIndex}
        onClick={onClick}
        onKeyDown={handleKeyDown}
        aria-label={`Room: ${title}, ${listenerCount} listeners${isLive ? ', live' : ''}${tags.length ? `, ${tags.join(', ')}` : ''}`}
        className={`
          group relative bg-surface rounded-xl overflow-hidden shadow-card
          transition-all duration-[var(--motion-fast)]
          ${variantClasses[variant]}
          ${aspectRatios[variant]}
          ${onClick ? 'cursor-pointer hover:shadow-pop active:scale-[0.98]' : ''}
          ${className}
        `}
        {...props}
      >
        <div className="relative w-full h-full">
          {coverUrl ? (
            <Image
              src={coverUrl}
              alt=""
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes={variant === 'featured' ? '100vw' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'}
            />
          ) : (
            <div className="w-full h-full bg-surface-elevated flex items-center justify-center">
              <Mic className="h-12 w-12 text-text-muted" aria-hidden="true" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" aria-hidden="true" />

          {isLive && (
            <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2 py-1 bg-black/70 backdrop-blur-sm rounded-full">
              <span className="w-2 h-2 bg-danger rounded-full animate-pulse" aria-hidden="true" />
              <span className="text-xs font-medium text-white">Live</span>
            </div>
          )}

          <div className="absolute top-3 right-3 flex items-center gap-1">
            {isPrivate && (
              <Chip variant="status" size="sm" className="bg-warning-soft text-warning">
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>Private</span>
              </Chip>
            )}
            {isFriendsOnly && (
              <Chip variant="status" size="sm" className="bg-success-soft text-success">
                <Users className="h-3 w-3" aria-hidden="true" />
                <span>Friends</span>
              </Chip>
            )}
          </div>

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar
                src={hostAvatar}
                fallback={hostName}
                size="small"
                className="ring-2 ring-white"
              />
              <span className="text-sm font-medium text-white truncate max-w-[120px]">{hostName}</span>
            </div>
            <div className="flex items-center gap-1.5 text-white/90 text-sm">
              <span className="flex items-center gap-1">
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                {listenerCount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="p-3 space-y-2">
          <h3 className="font-semibold text-text truncate">{title}</h3>
          <div className="flex flex-wrap gap-1.5" aria-label={`Tags: ${tags.join(', ')}`}>
            {tags.slice(0, 3).map((tag) => (
              <Chip key={tag} variant="filter" size="sm">
                {tag}
              </Chip>
            ))}
            {tags.length > 3 && (
              <Chip variant="filter" size="sm" className="text-text-muted">
                +{tags.length - 3}
              </Chip>
            )}
          </div>
        </div>
      </article>
    );
  }
);

RoomCard.displayName = 'RoomCard';

export interface RoomCardSkeletonProps {
  variant?: RoomCardVariant;
  className?: string;
}

export function RoomCardSkeleton({ variant = 'default', className = '' }: RoomCardSkeletonProps) {
  return (
    <Skeleton
      variant={variant === 'featured' ? 'card' : 'grid'}
      animation="shimmer"
      className={`${variantClasses[variant]} ${aspectRatios[variant]} ${className}`}
      aria-label="Loading room card"
    />
  );
}