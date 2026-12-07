'use client';

import { forwardRef, ReactNode, HTMLAttributes, useState } from 'react';
import { ChevronRight, Check, MoreHorizontal, Bell, Flag, Trash2, Edit, Copy, Share2 } from 'lucide-react';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { Chip } from './Chip';

export type ListItemVariant = 'default' | 'chat' | 'room' | 'user' | 'notification' | 'settings';
export type ListItemSize = 'sm' | 'md' | 'lg';

export interface ListItemAction {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  variant?: 'default' | 'destructive';
  disabled?: boolean;
}

export interface ListItemProps extends HTMLAttributes<HTMLDivElement> {
  variant?: ListItemVariant;
  size?: ListItemSize;
  leading?: ReactNode;
  leadingAvatar?: {
    src?: string;
    fallback: string;
    status?: 'online' | 'offline' | 'busy' | 'speaking' | 'muted';
  };
  avatar?: string;
  avatarFallback?: string;
  title: string;
  subtitle?: string;
  description?: string;
  trailing?: ReactNode;
  trailingIcon?: ReactNode;
  badge?: string | number;
  badgeVariant?: 'default' | 'success' | 'warning' | 'danger' | 'primary';
  actions?: ListItemAction[];
  showChevron?: boolean;
  time?: string;
  unread?: boolean;
  onClick?: () => void;
  isSelected?: boolean;
  isLoading?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'px-3 py-2',
  md: 'px-4 py-3',
  lg: 'px-4 py-4',
};

const variantStyles = {
  default: 'bg-surface hover:bg-surface-elevated',
  chat: 'bg-surface hover:bg-surface-elevated border-b border-border/50 last:border-0',
  room: 'bg-surface hover:bg-surface-elevated',
  user: 'bg-surface hover:bg-surface-elevated',
  notification: 'bg-surface hover:bg-surface-elevated border-l-4 border-transparent',
  settings: 'bg-transparent hover:bg-surface-elevated',
};

const notificationBorderColors = {
  default: 'border-border',
  unread: 'border-primary',
  important: 'border-warning',
  read: 'border-transparent',
};

