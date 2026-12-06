'use client';

import { useEffect, useState, forwardRef, HTMLAttributes } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  type: ToastType;
  message: string;
  title?: string;
  onDismiss: () => void;
  duration?: number;
  action?: React.ReactNode;
}

const typeStyles = {
  success: 'bg-success-soft border-success text-success',
  error: 'bg-danger-soft border-danger text-danger',
  warning: 'bg-warning-soft border-warning text-warning',
  info: 'bg-accent-soft border-accent text-accent',
};

const typeIcons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

export const Toast = forwardRef<HTMLDivElement, ToastProps>(
  ({ type, message, title, onDismiss, duration = 4000, action, className = '', ...props }, ref) => {
    const [isExiting, setIsExiting] = useState(false);
    const Icon = typeIcons[type];

    useEffect(() => {
      const timer = setTimeout(() => {
        setIsExiting(true);
        setTimeout(onDismiss, 200);
      }, duration);

      return () => clearTimeout(timer);
    }, [duration, onDismiss]);

    return (
      <div
        ref={ref}
        className={`
          flex items-start gap-3
          px-4 py-3
          rounded-xl
          border
          shadow-pop
          min-w-[280px] max-w-md
          animate-slide-in
          ${isExiting ? 'animate-slide-out' : ''}
          ${typeStyles[type]}
          ${className}
        `}
        role="alert"
        aria-live="polite"
        {...props}
      >
        <div className="flex-shrink-0 mt-0.5">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          {title && (
            <p className="font-semibold text-sm">{title}</p>
          )}
          <p className="text-sm mt-0.5">{message}</p>
        </div>
        {action && (
          <div className="flex-shrink-0 ml-2">
            {action}
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            setIsExiting(true);
            setTimeout(onDismiss, 200);
          }}
          className={`
            flex-shrink-0 p-1 rounded-lg
            hover:bg-black/5 dark:hover:bg-white/5
            transition-colors
            text-current opacity-70 hover:opacity-100
          `}
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }
);

Toast.displayName = 'Toast';

export interface ToastContainerProps {
  toasts: Array<{ id: number; type: ToastType; message: string; title?: string; action?: React.ReactNode }>;
  onDismiss: (id: number) => void;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
}

export function ToastContainer({ toasts, onDismiss, position = 'bottom-right' }: ToastContainerProps) {
  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'top-center': 'top-4 left-1/2 -translate-x-1/2',
    'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
  };

  return (
    <div
      className={`
        fixed z-50 flex flex-col gap-2 pointer-events-none
        ${positionClasses[position]}
        ${position === 'top-center' || position === 'bottom-center' ? 'w-auto' : 'max-w-md'}
      `}
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          type={toast.type}
          message={toast.message}
          title={toast.title}
          action={toast.action}
          onDismiss={() => onDismiss(toast.id)}
        />
      ))}
    </div>
  );
}

export function useToast() {
  const [toasts, setToasts] = useState<Array<{ id: number; type: ToastType; message: string; title?: string; action?: React.ReactNode }>>([]);

  const addToast = (toast: Omit<typeof toasts[0], 'id'>) => {
    const id = Date.now();
    setToasts(prev => [...prev, { ...toast, id }]);
    return id;
  };

  const dismissToast = (id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const success = (message: string, title?: string, action?: React.ReactNode) => addToast({ type: 'success', message, title, action });
  const error = (message: string, title?: string, action?: React.ReactNode) => addToast({ type: 'error', message, title, action });
  const warning = (message: string, title?: string, action?: React.ReactNode) => addToast({ type: 'warning', message, title, action });
  const info = (message: string, title?: string, action?: React.ReactNode) => addToast({ type: 'info', message, title, action });

  return { toasts, addToast, dismissToast, success, error, warning, info };
}