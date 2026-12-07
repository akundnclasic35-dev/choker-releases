'use client';

import { forwardRef, HTMLAttributes, useState, ReactNode } from 'react';
import Image from 'next/image';
import { Heart, Star, Gift, Sparkles, Zap, Crown } from 'lucide-react';
import { Button } from './Button';
import { Skeleton } from './Skeleton';

export type GiftRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface GiftItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> {
  // Detailed format (used by gift shop)
  id?: string;
  name: string;
  emoji?: string;
  coinCost?: number;
  price?: number; // alias for coinCost
  rarity?: GiftRarity;
  animationUrl?: string;
  previewUrl?: string;
  icon?: ReactNode;
  isOwned?: boolean;
  ownedCount?: number;
  onSend?: (giftId: string) => void;
  onClick?: (giftId: string) => void;
  onPreview?: (giftId: string) => void;
  isSending?: boolean;
  disabled?: boolean;
  className?: string;
  // Simple format (used by modals)
  selected?: boolean;
  onSelect?: () => void;
}

const rarityStyles = {
  common: 'bg-surface-elevated border-border',
  rare: 'bg-primary-soft/30 border-primary/30',
  epic: 'bg-secondary-soft/30 border-secondary/30',
  legendary: 'bg-warning-soft/30 border-warning/30',
};

const rarityGlow = {
  common: '',
  rare: 'shadow-[0_0_8px_var(--color-primary)/20]',
  epic: 'shadow-[0_0_12px_var(--color-secondary)/30]',
  legendary: 'shadow-[0_0_16px_var(--color-warning)/40] animate-pulse-subtle',
};

const rarityIcons = {
  common: Gift,
  rare: Star,
  epic: Sparkles,
  legendary: Crown,
};

