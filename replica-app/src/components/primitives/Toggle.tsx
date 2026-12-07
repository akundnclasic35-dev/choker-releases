'use client';

import { forwardRef, ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, ElementType } from 'react';
import { Mic, MicOff, Volume2, VolumeX, UserPlus, UserCheck } from 'lucide-react';

export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  variant?: 'mic' | 'speaker' | 'follow';
  checked: boolean;
  pressed?: boolean;
  onChange?: (checked: boolean) => void;
  loading?: boolean;
  iconOn?: ElementType;
  iconOff?: ElementType;
  labelOn?: string;
  labelOff?: string;
  label?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
}

const variantIcons = {
  mic: { on: Mic, off: MicOff },
  speaker: { on: Volume2, off: VolumeX },
  follow: { on: UserCheck, off: UserPlus },
};

const variantLabels = {
  mic: { on: 'Microphone on', off: 'Microphone off' },
  speaker: { on: 'Speaker on', off: 'Speaker off' },
  follow: { on: 'Following', off: 'Follow' },
};

const variantColors = {
  mic: 'bg-accent-soft text-accent hover:bg-accent/20',
  speaker: 'bg-accent-soft text-accent hover:bg-accent/20',
  follow: 'bg-success-soft text-success hover:bg-success/20',
};

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(
  ({
    variant,
    checked,
    pressed,
    onChange,
    loading = false,
    disabled,
    className = '',
    'aria-label': ariaLabel,
    iconOn,
    iconOff,
    labelOn,
    labelOff,
    label,
    description,
    size = 'md',
    ...props
  }, ref) => {
    const isChecked = pressed ?? checked;
    const isDisabled = disabled || loading;
    const IconOn = iconOn || variantIcons[variant as keyof typeof variantIcons]?.on;
    const IconOff = iconOff || variantIcons[variant as keyof typeof variantIcons]?.off;
    const RenderIconOn: ElementType = IconOn as ElementType;
    const RenderIconOff: ElementType = IconOff as ElementType;

    const handleClick = () => {
      if (!isDisabled && onChange) {
        onChange(!isChecked);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleClick();
      }
    };

    const sizeClasses = { sm: 'h-8 w-8', md: 'h-10 w-10', lg: 'h-12 w-12' };

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={isChecked}
        aria-disabled={isDisabled}
        aria-label={ariaLabel || label || variantLabels[variant as keyof typeof variantLabels]?.[isChecked ? 'on' : 'off']}
        className={`
          relative inline-flex items-center justify-center
          ${sizeClasses[size]}
          rounded-full
          transition-all duration-[var(--motion-fast)] ease-[var(--motion-spring)]
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg
          disabled:opacity-50 disabled:cursor-not-allowed
          ${variantColors[variant as keyof typeof variantColors]}
          ${isChecked ? 'scale-100' : 'scale-95'}
          ${className}
        `}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        disabled={isDisabled}
        {...props}
      >
        {loading ? (
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
        ) : (
          <>
            {IconOn && (
              <RenderIconOn
                className={`
                  h-5 w-5 transition-all duration-[var(--motion-fast)]
                  ${isChecked ? 'opacity-100 scale-100' : 'opacity-0 scale-50 pointer-events-none absolute'}
                `}
                aria-hidden="true"
              />
            )}
            {IconOff && (
              <RenderIconOff
                className={`
                  h-5 w-5 transition-all duration-[var(--motion-fast)]
                  ${!isChecked ? 'opacity-100 scale-100' : 'opacity-0 scale-50 pointer-events-none absolute'}
                `}
                aria-hidden="true"
              />
            )}
          </>
        )}
        <span className="sr-only">
          {label ? label : variantLabels[variant as keyof typeof variantLabels]?.[isChecked ? 'on' : 'off']}
        </span>
        {label && (
          <div className="ml-2 text-sm font-medium text-text">{label}</div>
        )}
        {description && (
          <div className="ml-2 text-xs text-text-muted">{description}</div>
        )}
      </button>
    );
  }
);

Toggle.displayName = 'Toggle';

export const Checkbox = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & { onChange?: (checked: boolean) => void }>(
  ({ checked, onChange, id, disabled, className = '', ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(e.target.checked);
    };

    return (
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        disabled={disabled}
        id={id}
        className={`
          h-4 w-4 rounded border-border-input text-accent
          focus:ring-accent focus:ring-2
          disabled:opacity-50 disabled:cursor-not-allowed
          ${className}
        `}
        {...props}
      />
    );
  }
);

Checkbox.displayName = 'Checkbox';

export interface ToggleGroupProps {
  toggles: Array<{
    variant: 'mic' | 'speaker' | 'follow';
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    loading?: boolean;
    'aria-label'?: string;
  }>;
  className?: string;
}

export function ToggleGroup({ toggles, className = '' }: ToggleGroupProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`} role="group" aria-label="Room controls">
      {toggles.map((toggle, index) => (
        <Toggle key={index} {...toggle} />
      ))}
    </div>
  );
}