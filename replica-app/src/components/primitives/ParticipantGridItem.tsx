'use client';

import { forwardRef, HTMLAttributes } from 'react';
import Image from 'next/image';
import { Mic, MicOff, Settings, X, MoreVertical, Crown, Shield } from 'lucide-react';
import { Avatar } from './Avatar';
import { Button } from './Button';

export type ParticipantRole = 'host' | 'co-host' | 'speaker' | 'listener';
export type ParticipantGridItemSize = 'sm' | 'md' | 'lg';

export interface ParticipantGridItemProps extends HTMLAttributes<HTMLDivElement> {
  user?: { id?: string; name?: string; nickname?: string; avatar_url?: string; avatar?: string; role?: ParticipantRole };
  name?: string;
  avatar?: string;
  role?: ParticipantRole;
  isMuted?: boolean;
  isSpeaking?: boolean;
  isCurrentUser?: boolean;
  isHost?: boolean;
  isSelf?: boolean;
  isHandRaised?: boolean;
  size?: ParticipantGridItemSize;
  onMuteToggle?: () => void;
  onRemove?: () => void;
  onSettings?: () => void;
  showActions?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'w-20 h-20',
  md: 'w-28 h-28',
  lg: 'w-32 h-32',
};

const avatarSizes = {
  sm: 'small' as const,
  md: 'medium' as const,
  lg: 'large' as const,
};

const roleIcons = {
  host: Crown,
  'co-host': Shield,
  speaker: Mic,
  listener: null,
};

const roleLabels = {
  host: 'Host',
  'co-host': 'Co-host',
  speaker: 'Speaker',
  listener: 'Listener',
};

export const ParticipantGridItem = forwardRef<HTMLDivElement, ParticipantGridItemProps>(
  (
    {
      user,
      name,
      avatar,
      role = 'listener',
      isMuted = false,
      isSpeaking = false,
      isCurrentUser = false,
      isHost = false,
      isSelf = false,
      isHandRaised = false,
      size = 'md',
      onMuteToggle,
      onRemove,
      onSettings,
      showActions = false,
      className = '',
      ...props
    },
    ref
  ) => {
    const resolvedName = name ?? user?.name ?? user?.nickname;
    const resolvedAvatar = avatar ?? user?.avatar ?? user?.avatar_url;
    const roleFromUser = role ?? user?.role ?? 'listener';
    const isCurrentUserResolved = isCurrentUser || isSelf;
    const isHostResolved = isHost || roleFromUser === 'host' || roleFromUser === 'co-host';
    const RoleIcon = roleIcons[roleFromUser as keyof typeof roleIcons];
    const avatarSize = avatarSizes[size];
    const itemSize = sizeClasses[size];

    return (
      <div
        ref={ref}
        className={`
          relative flex flex-col items-center
          ${itemSize}
          ${className}
        `}
        {...props}
      >
        <div className="relative">
          <Avatar
            src={resolvedAvatar}
            fallback={resolvedName}
            size={avatarSize}
            status={isSpeaking ? 'speaking' : isMuted ? 'muted' : undefined}
            className={`
              ring-2 ring-white dark:ring-bg
              transition-all duration-[var(--motion-fast)]
              ${isSpeaking ? 'ring-accent shadow-[0_0_0_2px_var(--color-accent)] animate-pulse-subtle' : ''}
              ${isMuted ? 'grayscale' : ''}
            `}
          />

          {roleFromUser !== 'listener' && RoleIcon && (
            <div
              className={`
                absolute -bottom-1 -right-1
                w-5 h-5 rounded-full bg-surface
                flex items-center justify-center
                border-2 border-white dark:border-bg
              `}
              aria-label={`${roleLabels[roleFromUser]} badge`}
            >
              <RoleIcon className="h-3 w-3 text-accent" aria-hidden="true" />
            </div>
          )}

          {isHandRaised && (
            <div
              className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-warning flex items-center justify-center border-2 border-white dark:border-bg animate-bounce-subtle"
              aria-label="Hand raised"
            >
              <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
                <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v10" />
                <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
              </svg>
            </div>
          )}

          {isCurrentUserResolved && (
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-accent text-on-accent text-xs font-medium rounded-full">
              You
            </div>
          )}
        </div>

        <div className="mt-2 text-center w-full px-1">
          <p className="font-medium text-text truncate" title={resolvedName}>{resolvedName}</p>
          {roleFromUser !== 'listener' && (
            <p className="text-xs text-text-muted truncate capitalize">{roleLabels[roleFromUser]}</p>
          )}
        </div>

        {showActions && !isCurrentUserResolved && (
          <div className="mt-2 flex items-center gap-1 w-full justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            {!isMuted && onMuteToggle && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onMuteToggle}
                aria-label={`Mute ${name}`}
                className="text-warning hover:bg-warning-soft"
              >
                <MicOff className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
            {isMuted && onMuteToggle && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onMuteToggle}
                aria-label={`Unmute ${name}`}
                className="text-success hover:bg-success-soft"
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
            {onSettings && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onSettings}
                aria-label={`Settings for ${name}`}
                className="text-text-muted hover:bg-surface-elevated"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
            {onRemove && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onRemove}
                aria-label={`Remove ${name}`}
                className="text-danger hover:bg-danger-soft"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        )}
      </div>
    );
  }
);

ParticipantGridItem.displayName = 'ParticipantGridItem';

export interface ParticipantGridItemSkeletonProps {
  size?: ParticipantGridItemSize;
  className?: string;
}

export function ParticipantGridItemSkeleton({ size = 'md', className = '' }: ParticipantGridItemSkeletonProps) {
  return (
    <div className={`flex flex-col items-center ${sizeClasses[size]} ${className}`} aria-label="Loading participant">
      <div className="relative">
        <div className={`${sizeClasses[size]} rounded-full bg-surface-elevated animate-pulse`} aria-hidden="true" />
        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-surface border-2 border-white dark:border-bg animate-pulse" aria-hidden="true" />
      </div>
      <div className="mt-2 text-center w-full px-1">
        <div className="h-4 w-16 bg-surface-elevated rounded animate-pulse mx-auto" aria-hidden="true" />
        <div className="h-3 w-20 bg-surface-elevated rounded animate-pulse mx-auto mt-1" aria-hidden="true" />
      </div>
    </div>
  );
}