import React, { useEffect, useState } from 'react';
import { clsx } from 'clsx';
import { Modal } from './Modal';
import { Button } from './Button';
import {
  AlertTriangle,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  Trash2,
  X,
} from 'lucide-react';

export type ConfirmVariant = 'danger' | 'warning' | 'info' | 'primary' | 'success';

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<unknown>;
  title?: string;
  description?: React.ReactNode;
  itemName?: string;
  itemDetails?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
  confirmIcon?: React.ReactNode;
  isLoading?: boolean;
  error?: string | null;
  children?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg';
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmar Ação',
  description = 'Tem certeza que deseja prosseguir com esta ação? Esta operação pode ser irreversível.',
  itemName,
  itemDetails,
  confirmText,
  cancelText = 'Cancelar',
  variant = 'danger',
  confirmIcon,
  isLoading,
  error,
  children,
  maxWidth = 'sm',
}) => {
  const [internalLoading, setInternalLoading] = useState(false);
  const [internalError, setInternalError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setInternalLoading(false);
      setInternalError(null);
    }
  }, [isOpen]);

  const activeLoading = isLoading !== undefined ? isLoading : internalLoading;
  const activeError = error !== undefined ? error : internalError;

  const handleConfirm = async () => {
    try {
      setInternalLoading(true);
      setInternalError(null);
      await onConfirm();
    } catch (err: unknown) {
      const maybeError = err as { response?: { data?: { detail?: string } }; message?: string };
      const detail = maybeError?.response?.data?.detail || maybeError?.message;
      setInternalError(
        typeof detail === 'string'
          ? detail
          : 'Ocorreu um erro ao processar a solicitação. Tente novamente.'
      );
    } finally {
      setInternalLoading(false);
    }
  };

  const variantStyles = {
    danger: {
      iconBg: 'bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/20',
      defaultIcon: <Trash2 className="w-5 h-5" />,
      defaultConfirmText: 'Excluir Registro',
      buttonVariant: 'danger' as const,
    },
    warning: {
      iconBg: 'bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/20',
      defaultIcon: <AlertTriangle className="w-5 h-5" />,
      defaultConfirmText: 'Confirmar',
      buttonVariant: 'primary' as const,
    },
    info: {
      iconBg: 'bg-[#427D9D]/10 dark:bg-[#427D9D]/20 text-[#427D9D] dark:text-sky-400 border-[#427D9D]/20',
      defaultIcon: <HelpCircle className="w-5 h-5" />,
      defaultConfirmText: 'Confirmar',
      buttonVariant: 'primary' as const,
    },
    primary: {
      iconBg: 'bg-[#002B5B]/10 dark:bg-white/10 text-[#002B5B] dark:text-white border-[#002B5B]/20 dark:border-white/20',
      defaultIcon: <AlertCircle className="w-5 h-5" />,
      defaultConfirmText: 'Prosseguir',
      buttonVariant: 'primary' as const,
    },
    success: {
      iconBg: 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      defaultIcon: <CheckCircle2 className="w-5 h-5" />,
      defaultConfirmText: 'Concluir',
      buttonVariant: 'primary' as const,
    },
  };

  const config = variantStyles[variant];

  return (
    <Modal isOpen={isOpen} onClose={activeLoading ? () => {} : onClose} maxWidth={maxWidth}>
      <div className="space-y-4">
        {/* Cabeçalho com Ícone e Botão Fechar */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="min-w-0 pt-0.5">
              <h3 className="text-lg font-bold text-[#002B5B] dark:text-white tracking-tight leading-snug">
                {title}
              </h3>
              {description && (
                <div className="text-xs sm:text-sm text-[#5E6878] dark:text-[#9BBEC8] mt-1 leading-relaxed">
                  {description}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={activeLoading}
            className="text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white p-1.5 rounded-xl hover:bg-[#002B5B]/5 dark:hover:bg-white/10 transition-colors shrink-0 disabled:opacity-50"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Card de Destaque do Item  */}
        {(itemName || itemDetails) && (
          <div className="p-3.5 bg-[#002B5B]/5 dark:bg-white/5 border border-[#002B5B]/10 dark:border-white/10 rounded-xl text-xs text-[#002B5B] dark:text-white space-y-1">
            {itemName && (
              <div className="font-bold flex items-center gap-1.5 truncate">
                <span className="text-[#5E6878] dark:text-[#9BBEC8] font-normal shrink-0">Item:</span>
                <span className="truncate">{itemName}</span>
              </div>
            )}
            {itemDetails && (
              <div className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8]">
                {itemDetails}
              </div>
            )}
          </div>
        )}

        {/* Mensagem de Erro (se houver) */}
        {activeError && (
          <div className="p-3 bg-rose-500/10 dark:bg-rose-500/20 border border-rose-500/30 rounded-xl text-xs text-rose-600 dark:text-rose-300 font-medium flex items-start gap-2 animate-in fade-in duration-150">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{activeError}</span>
          </div>
        )}

        {/* Conteúdo Extra Customizado */}
        {children}

        {/* Barra de Ações */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#002B5B]/8 dark:border-white/10">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={activeLoading}
            autoFocus
          >
            {cancelText}
          </Button>

          <Button
            type="button"
            variant={config.buttonVariant}
            size="sm"
            isLoading={activeLoading}
            onClick={handleConfirm}
            leftIcon={confirmIcon || (variant === 'danger' ? <Trash2 className="w-3.5 h-3.5" /> : undefined)}
          >
            {confirmText || config.defaultConfirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
