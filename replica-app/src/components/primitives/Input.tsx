'use client';

import { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

type InputSharedProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'children' | 'ref'> & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'ref'>;

export interface InputProps extends InputSharedProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  as?: 'input' | 'textarea';
  rows?: number;
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  rows?: number;
}

const baseInputClasses = `
  w-full
  bg-bg
  text-text
  border border-border-input
  rounded-lg
  px-3 py-2.5
  text-sm
  placeholder:text-muted
  transition-all duration-[var(--motion-fast)] ease-[var(--motion-ease)]
  focus-visible:outline-none
  focus-visible:ring-2 focus-visible:ring-accent focus-visible:border-accent
  disabled:opacity-50 disabled:cursor-not-allowed
  disabled:bg-surface
`;

const errorInputClasses = `
  border-danger
  focus-visible:ring-danger
  focus-visible:border-danger
`;

export const Input = forwardRef<HTMLTextAreaElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className = '', id, as = 'input', rows = 4, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    const errorId = error ? `${inputId}-error` : undefined;
    const helperId = helperText ? `${inputId}-helper` : undefined;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-text mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
              {leftIcon}
            </div>
          )}
          {as === 'textarea' ? (
            <textarea
              ref={ref}
              id={inputId}
              rows={rows}
              className={`
                ${baseInputClasses}
                ${error ? errorInputClasses : ''}
                resize-y min-h-[100px]
                ${className}
              `}
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={[errorId, helperId].filter(Boolean).join(' ') || undefined}
              {...props}
            />
          ) : (
            <input
              ref={ref as React.Ref<HTMLInputElement>}
              id={inputId}
              className={`
                ${baseInputClasses}
                ${error ? errorInputClasses : ''}
                ${leftIcon ? 'pl-10' : ''}
                ${rightIcon ? 'pr-10' : ''}
                ${className}
              `}
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={[errorId, helperId].filter(Boolean).join(' ') || undefined}
              {...props}
            />
          )}
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
              {rightIcon}
            </div>
          )}
          {error && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-danger">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            </div>
          )}
        </div>
        {error && (
          <p id={errorId} className="mt-1.5 text-sm text-danger" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} className="mt-1.5 text-sm text-muted">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, rows = 4, className = '', id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    const errorId = error ? `${inputId}-error` : undefined;
    const helperId = helperText ? `${inputId}-helper` : undefined;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-text mb-1.5">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          className={`
            ${baseInputClasses}
            ${error ? errorInputClasses : ''}
            resize-y min-h-[100px]
            ${className}
          `}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={[errorId, helperId].filter(Boolean).join(' ') || undefined}
          {...props}
        />
        {error && (
          <p id={errorId} className="mt-1.5 text-sm text-danger" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} className="mt-1.5 text-sm text-muted">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';