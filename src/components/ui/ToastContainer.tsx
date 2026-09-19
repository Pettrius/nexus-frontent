import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { useToastStore, ToastItem, ToastType } from '../../store/useToastStore';
import { clsx } from 'clsx';

const typeConfig: Record<
  ToastType,
  {
    icon: React.ReactNode;
    barBg: string;
    border: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  error: {
    icon: <AlertCircle className="w-5 h-5 text-rose-500 dark:text-rose-400 shrink-0" />,
    barBg: 'bg-rose-500',
    border: 'border-rose-200 dark:border-rose-500/30',
    badgeBg: 'bg-rose-50 dark:bg-rose-500/10',
    badgeText: 'text-rose-700 dark:text-rose-300',
  },
  success: {
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400 shrink-0" />,
    barBg: 'bg-emerald-500',
    border: 'border-emerald-200 dark:border-emerald-500/30',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-500/10',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
  },
  warning: {
    icon: <AlertTriangle className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0" />,
    barBg: 'bg-amber-500',
    border: 'border-amber-200 dark:border-amber-500/30',
    badgeBg: 'bg-amber-50 dark:bg-amber-500/10',
    badgeText: 'text-amber-700 dark:text-amber-300',
  },
  info: {
    icon: <Info className="w-5 h-5 text-[#427D9D] dark:text-sky-400 shrink-0" />,
    barBg: 'bg-[#427D9D]',
    border: 'border-[#427D9D]/30 dark:border-sky-500/30',
    badgeBg: 'bg-sky-50 dark:bg-sky-500/10',
    badgeText: 'text-[#002B5B] dark:text-sky-300',
  },
};

const ToastMessageItem: React.FC<{
  toast: ToastItem;
  onDismiss: (id: string) => void;
}> = ({ toast, onDismiss }) => {
  useEffect(() => {
    if (!toast.duration || toast.duration <= 0) return;

    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, toast.duration);

    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  const config = typeConfig[toast.type];

  return (
    <div
      role="alert"
      className={clsx(
        'pointer-events-auto relative overflow-hidden rounded-2xl p-4',
        'bg-white/95 dark:bg-[#00244D]/95 backdrop-blur-md',
        'border shadow-xl shadow-black/10 dark:shadow-black/40',
        'animate-in slide-in-from-top-2 fade-in duration-200',
        'transition-all hover:scale-[1.01]',
        config.border
      )}
    >
      {/* Barra de destaque lateral */}
      <div className={clsx('absolute left-0 top-0 bottom-0 w-1.5', config.barBg)} />

      <div className="flex items-start gap-3 pl-1.5">
        <div className="mt-0.5">{config.icon}</div>

        <div className="flex-1 min-w-0 pr-2">
          {toast.title && (
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#002B5B] dark:text-white mb-0.5">
              {toast.title}
            </h4>
          )}
          <p className="text-xs leading-relaxed text-[#2E3644] dark:text-slate-200 font-medium break-words whitespace-pre-line">
            {toast.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          className="text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0"
          aria-label="Fechar notificação"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Linha de progresso visual */}
      {toast.duration && toast.duration > 0 && (
        <div
          className={clsx('absolute bottom-0 left-0 h-0.5 opacity-60', config.barBg)}
          style={{
            animation: `toastProgress ${toast.duration}ms linear forwards`,
          }}
        />
      )}
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const toasts = useToastStore((state) => state.toasts);
  const removeToast = useToastStore((state) => state.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-4 sm:top-5 right-4 sm:right-5 z-[99999] pointer-events-none flex flex-col gap-2.5 max-w-sm sm:max-w-md w-full px-2"
    >
      {toasts.map((t) => (
        <ToastMessageItem key={t.id} toast={t} onDismiss={removeToast} />
      ))}
    </div>
  );
};
