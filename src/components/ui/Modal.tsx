import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { clsx } from 'clsx';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = 'lg',
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidths = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '4xl': 'max-w-4xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop scrim */}
      <div
        className="fixed inset-0 bg-[#001528]/60 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Dialog card */}
      <div
        className={clsx(
          'relative w-full max-h-[92vh] flex flex-col bg-white dark:bg-[#00244D] text-[#002B5B] dark:text-white rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] border border-[#002B5B]/12 dark:border-white/15 overflow-hidden z-10 my-auto animate-in fade-in zoom-in-95 duration-150',
          maxWidths[maxWidth]
        )}
      >
        {/* Header */}
        {(title || description) && (
          <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-[#002B5B]/8 dark:border-white/10 shrink-0">
            <div>
              {title && <h3 className="text-xl font-bold text-[#002B5B] dark:text-white tracking-tight">{title}</h3>}
              {description && <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8] mt-1">{description}</p>}
            </div>
            <button
              onClick={onClose}
              className="text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white p-2 rounded-xl hover:bg-[#002B5B]/5 dark:hover:bg-white/10 transition-colors"
              title="Fechar janela"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};
