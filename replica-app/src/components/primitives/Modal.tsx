'use client';

import { useEffect, useRef, useState, forwardRef, ReactNode, HTMLAttributes } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

export type ModalVariant = 'center' | 'bottom-sheet' | 'full-screen';

export interface ModalProps extends HTMLAttributes<HTMLDivElement> {
  variant?: ModalVariant;
  isOpen?: boolean;
  open?: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'full';
  className?: string;
}

function focusTrap(element: HTMLElement) {
  const focusableElements = element.querySelectorAll<HTMLElement>(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  const handleTab = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        e.preventDefault();
        lastElement?.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        e.preventDefault();
        firstElement?.focus();
      }
    }
  };

  element.addEventListener('keydown', handleTab);
  firstElement?.focus();

  return () => element.removeEventListener('keydown', handleTab);
}

export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      variant = 'center',
      isOpen,
      open: openProp,
      onClose,
      title,
      description,
      children,
      showCloseButton = true,
      closeOnOverlayClick = true,
      closeOnEscape = true,
      size = 'md',
      className = '',
      ...props
    },
    ref
  ) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const previousActiveElement = useRef<HTMLElement | null>(null);
    const isModalOpen = openProp ?? isOpen;

    useEffect(() => {
      if (isModalOpen) {
        previousActiveElement.current = document.activeElement as HTMLElement;
        document.body.style.overflow = 'hidden';
        const cleanup = modalRef.current ? focusTrap(modalRef.current) : undefined;
        return () => {
          document.body.style.overflow = '';
          cleanup?.();
          previousActiveElement.current?.focus();
        };
      }
    }, [isModalOpen]);

    useEffect(() => {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && closeOnEscape) {
          onClose();
        }
      };

      if (isModalOpen) {
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
      }
    }, [isModalOpen, closeOnEscape, onClose]);

    if (!isModalOpen) return null;

    const modalSizeStyles = {
      sm: 'max-w-sm w-full',
      md: 'max-w-md w-full',
      lg: 'max-w-lg w-full',
      full: 'max-w-none w-full',
    };

    const variantStyles = {
      center: modalSizeStyles[size],
      'bottom-sheet': 'w-full max-w-screen-sm mx-auto',
      'full-screen': 'w-full max-w-none mx-0',
    };

    const radiusStyles = {
      center: 'rounded-xl',
      'bottom-sheet': 'rounded-t-2xl',
      'full-screen': 'rounded-none',
    };

    const animationStyles = {
      center: 'animate-modal-in',
      'bottom-sheet': 'animate-bottom-sheet-in',
      'full-screen': 'animate-fade-in',
    };

    const overlayAnimation = variant === 'center' ? 'animate-fade-in' : 'animate-fade-in';

    const modalContent = (
      <div
        className={`
          fixed inset-0 z-50 flex items-center justify-center
          bg-black/60 backdrop-blur-sm
          ${overlayAnimation}
          pointer-events-auto
        `}
        onClick={closeOnOverlayClick ? onClose : undefined}
        aria-hidden="true"
      >
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? 'modal-title' : undefined}
          aria-describedby={description ? 'modal-description' : undefined}
          className={`
            bg-surface
            shadow-pop
            ${variantStyles[variant]}
            ${radiusStyles[variant]}
            ${animationStyles[variant]}
            ${className}
            pointer-events-auto
            max-h-[90vh]
            flex flex-col
          `}
          onClick={(e) => e.stopPropagation()}
          {...props}
        >
          {(title || showCloseButton) && (
            <div className="flex items-start justify-between p-4 border-b border-border">
              <div>
                {title && (
                  <h2 id="modal-title" className="text-lg font-semibold text-text">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id="modal-description" className="text-sm text-text-muted mt-1">
                    {description}
                  </p>
                )}
              </div>
              {showCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  className={`
                    p-2 rounded-lg
                    text-text-muted hover:text-text
                    hover:bg-surface-elevated
                    focus-visible:outline-none
                    focus-visible:ring-2 focus-visible:ring-accent
                    transition-colors
                    flex-shrink-0
                  `}
                  aria-label="Close"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
          <div className="flex-1 overflow-y-auto p-4">{children}</div>
        </div>
      </div>
    );

    if (typeof window === 'undefined') return null;

    return createPortal(modalContent, document.body);
  }
);

Modal.displayName = 'Modal';

export interface BottomSheetProps extends Omit<ModalProps, 'variant'> {
  snapPoints?: ('50%' | '90%' | 'full')[];
  defaultSnap?: '50%' | '90%' | 'full';
  showDragHandle?: boolean;
}

export function BottomSheet({
  isOpen,
  onClose,
  title,
  description,
  children,
  snapPoints = ['50%', '90%'],
  defaultSnap = '50%',
  showDragHandle = true,
  className = '',
  ...props
}: BottomSheetProps) {
  const [currentSnap, setCurrentSnap] = useState(defaultSnap);

  const handleDrag = (e: React.TouchEvent | React.MouseEvent) => {
    // Simplified drag handling - in production use a proper drag library
  };

  return (
    <Modal
      variant="bottom-sheet"
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      className={className}
      {...props}
    >
      {showDragHandle && (
        <div
          className="w-10 h-1.5 bg-border rounded-full mx-auto mb-4 touch-none"
          aria-hidden="true"
        />
      )}
      {children}
    </Modal>
  );
}

export interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  loading?: boolean;
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  loading = false,
}: ConfirmationModalProps) {
  return (
    <Modal
      variant="center"
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      showCloseButton={!loading}
      closeOnOverlayClick={!loading}
      closeOnEscape={!loading}
    >
      <p className="text-text-muted mb-6">{message}</p>
      <div className="flex gap-3 justify-end">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="px-4 py-2 text-sm font-medium text-text bg-surface-elevated border border-border rounded-lg hover:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          disabled={loading}
          className={`
            px-4 py-2 text-sm font-medium rounded-lg
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent
            disabled:opacity-50
            ${variant === 'danger'
              ? 'text-white bg-danger hover:bg-danger/90'
              : 'text-on-accent bg-accent hover:bg-accent/90'
            }
          `}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Processing...
            </span>
          ) : (
            confirmLabel
          )}
        </button>
      </div>
    </Modal>
  );
}