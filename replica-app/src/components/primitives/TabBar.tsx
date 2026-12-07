'use client';

import { forwardRef, HTMLAttributes, ReactNode, ComponentType } from 'react';
import { Home, MessageSquare, Users, Compass, Settings, Bell, Plus } from 'lucide-react';

export type TabBarVariant = 'fixed' | 'scrollable';
export type TabBarIcon = ReactNode | ComponentType<{ className?: string }>;
export type TabBarItem = {
  id: string;
  label: string;
  icon: TabBarIcon;
  badge?: number;
  href?: string;
  onClick?: () => void;
};

export interface TabBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  variant?: TabBarVariant;
  items: TabBarItem[];
  activeItem: string;
  onChange: (id: string) => void;
  className?: string;
}

const TabIcon = ({ icon, isActive, size = 24 }: { icon: TabBarIcon; isActive: boolean; size?: number }) => {
  const IconComponent =
    typeof icon === 'function' ? (icon as ComponentType<{ className?: string }>) : null;
  return (
    <div
      className={`
        flex items-center justify-center
        transition-all duration-[var(--motion-fast)]
        ${isActive ? 'scale-110 text-accent' : 'text-text-muted'}
      `}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {IconComponent ? (
        <IconComponent className="h-full w-full" />
      ) : (
        (icon as ReactNode)
      )}
    </div>
  );
};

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