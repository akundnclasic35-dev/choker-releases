'use client';

import { forwardRef, ButtonHTMLAttributes, ReactNode } from 'react';
import { X } from 'lucide-react';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'filter' | 'category' | 'status';
  size?: 'sm' | 'md' | 'lg';
  selected?: boolean;
  status?: 'live' | 'private' | 'friends';
  removable?: boolean;
  onRemove?: () => void;
  children: ReactNode;
  icon?: ReactNode;
}

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-3 py-1 text-sm gap-1.5',
  lg: 'px-4 py-1.5 text-base gap-2',
};

const variantClasses = {
  filter: `
    bg-surface
    text-text
    border border-border
    hover:bg-surface-elevated
    active:bg-border
    data-[selected=true]:bg-accent
    data-[selected=true]:text-on-accent
    data-[selected=true]:border-accent
  `,
  category: `
    bg-accent-soft
    text-accent
    border border-transparent
    hover:bg-accent/20
  `,
  status: `
    border-0
  `,
};

const statusColors = {
  live: 'bg-danger-soft text-danger',
  private: 'bg-warning-soft text-warning',
  friends: 'bg-success-soft text-success',
};

export const Chip = forwardRef<HTMLButtonElement, ChipProps>(
  ({
    variant = 'filter',
    size = 'md',
    selected = false,
    status,
    removable = false,
    onRemove,
    children,
    icon,
    className = '',
    disabled,
    ...props
  }, ref) => {
    const isDisabled = disabled || (variant === 'filter' && !props.onClick);

    const baseClasses = `
      inline-flex items-center
      font-medium rounded-pill
      transition-all duration-[var(--motion-fast)] ease-[var(--motion-ease)]
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg
      disabled:opacity-50 disabled:cursor-not-allowed
      ${sizeClasses[size]}
      ${className}
    `;

    const variantClass = variant === 'status' && status
      ? statusColors[status]
      : variantClasses[variant];

    const selectedAttr = variant === 'filter' ? { 'data-selected': selected } : {};

    return (
      <button
        ref={ref}
        className={`${baseClasses} ${variantClass}`}
        disabled={isDisabled}
        {...selectedAttr}
        {...props}
      >
        {icon && <span className="flex-shrink-0" aria-hidden="true">{icon}</span>}
        <span>{children}</span>
        {removable && !isDisabled && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove?.();
            }}
            className={`
              ml-1 p-0.5 rounded-full
              hover:bg-black/10 dark:hover:bg-white/10
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent
              transition-colors
              flex-shrink-0
            `}
            aria-label="Remove"
          >
            <X className="h-3 w-3 currentColor" aria-hidden="true" />
          </button>
        )}
      </button>
    );
  }
);

Chip.displayName = 'Chip';

type ChipItem = { label: string; value: string; icon?: ReactNode };

interface ChipGroupBase {
  chips?: ChipItem[];
  options?: ChipItem[];
  variant?: 'filter' | 'category';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  'aria-label'?: string;
}

export interface ChipGroupPropsMulti extends ChipGroupBase {
  selected: string[];
  onChange: (selected: string[]) => void;
  multiple?: true;
  value?: undefined;
  onSingleChange?: undefined;
}

export interface ChipGroupPropsSingle extends ChipGroupBase {
  value: string;
  onChange?: (value: string) => void;
  onSingleChange?: (value: string) => void;
  multiple?: false;
  selected?: undefined;
}

export type ChipGroupProps = ChipGroupPropsMulti | ChipGroupPropsSingle;

export function ChipGroup(props: ChipGroupProps) {
  const {
    chips = [],
    options,
    variant = 'filter',
    size = 'md',
    className = '',
    disabled = false,
  } = props;
  const items = options ?? chips;
  const ariaLabel = props['aria-label'] ?? 'Filter options';

  const render = (
    isSelected: (v: string) => boolean,
    onPick: (v: string) => void
  ) => (
    <div className={`flex flex-wrap gap-2 ${className}`} role="group" aria-label={ariaLabel}>
      {items.map(({ label, value: itemValue, icon }) => (
        <Chip
          key={itemValue}
          variant={variant}
          size={size}
          selected={isSelected(itemValue)}
          onClick={() => onPick(itemValue)}
          icon={icon}
          disabled={disabled}
        >
          {label}
        </Chip>
      ))}
    </div>
  );

  // Single-select: marked by presence of `value`
  if (props.value !== undefined) {
    const { value, onChange, onSingleChange } = props;
    return render(
      (v) => v === value,
      (v) => {
        if (v !== value) {
          onChange?.(v);
          onSingleChange?.(v);
        }
      }
    );
  }

  // Multi-select
  const { selected, onChange } = props;
  return render(
    (v) => selected.includes(v),
    (v) =>
      onChange(
        selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]
      )
  );
}