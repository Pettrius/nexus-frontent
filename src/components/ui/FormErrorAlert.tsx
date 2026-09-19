import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import { clsx } from 'clsx';

interface FormErrorAlertProps {
  error?: string | null;
  title?: string;
  onDismiss?: () => void;
  className?: string;
}

export const FormErrorAlert: React.FC<FormErrorAlertProps> = ({
  error,
  title,
  onDismiss,
  className,
}) => {
  if (!error || !error.trim()) return null;

  return (
    <div
      role="alert"
      className={clsx(
        'p-3 sm:p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 rounded-xl',
        'text-xs text-rose-800 dark:text-rose-200 font-medium flex items-start gap-2.5 shadow-xs',
        'animate-in fade-in slide-in-from-top-1 duration-150',
        className
      )}
    >
      <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />

      <div className="flex-1 min-w-0">
        {title && (
          <h5 className="font-bold text-rose-900 dark:text-rose-100 uppercase tracking-wide text-[11px] mb-0.5">
            {title}
          </h5>
        )}
        <p className="leading-relaxed whitespace-pre-line">{error}</p>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-rose-600 dark:text-rose-400 hover:text-rose-900 dark:hover:text-white p-1 -mr-1 -mt-1 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors shrink-0"
          title="Fechar mensagem de erro"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
