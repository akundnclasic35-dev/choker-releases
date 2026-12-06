'use client';

import { forwardRef, HTMLAttributes, useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Users } from 'lucide-react';

export type SliderVariant = 'default' | 'volume' | 'max-listeners';

export interface SliderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  variant?: SliderVariant;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  showValue?: boolean;
  showIcon?: boolean;
  onChange?: (value: number) => void;
  onChangeEnd?: (value: number) => void;
  'aria-label'?: string;
  className?: string;
}

export interface SliderMark {
  value: number;
  label: string;
}

export interface SliderWithMarksProps extends SliderProps {
  marks?: SliderMark[];
}

const variantIcons = {
  default: null,
  volume: Volume2,
  'max-listeners': Users,
};

const variantLabels = {
  default: 'Value',
  volume: 'Volume',
  'max-listeners': 'Max listeners',
};

export const Slider = forwardRef<HTMLDivElement, SliderProps>(
  (
    {
      variant = 'default',
      value,
      min = 0,
      max = 100,
      step = 1,
      disabled = false,
      showValue = false,
      showIcon = false,
      onChange,
      onChangeEnd,
      'aria-label': ariaLabel,
      className = '',
      ...props
    },
    ref
  ) => {
    const [isDragging, setIsDragging] = useState(false);
    const [focused, setFocused] = useState(false);
    const thumbRef = useRef<HTMLSpanElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);

    const Icon = variantIcons[variant];
    const defaultLabel = variantLabels[variant];

    const percentage = ((value - min) / (max - min)) * 100;
    const clampedPercentage = Math.max(0, Math.min(100, percentage));

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (disabled) return;
      let newValue = value;
      const stepValue = step;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowUp':
          e.preventDefault();
          newValue = Math.min(max, value + stepValue);
          break;
        case 'ArrowLeft':
        case 'ArrowDown':
          e.preventDefault();
          newValue = Math.max(min, value - stepValue);
          break;
        case 'Home':
          e.preventDefault();
          newValue = min;
          break;
        case 'End':
          e.preventDefault();
          newValue = max;
          break;
        case 'PageUp':
          e.preventDefault();
          newValue = Math.min(max, value + stepValue * 10);
          break;
        case 'PageDown':
          e.preventDefault();
          newValue = Math.max(min, value - stepValue * 10);
          break;
        default:
          return;
      }

      if (newValue !== value) {
        onChange?.(newValue);
      }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
      if (disabled) return;
      e.preventDefault();
      setIsDragging(true);
      updateValueFromClientX(e.clientX);
    };

    const handleTouchStart = (e: React.TouchEvent) => {
      if (disabled) return;
      setIsDragging(true);
      updateValueFromClientX(e.touches[0].clientX);
    };

    const updateValueFromClientX = (clientX: number) => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const relativeX = clientX - rect.left;
      const newPercentage = Math.max(0, Math.min(100, (relativeX / rect.width) * 100));
      const newValue = Math.round(min + (newPercentage / 100) * (max - min));
      const steppedValue = Math.round(newValue / step) * step;
      const clampedValue = Math.max(min, Math.min(max, steppedValue));
      onChange?.(clampedValue);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      updateValueFromClientX(e.clientX);
    };

    const handleMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
        onChangeEnd?.(value);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      updateValueFromClientX(e.touches[0].clientX);
    };

    const handleTouchEnd = () => {
      if (isDragging) {
        setIsDragging(false);
        onChangeEnd?.(value);
      }
    };

    useEffect(() => {
      if (isDragging) {
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        document.addEventListener('touchmove', handleTouchMove, { passive: true });
        document.addEventListener('touchend', handleTouchEnd);
        return () => {
          document.removeEventListener('mousemove', handleMouseMove);
          document.removeEventListener('mouseup', handleMouseUp);
          document.removeEventListener('touchmove', handleTouchMove);
          document.removeEventListener('touchend', handleTouchEnd);
        };
      }
    }, [isDragging]);

    const thumbStyle: React.CSSProperties = {
      left: `${clampedPercentage}%`,
      transform: `translateX(-50%) ${isDragging ? 'scale(1.2)' : ''}`,
      transition: isDragging ? 'none' : 'transform var(--motion-fast), left var(--motion-fast)',
    };

    return (
      <div
        ref={ref}
        className={`
          w-full flex items-center gap-4
          ${disabled ? 'opacity-50' : ''}
          ${className}
        `}
        {...props}
      >
        {showIcon && Icon && (
          <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-text-muted" aria-hidden="true">
            <Icon className="h-5 w-5" />
          </div>
        )}

        <div
          className="flex-1 relative"
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={ariaLabel || defaultLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-orientation="horizontal"
          aria-disabled={disabled}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
        >
          <div
            ref={trackRef}
            className={`
              relative h-1.5 rounded-full bg-border
              ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
            `}
            aria-hidden="true"
          >
            <div
              className="absolute top-0 left-0 h-full rounded-full bg-accent transition-all duration-[var(--motion-fast)]"
              style={{ width: `${clampedPercentage}%` }}
              aria-hidden="true"
            />
            <span
              ref={thumbRef}
              className={`
                absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-accent
                shadow-glow-subtle border-4 border-white dark:border-bg
                transition-transform var(--motion-fast)
                ${isDragging ? 'shadow-glow' : ''}
                ${focused && !disabled ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface' : ''}
              `}
              style={thumbStyle}
              aria-hidden="true"
            />
          </div>
        </div>

        {showValue && (
          <div className="flex-shrink-0 w-20 text-right text-sm font-mono text-text" aria-hidden="true">
            {value}
          </div>
        )}
      </div>
    );
  }
);