export const ListItem = forwardRef<HTMLDivElement, ListItemProps>(
  (
    {
      variant = 'default',
      size = 'md',
      leading,
      leadingAvatar,
      avatar,
      avatarFallback,
      title,
      subtitle,
      description,
      trailing,
      trailingIcon,
      badge,
      badgeVariant = 'default',
      actions,
      showChevron = false,
      onClick,
      isSelected = false,
      isLoading = false,
      className = '',
      ...props
    },
    ref
  ) => {
    const [showActions, setShowActions] = useState(false);

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick?.();
      }
    };

    const tabIndex = onClick ? 0 : undefined;
    const role = onClick ? 'button' : 'listitem';

    const badgeStyles = {
      default: 'bg-surface-elevated text-text-muted',
      success: 'bg-success-soft text-success',
      warning: 'bg-warning-soft text-warning',
      danger: 'bg-danger-soft text-danger',
      primary: 'bg-primary-soft text-primary',
    };

    const notificationVariant = variant === 'notification' ? (subtitle?.includes('unread') ? 'unread' : 'read') : 'default';

    return (
      <div
        ref={ref}
        role={role}
        tabIndex={tabIndex}
        onClick={onClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => actions && setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
        aria-selected={isSelected}
        aria-busy={isLoading}
        className={`
          relative flex items-center gap-3
          ${sizeClasses[size]}
          ${variantStyles[variant]}
          ${variant === 'notification' ? notificationBorderColors[notificationVariant as keyof typeof notificationBorderColors] : ''}
          ${isSelected ? 'ring-2 ring-accent/50' : ''}
          transition-colors duration-[var(--motion-fast)]
          rounded-lg
          ${onClick ? 'cursor-pointer' : ''}
          ${isLoading ? 'opacity-60 pointer-events-none' : ''}
          ${className}
        `}
        {...props}
      >
        {isLoading ? (
          <div className="flex-1 h-full bg-surface-elevated animate-pulse rounded" aria-hidden="true" />
        ) : (
          <>
            {(leading || leadingAvatar || avatar) && (
              <div className="flex-shrink-0 relative" aria-hidden={!avatar && !leadingAvatar}>
                {leadingAvatar ? (
                  <Avatar
                    src={leadingAvatar.src}
                    fallback={leadingAvatar.fallback}
                    size={size === 'sm' ? 'small' : size === 'md' ? 'medium' : 'large'}
                    status={leadingAvatar.status}
                    className="ring-2 ring-white dark:ring-bg"
                  />
                ) : avatar ? (
                  <Avatar
                    src={avatar}
                    fallback={avatarFallback}
                    size={size === 'sm' ? 'small' : size === 'md' ? 'medium' : 'large'}
                    className="ring-2 ring-white dark:ring-bg"
                  />
                ) : (
                  <div className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center">
                    {leading}
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 min-w-0 flex flex-col justify-center gap-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-medium text-text truncate flex-1">{title}</h4>
                {badge !== undefined && (
                  <Chip
                    variant="status"
                    size="sm"
                    className={badgeStyles[badgeVariant]}
                  >
                    {badge}
                  </Chip>
                )}
              </div>
              {subtitle && (
                <p className="text-sm text-text-muted truncate">{subtitle}</p>
              )}
              {description && (
                <p className="text-sm text-text-muted/80 truncate line-clamp-2">{description}</p>
              )}
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {trailing && <span className="text-sm text-text-muted whitespace-nowrap">{trailing}</span>}
              {trailingIcon && (
                <span className="text-text-muted flex-shrink-0" aria-hidden="true">
                  {trailingIcon}
                </span>
              )}
              {showChevron && (
                <ChevronRight className="h-5 w-5 text-text-muted flex-shrink-0" aria-hidden="true" />
              )}
              {actions && actions.length > 0 && showActions && (
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setShowActions(!showActions)}
                    aria-label="More actions"
                    aria-expanded={showActions}
                    className="text-text-muted hover:text-text hover:bg-surface-elevated"
                  >
                    <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
                  </Button>
                  {showActions && (
                    <div className="absolute right-0 top-full mt-1 z-20 w-36 bg-surface border border-border rounded-lg shadow-pop animate-fade-in">
                      {actions.map((action, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            action.onClick();
                            setShowActions(false);
                          }}
                          disabled={action.disabled}
                          className={`
                            w-full px-3 py-2 text-left text-sm
                            ${action.variant === 'destructive' ? 'text-danger hover:bg-danger-soft' : 'text-text hover:bg-surface-elevated'}
                            focus-visible:outline-none focus-visible:bg-surface-elevated
                            ${action.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                          `}
                        >
                          <span className="flex items-center gap-2">
                            {action.icon && <span className="h-4 w-4 flex-shrink-0" aria-hidden="true">{action.icon}</span>}
                            {action.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  }
);

ListItem.displayName = 'ListItem';

export function ListItemActions({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-1">{children}</div>;
}

export const ListItemActionComponents = {
  Edit: ({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) => (
    <button type="button" onClick={onClick} disabled={disabled} className="px-2 py-1 text-text-muted hover:text-text hover:bg-surface-elevated rounded transition-colors" aria-label="Edit">
      <Edit className="h-4 w-4" aria-hidden="true" />
    </button>
  ),
  Delete: ({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) => (
    <button type="button" onClick={onClick} disabled={disabled} className="px-2 py-1 text-danger hover:bg-danger-soft rounded transition-colors" aria-label="Delete">
      <Trash2 className="h-4 w-4" aria-hidden="true" />
    </button>
  ),
  Copy: ({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) => (
    <button type="button" onClick={onClick} disabled={disabled} className="px-2 py-1 text-text-muted hover:text-text hover:bg-surface-elevated rounded transition-colors" aria-label="Copy">
      <Copy className="h-4 w-4" aria-hidden="true" />
    </button>
  ),
  Share: ({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) => (
    <button type="button" onClick={onClick} disabled={disabled} className="px-2 py-1 text-text-muted hover:text-text hover:bg-surface-elevated rounded transition-colors" aria-label="Share">
      <Share2 className="h-4 w-4" aria-hidden="true" />
    </button>
  ),
  Mute: ({ onClick, disabled, isMuted }: { onClick: () => void; disabled?: boolean; isMuted: boolean }) => (
    <button type="button" onClick={onClick} disabled={disabled} className="px-2 py-1 text-text-muted hover:text-text hover:bg-surface-elevated rounded transition-colors" aria-label={isMuted ? 'Unmute' : 'Mute'}>
      <Bell className={`h-4 w-4 ${isMuted ? 'text-warning' : ''}`} aria-hidden="true" />
    </button>
  ),
  Flag: ({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) => (
    <button type="button" onClick={onClick} disabled={disabled} className="px-2 py-1 text-text-muted hover:text-warning hover:bg-warning-soft rounded transition-colors" aria-label="Flag">
      <Flag className="h-4 w-4" aria-hidden="true" />
    </button>
  ),
};

export interface ListItemSkeletonProps {
  variant?: ListItemVariant;
  size?: ListItemSize;
  showAvatar?: boolean;
  className?: string;
}

export function ListItemSkeleton({ variant = 'default', size = 'md', showAvatar = true, className = '' }: ListItemSkeletonProps) {
  return (
    <div className={`${sizeClasses[size]} ${variantStyles[variant]} rounded-lg ${className}`} aria-label="Loading list item">
      <div className="flex items-center gap-3">
        {showAvatar && (
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-surface-elevated animate-pulse flex-shrink-0" aria-hidden="true" />
        )}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="h-4 w-3/4 bg-surface-elevated animate-pulse rounded" aria-hidden="true" />
          <div className="h-3 w-1/2 bg-surface-elevated animate-pulse rounded" aria-hidden="true" />
          {variant !== 'settings' && <div className="h-3 w-2/3 bg-surface-elevated animate-pulse rounded" aria-hidden="true" />}
        </div>
        <div className="h-4 w-4 bg-surface-elevated animate-pulse rounded flex-shrink-0" aria-hidden="true" />
      </div>
    </div>
  );
}

export interface ListProps {
  items: ListItemProps[];
  onItemClick?: (item: ListItemProps) => void;
  className?: string;
  role?: 'list' | 'menu' | 'listbox';
  'aria-label'?: string;
}

export function List({ items, onItemClick, className = '', role = 'list', 'aria-label': ariaLabel }: ListProps) {
  return (
    <div
      role={role}
      aria-label={ariaLabel}
      className={`
        ${variantStyles.chat === 'bg-surface hover:bg-surface-elevated border-b border-border/50 last:border-0' ? 'divide-y divide-border/50' : ''}
        ${className}
      `}
    >
      {items.map((item, index) => (
        <ListItem
          key={item.title + index}
          {...item}
          onClick={() => onItemClick?.(item)}
        />
      ))}
    </div>
  );
}