'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { Mic, MicOff, Volume2, VolumeX, UserPlus, UserCheck } from 'lucide-react';

export interface ToggleProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant: 'mic' | 'speaker' | 'follow';
  checked: boolean;
  onChange?: (checked: boolean) => void;
  loading?: boolean;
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
  ({ variant, checked, onChange, loading = false, disabled, className = '', 'aria-label': ariaLabel, ...props }, ref) => {
    const IconOn = variantIcons[variant].on;
    const IconOff = variantIcons[variant].off;
    const isDisabled = disabled || loading;

    const handleClick = () => {
      if (!isDisabled && onChange) {
        onChange(!checked);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleClick();
      }
    };

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-disabled={isDisabled}
        aria-label={ariaLabel || variantLabels[variant][checked ? 'on' : 'off']}
        className={`
          relative inline-flex items-center justify-center
          h-10 w-10 sm:h-12 sm:w-12
          rounded-full
          transition-all duration-[var(--motion-fast)] ease-[var(--motion-spring)]
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg
          disabled:opacity-50 disabled:cursor-not-allowed
          ${variantColors[variant]}
          ${checked ? 'scale-100' : 'scale-95'}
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
            <IconOn
              className={`
                h-5 w-5 transition-all duration-[var(--motion-fast)]
                ${checked ? 'opacity-100 scale-100' : 'opacity-0 scale-50 pointer-events-none absolute'}
              `}
              aria-hidden="true"
            />
            <IconOff
              className={`
                h-5 w-5 transition-all duration-[var(--motion-fast)]
                ${!checked ? 'opacity-100 scale-100' : 'opacity-0 scale-50 pointer-events-none absolute'}
              `}
              aria-hidden="true"
            />
          </>
        )}
        <span className="sr-only">
          {variantLabels[variant][checked ? 'on' : 'off']}
        </span>
      </button>
    );
  }
);

Toggle.displayName = 'Toggle';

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