Slider.displayName = 'Slider';

export function SliderWithMarks({
  marks = [],
  variant = 'default',
  value,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  showValue = false,
  showIcon = false,
  onChange,
  onChangeEnd,
  'aria-label': ariaLabel,
  className = '',
}: SliderWithMarksProps) {
  const Icon = variantIcons[variant];
  const defaultLabel = variantLabels[variant];

  const percentage = ((value - min) / (max - min)) * 100;
  const clampedPercentage = Math.max(0, Math.min(100, percentage));

  return (
    <div className={className}>
      <Slider
        variant={variant}
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        showValue={showValue}
        showIcon={showIcon}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
        aria-label={ariaLabel || defaultLabel}
      />

      {marks.length > 0 && (
        <div className="flex justify-between mt-2" role="presentation" aria-hidden="true">
          {marks.map((mark, index) => (
            <div
              key={index}
              className={`
                flex flex-col items-center gap-1
                ${mark.value === value ? 'text-accent font-medium' : 'text-text-muted'}
              `}
              style={{ left: `${((mark.value - min) / (max - min)) * 100}%` }}
            >
              <div
                className={`
                  w-1.5 h-1.5 rounded-full
                  ${mark.value === value ? 'bg-accent' : 'bg-border'}
                `}
              />
              <span className="text-xs">{mark.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export interface VolumeSliderProps extends Omit<SliderProps, 'variant'> {
  isMuted?: boolean;
  onMuteToggle?: () => void;
}

export function VolumeSlider({
  isMuted = false,
  onMuteToggle,
  value = 50,
  disabled = false,
  showValue = true,
  className = '',
  ...props
}: VolumeSliderProps) {
  return (
    <div className={className}>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMuteToggle}
          disabled={disabled}
          className={`
            p-2 rounded-lg transition-colors
            ${isMuted ? 'text-warning hover:bg-warning-soft' : 'text-text-muted hover:text-text hover:bg-surface-elevated'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          aria-pressed={isMuted}
        >
          {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        <Slider
          variant="volume"
          value={isMuted ? 0 : value}
          min={0}
          max={100}
          disabled={disabled || isMuted}
          showValue={showValue}
          showIcon={false}
          {...props}
        />
      </div>
    </div>
  );
}

export interface SliderSkeletonProps {
  variant?: SliderVariant;
  showValue?: boolean;
  showIcon?: boolean;
  className?: string;
}

export function SliderSkeleton({
  variant = 'default',
  showValue = false,
  showIcon = false,
  className = '',
}: SliderSkeletonProps) {
  const Icon = variantIcons[variant];

  return (
    <div className={`w-full flex items-center gap-4 animate-pulse ${className}`} aria-hidden="true">
      {showIcon && Icon && (
        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-surface-elevated rounded-lg" aria-hidden="true">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <div className="flex-1 relative">
        <div className="h-1.5 rounded-full bg-surface-elevated" />
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-surface-elevated" />
      </div>
      {showValue && <div className="flex-shrink-0 w-20 h-4 bg-surface-elevated rounded" />}
    </div>
  );
}