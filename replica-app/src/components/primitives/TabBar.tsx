'use client';

import { forwardRef, HTMLAttributes, ReactNode } from 'react';
import { Home, MessageSquare, Users, Compass, Settings, Bell, Plus } from 'lucide-react';

export type TabBarVariant = 'fixed' | 'scrollable';
export type TabBarItem = {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: number;
  href?: string;
  onClick?: () => void;
};

export interface TabBarProps extends HTMLAttributes<HTMLDivElement> {
  variant?: TabBarVariant;
  items: TabBarItem[];
  activeItem: string;
  onChange: (id: string) => void;
  className?: string;
}

const TabIcon = ({ icon, isActive, size = 24 }: { icon: ReactNode; isActive: boolean; size?: number }) => (
  <div
    className={`
      flex items-center justify-center
      transition-all duration-[var(--motion-fast)]
      ${isActive ? 'scale-110 text-accent' : 'text-text-muted'}
    `}
    style={{ width: size, height: size }}
    aria-hidden="true"
  >
    {typeof icon === 'function' ? icon({ className: `h-${size / 4} w-${size / 4}` }) : icon}
  </div>
);

export const TabBar = forwardRef<HTMLDivElement, TabBarProps>(
  ({ variant = 'fixed', items, activeItem, onChange, className = '', ...props }, ref) => {
    const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
      let newIndex = index;
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          newIndex = (index - 1 + items.length) % items.length;
          break;
        case 'ArrowRight':
          e.preventDefault();
          newIndex = (index + 1) % items.length;
          break;
        case 'Home':
          e.preventDefault();
          newIndex = 0;
          break;
        case 'End':
          e.preventDefault();
          newIndex = items.length - 1;
          break;
        default:
          return;
      }
      onChange(items[newIndex].id);
    };

    return (
      <div
        ref={ref}
        role="tablist"
        aria-label="Main navigation"
        className={`
          fixed bottom-0 left-0 right-0 z-40
          h-[var(--layout-tab-bar-height)]
          bg-surface border-t border-border
          flex items-center justify-around
          ${variant === 'scrollable' ? 'overflow-x-auto scroll-snap-x gap-2 px-3' : ''}
          ${className}
          safe-area-inset-bottom
        `}
        {...props}
      >
        {items.map((item, index) => {
          const isActive = item.id === activeItem;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${item.id}`}
              id={`tab-${item.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(item.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`
                flex flex-col items-center justify-center gap-1
                min-w-[60px] sm:min-w-0 flex-1
                ${variant === 'scrollable' ? 'shrink-0 snap-start px-3' : ''}
                py-2
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg
                rounded-lg
                transition-colors
                touch-none
              `}
            >
              <div className="relative flex items-center justify-center">
                <TabIcon icon={item.icon} isActive={isActive} />
                {item.badge && item.badge > 0 && (
                  <span
                    className={`
                      absolute -top-1 -right-1 min-w-5 h-5
                      bg-danger text-on-accent
                      text-[10px] font-semibold
                      rounded-full flex items-center justify-center
                      px-1
                      animate-pulse-subtle
                    `}
                    aria-label={`${item.badge} notifications`}
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span
                className={`
                  text-xs font-medium
                  ${isActive ? 'text-accent' : 'text-text-muted'}
                  transition-colors
                  whitespace-nowrap
                `}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    );
  }
);

TabBar.displayName = 'TabBar';

export const defaultTabBarItems: TabBarItem[] = [
  { id: 'home', label: 'Home', icon: <Home className="h-6 w-6" /> },
  { id: 'rooms', label: 'Rooms', icon: <Users className="h-6 w-6" /> },
  { id: 'discover', label: 'Discover', icon: <Compass className="h-6 w-6" /> },
  { id: 'chat', label: 'Chat', icon: <MessageSquare className="h-6 w-6" /> },
  { id: 'profile', label: 'Profile', icon: <Settings className="h-6 w-6" /> },
];

export interface NavBarProps extends HTMLAttributes<HTMLHeaderElement> {
  variant?: 'top' | 'bottom';
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  leftAction?: ReactNode;
  rightAction?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export const NavBar = forwardRef<HTMLHeaderElement, NavBarProps>(
  (
    {
      variant = 'top',
      title,
      showBack = false,
      onBack,
      leftAction,
      rightAction,
      children,
      className = '',
      ...props
    },
    ref
  ) => {
    if (variant === 'bottom') {
      return (
        <div
          ref={ref}
          role="navigation"
          aria-label="Bottom navigation"
          className={`
            fixed bottom-0 left-0 right-0 z-40
            h-[var(--layout-tab-bar-height)]
            bg-surface border-t border-border
            flex items-center justify-between px-4
            safe-area-inset-bottom
            ${className}
          `}
          {...props}
        >
          {children}
        </div>
      );
    }

    return (
      <header
        ref={ref}
        role="banner"
        className={`
          fixed top-0 left-0 right-0 z-40
          h-[var(--layout-header-height)]
          bg-surface border-b border-border
          flex items-center justify-between px-4
          transition-shadow duration-[var(--motion-fast)]
          ${className}
        `}
        {...props}
      >
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="Back"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          {leftAction && <div className="flex-shrink-0">{leftAction}</div>}
          {title && <h1 className="text-base font-semibold text-text truncate">{title}</h1>}
        </div>
        <div className="flex items-center gap-2">
          {rightAction && <div className="flex-shrink-0">{rightAction}</div>}
          {children && <div className="flex items-center gap-2">{children}</div>}
        </div>
      </header>
    );
  }
);

NavBar.displayName = 'NavBar';

export function CreateRoomButton({ onClick, className = '' }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        fixed bottom-20 right-4 z-30
        h-12 w-12 rounded-full
        bg-accent text-on-accent
        shadow-pop hover:shadow-lg
        flex items-center justify-center
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg
        transition-all duration-[var(--motion-fast)]
        animate-fab-in
        ${className}
      `}
      aria-label="Create room"
    >
      <Plus className="h-6 w-6" aria-hidden="true" />
    </button>
  );
}