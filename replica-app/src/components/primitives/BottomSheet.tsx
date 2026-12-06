'use client';

import { useState, useRef, useEffect, forwardRef, ReactNode, HTMLAttributes } from 'react';
import { createPortal } from 'react-dom';
import { GripVertical } from 'lucide-react';

export type BottomSheetSnapPoint = '50%' | '90%' | 'full';

export interface BottomSheetProps extends HTMLAttributes<HTMLDivElement> {
  isOpen: boolean;
  onClose: () => void;
  snapPoints?: BottomSheetSnapPoint[];
  defaultSnap?: BottomSheetSnapPoint;
  showDragHandle?: boolean;
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

const snapPointValues: Record<BottomSheetSnapPoint, string> = {
  '50%': '50%',
  '90%': '90%',
  'full': '100%',
};

const snapPointHeights: Record<BottomSheetSnapPoint, string> = {
  '50%': 'max-h-[50vh]',
  '90%': 'max-h-[90vh]',
  'full': 'max-h-full',
};

export const BottomSheet = forwardRef<HTMLDivElement, BottomSheetProps>(
  (
    {
      isOpen,
      onClose,
      snapPoints = ['50%', '90%'],
      defaultSnap = '50%',
      showDragHandle = true,
      title,
      description,
      children,
      className = '',
      ...props
    },
    ref
  ) => {
    const [currentSnap, setCurrentSnap] = useState<BottomSheetSnapPoint>(defaultSnap);
    const [isDragging, setIsDragging] = useState(false);
    const dragStartY = useRef(0);
    const sheetRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (isOpen) {
        document.body.style.overflow = 'hidden';
        return () => {
          document.body.style.overflow = '';
        };
      }
    }, [isOpen]);

    useEffect(() => {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };

      if (isOpen) {
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
      }
    }, [isOpen, onClose]);

    const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      dragStartY.current = clientY;
      setIsDragging(true);
    };

    const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
      if (!isDragging || !sheetRef.current) return;

      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const deltaY = dragStartY.current - clientY;

      const currentHeight = sheetRef.current.offsetHeight;
      const newHeight = currentHeight + deltaY;

      const minHeight = 200;
      const maxHeight = window.innerHeight;

      if (newHeight >= minHeight && newHeight <= maxHeight) {
        sheetRef.current.style.height = `${newHeight}px`;
        dragStartY.current = clientY;
      }
    };

    const handleDragEnd = () => {
      if (!isDragging || !sheetRef.current) {
        setIsDragging(false);
        return;
      }

      const height = sheetRef.current.offsetHeight;
      const viewportHeight = window.innerHeight;

      let closestSnap: BottomSheetSnapPoint = '50%';
      let minDiff = Infinity;

      snapPoints.forEach((snap) => {
        const snapHeight = viewportHeight * (parseInt(snap) / 100);
        const diff = Math.abs(height - snapHeight);
        if (diff < minDiff) {
          minDiff = diff;
          closestSnap = snap;
        }
      });

      setCurrentSnap(closestSnap);
      setIsDragging(false);
      sheetRef.current.style.height = '';
      sheetRef.current.style.transition = 'height 300ms cubic-bezier(0.4, 0, 0.2, 1)';
    };

    useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => handleDragMove(e as unknown as React.MouseEvent);
      const handleMouseUp = () => handleDragEnd();
      const handleTouchMove = (e: TouchEvent) => handleDragMove(e as unknown as React.TouchEvent);
      const handleTouchEnd = () => handleDragEnd();

      if (isDragging) {
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        document.addEventListener('touchmove', handleTouchMove, { passive: true });
        document.addEventListener('touchend', handleTouchEnd);
      }

      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleTouchEnd);
      };
    }, [isDragging]);

    const snapPointClass = snapPointHeights[currentSnap];

    if (!isOpen) return null;

    const modalContent = (
      <div
        className={`
          fixed inset-0 z-50 flex items-end justify-center
          bg-black/60 backdrop-blur-sm
          animate-fade-in
          pointer-events-auto
        `}
        onClick={onClose}
        aria-hidden="true"
      >
        <div
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? 'bottom-sheet-title' : undefined}
          aria-describedby={description ? 'bottom-sheet-description' : undefined}
          className={`
            w-full bg-surface rounded-t-2xl shadow-pop
            ${snapPointClass}
            ${isDragging ? 'transition-none' : 'transition-height duration-300 ease-out'}
            ${className}
            pointer-events-auto
            overflow-hidden
            flex flex-col
            min-h-[200px]
          `}
          onClick={(e) => e.stopPropagation()}
          {...props}
        >
          {showDragHandle && (
            <div
              className="w-10 h-1.5 bg-border rounded-full mx-auto mt-3 mb-2 touch-none"
              aria-hidden="true"
              onMouseDown={handleDragStart}
              onTouchStart={handleDragStart}
              role="slider"
              aria-label="Resize sheet"
              aria-valuemin={50}
              aria-valuemax={90}
              aria-valuenow={parseInt(currentSnap)}
            >
              <GripVertical className="w-6 h-6 mx-auto -mt-2 text-text-muted" aria-hidden="true" />
            </div>
          )}
          {(title || description) && (
            <div className="px-4 pb-2 border-b border-border/50">
              {title && (
                <h2 id="bottom-sheet-title" className="text-lg font-semibold text-text">
                  {title}
                </h2>
              )}
              {description && (
                <p id="bottom-sheet-description" className="text-sm text-text-muted mt-1">
                  {description}
                </p>
              )}
            </div>
          )}
          <div className="flex-1 overflow-y-auto p-4" ref={contentRef}>
            {children}
          </div>
        </div>
      </div>
    );

    if (typeof window === 'undefined') return null;

    return createPortal(modalContent, document.body);
  }
);

BottomSheet.displayName = 'BottomSheet';