export const GiftItem = forwardRef<HTMLDivElement, GiftItemProps>(
  (
    {
      id,
      name,
      emoji,
      coinCost,
      price,
      rarity = 'common',
      animationUrl,
      previewUrl,
      icon,
      isOwned = false,
      ownedCount = 0,
      onSend,
      onClick,
      onPreview,
      isSending = false,
      disabled = false,
      className = '',
      selected = false,
      onSelect,
      ...props
    },
    ref
  ) => {
    // Support both detailed and simple formats
    const giftId = id ?? name.toLowerCase().replace(/\s+/g, '-');
    const cost = coinCost ?? price ?? 0;
    const displayEmoji = emoji ?? icon ?? '🎁';
    const [isHovered, setIsHovered] = useState(false);
    const [showPreview, setShowPreview] = useState(false);

    const RarityIcon = rarityIcons[rarity];

    const handleClick = () => {
      if (disabled || isSending) return;
      onClick?.(giftId);
      onSend?.(giftId);
      onSelect?.();
    };

    const handlePreviewClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (disabled) return;
      onPreview?.(giftId);
      setShowPreview(true);
      setTimeout(() => setShowPreview(false), 2000);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleClick();
      }
    };

    return (
      <div
        ref={ref}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label={`Gift: ${name}, ${cost} coins${isOwned ? `, owned ${ownedCount}x` : ''}`}
        aria-disabled={disabled || isSending}
        className={`
          group relative flex flex-col items-center p-3
          rounded-xl border-2 transition-all duration-[var(--motion-fast)]
          ${rarityStyles[rarity]}
          ${rarityGlow[rarity]}
          ${isHovered && !disabled && !isSending ? 'shadow-pop scale-[1.02] border-accent/50' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${isSending ? 'animate-pulse' : ''}
          ${selected ? 'ring-2 ring-accent ring-offset-2 ring-offset-bg' : ''}
          ${className}
        `}
        {...props}
      >
        <div className="relative mb-2">
          <div
            className={`
              w-20 h-20 rounded-xl flex items-center justify-center
              bg-gradient-to-br from-surface-elevated to-surface
              border border-border/50
              overflow-hidden
              ${isHovered && !disabled ? 'scale-110 transition-transform duration-[var(--motion-fast)]' : ''}
            `}
            aria-hidden="true"
          >
            {icon && !animationUrl && !previewUrl ? (
              <span className="text-4xl" aria-hidden="true">{icon}</span>
            ) : animationUrl && showPreview ? (
              <Image
                src={animationUrl}
                alt=""
                fill
                className="object-cover"
                priority
              />
            ) : previewUrl ? (
              <Image
                src={previewUrl}
                alt=""
                fill
                className="object-cover"
              />
            ) : (
              <span className="text-4xl" aria-hidden="true">{displayEmoji}</span>
            )}
          </div>

          <div className="absolute -top-1 -right-1 flex items-center gap-1">
            <RarityIcon className="h-4 w-4" style={rarityIconColors[rarity]} aria-hidden="true" />
            {isOwned && ownedCount > 0 && (
              <span className="bg-surface text-text-xs font-bold px-1.5 py-0.5 rounded-full text-[10px]">
                x{ownedCount}
              </span>
            )}
          </div>

          {isSending && (
            <div className="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center">
              <div className="flex flex-col items-center gap-2 text-white">
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
                <span className="text-xs font-medium">Sending...</span>
              </div>
            </div>
          )}
        </div>

        <div className="w-full text-center space-y-1">
          <h4 className="font-semibold text-text truncate">{name}</h4>
          <div className="flex items-center justify-center gap-1.5 text-text-muted text-sm">
            <span className="flex items-center gap-1" aria-hidden="true">
              <CoinIcon className="h-3.5 w-3.5" />
              {cost.toLocaleString()}
            </span>
          </div>

          <p className="text-xs text-text-muted">{cost.toLocaleString()} coins</p>
        </div>

        {!disabled && !isSending && (
          <Button
            variant={isOwned ? 'secondary' : 'primary'}
            size="sm"
            className="w-full mt-2"
            onClick={handleClick}
            disabled={isSending}
            aria-label={isOwned ? `Send ${name} again` : `Send ${name} for ${cost} coins`}
          >
            {isOwned ? 'Send Again' : 'Send Gift'}
          </Button>
        )}

        {onPreview && !disabled && (
          <button
            type="button"
            onClick={handlePreviewClick}
            className="mt-1 w-full px-2 py-1 text-xs text-text-muted hover:text-text hover:bg-surface-elevated rounded-lg transition-colors"
            aria-label={`Preview ${name} animation`}
          >
            <span className="flex items-center justify-center gap-1">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Preview
            </span>
          </button>
        )}
      </div>
    );
  }
);

const rarityIconColors: Record<GiftRarity, React.CSSProperties> = {
  common: { color: 'var(--color-text-muted)' },
  rare: { color: 'var(--color-primary)' },
  epic: { color: 'var(--color-secondary)' },
  legendary: { color: 'var(--color-warning)' },
};

function CoinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" strokeWidth="1.5" />
      <path d="M12 6v12M6 12h12" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

GiftItem.displayName = 'GiftItem';

export interface GiftItemSkeletonProps {
  className?: string;
}

export function GiftItemSkeleton({ className = '' }: GiftItemSkeletonProps) {
  return (
    <Skeleton variant="card" animation="shimmer" className={className} aria-label="Loading gift" />
  );
}

export interface GiftGridProps {
  gifts: GiftItemProps[];
  onSend: (giftId: string) => void;
  onPreview?: (giftId: string) => void;
  className?: string;
}

export function GiftGrid({ gifts, onSend, onPreview, className = '' }: GiftGridProps) {
  return (
    <div
      className={`
        grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3
        ${className}
      `}
      role="list"
      aria-label="Available gifts"
    >
      {gifts.map((gift) => (
        <GiftItem
          key={gift.id}
          {...gift}
          onSend={onSend}
          onPreview={onPreview}
        />
      ))}
    </div>
  );
}