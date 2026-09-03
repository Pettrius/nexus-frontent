import React, { useState, useEffect } from 'react';
import { AIErrorInfo } from '../../utils/aiErrorParser';
import { Button } from './Button';
import { Badge } from './Badge';
import {
  AlertTriangle,
  RefreshCw,
  Server,
  Cloud,
  Settings,
  ChevronDown,
  ChevronUp,
  Clock,
  KeyRound,
  Copy,
  Check,
  ZapOff,
} from 'lucide-react';

import { AIProviderId } from '../../types/ai';

interface AIErrorCardProps {
  errorInfo: AIErrorInfo;
  onRetry?: (prompt?: string) => void;
  onSwitchProviderAndRetry?: (targetProvider: AIProviderId, prompt?: string) => void;
  onOpenConfig?: () => void;
  isCompact?: boolean;
}

export const AIErrorCard: React.FC<AIErrorCardProps> = ({
  errorInfo,
  onRetry,
  onSwitchProviderAndRetry,
  onOpenConfig,
  isCompact = false,
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(
    errorInfo.retryAfterSeconds && errorInfo.retryAfterSeconds > 0
      ? errorInfo.retryAfterSeconds
      : null
  );

  useEffect(() => {
    if (countdown === null || countdown <= 0) return;

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [countdown]);

  const handleCopyRaw = () => {
    navigator.clipboard.writeText(errorInfo.rawDetail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isGemini = errorInfo.provider === 'gemini';
  const oppositeProvider: 'gemini' | 'ollama' = isGemini ? 'ollama' : 'gemini';

  const iconByErrorType = {
    quota_exceeded: <Clock className="w-5 h-5 text-[#C98A12]" />,
    invalid_key: <KeyRound className="w-5 h-5 text-[#C63B3B]" />,
    ollama_offline: <Server className="w-5 h-5 text-[#C63B3B]" />,
    model_not_found: <ZapOff className="w-5 h-5 text-[#C98A12]" />,
    network_error: <AlertTriangle className="w-5 h-5 text-[#C63B3B]" />,
    generic: <AlertTriangle className="w-5 h-5 text-[#C63B3B]" />,
  };

  const badgeVariantByErrorType = {
    quota_exceeded: 'warning' as const,
    invalid_key: 'danger' as const,
    ollama_offline: 'danger' as const,
    model_not_found: 'warning' as const,
    network_error: 'danger' as const,
    generic: 'danger' as const,
  };

  return (
    <div className="w-full bg-[#FFF9F2] dark:bg-amber-950/20 border border-[#F59E0B]/30 dark:border-amber-500/30 rounded-2xl p-4 sm:p-5 text-[#2E3644] dark:text-slate-200 shadow-sm space-y-3.5 animate-in fade-in duration-200 transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F59E0B]/20 dark:border-amber-500/20 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] dark:bg-amber-500/20 border border-[#F59E0B]/30 dark:border-amber-500/30 flex items-center justify-center shrink-0">
            {iconByErrorType[errorInfo.type] || <AlertTriangle className="w-5 h-5 text-[#C98A12] dark:text-amber-400" />}
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#92400E] dark:text-amber-300 leading-tight">
              {errorInfo.title}
            </h4>
            <span className="text-[10px] text-[#B45309] dark:text-amber-400/80 font-medium">
              Provedor:{' '}
              <strong className="font-bold uppercase">
                {errorInfo.provider === 'gemini' ? 'Google Gemini (Nuvem)' : 'Ollama (Local)'}
              </strong>
            </span>
          </div>
        </div>

        <Badge variant={badgeVariantByErrorType[errorInfo.type]}>
          {errorInfo.type === 'quota_exceeded'
            ? 'Cota Esgotada'
            : errorInfo.type === 'invalid_key'
            ? 'Autenticação'
            : errorInfo.type === 'ollama_offline'
            ? 'Serviço Offline'
            : 'Falha na Inferência'}
        </Badge>
      </div>

      {/* Description & Suggestion */}
      <div className="space-y-2 text-xs">
        <p className="text-[#78350F] dark:text-amber-200 leading-relaxed font-medium">
          {errorInfo.description}
        </p>

        {countdown !== null && countdown > 0 && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FEF3C7] dark:bg-amber-500/20 border border-[#F59E0B]/40 dark:border-amber-500/40 rounded-xl text-xs font-bold text-[#92400E] dark:text-amber-300">
            <Clock className="w-4 h-4 animate-spin text-[#D97706] dark:text-amber-400" />
            <span>
              Restabelecimento estimado em: <strong>{countdown}s</strong>
            </span>
          </div>
        )}

        <div className="p-3 bg-white/80 dark:bg-[#001C3E] rounded-xl border border-[#F59E0B]/20 dark:border-white/10 flex items-start gap-2 text-[#92400E] dark:text-amber-300">
          <span className="text-sm">💡</span>
          <span className="leading-snug">{errorInfo.suggestion}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {onRetry && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => onRetry(errorInfo.failedPrompt)}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            disabled={countdown !== null && countdown > 0}
            className="shadow-xs text-xs"
          >
            {countdown !== null && countdown > 0 ? `Aguarde (${countdown}s)` : 'Tentar Novamente'}
          </Button>
        )}

        {onSwitchProviderAndRetry && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onSwitchProviderAndRetry(oppositeProvider, errorInfo.failedPrompt)}
            leftIcon={
              oppositeProvider === 'ollama' ? (
                <Server className="w-3.5 h-3.5 text-[#427D9D] dark:text-sky-300" />
              ) : (
                <Cloud className="w-3.5 h-3.5 text-[#7C3AED] dark:text-purple-300" />
              )
            }
            className="bg-white dark:bg-[#00244D] hover:bg-slate-50 dark:hover:bg-white/10 border border-[#002B5B]/15 dark:border-white/15 text-[#002B5B] dark:text-white text-xs font-bold shadow-xs"
          >
            {oppositeProvider === 'ollama'
              ? 'Usar Ollama (Local) Agora'
              : 'Usar Gemini (Nuvem) Agora'}
          </Button>
        )}

        {onOpenConfig && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onOpenConfig}
            leftIcon={<Settings className="w-3.5 h-3.5 text-[#5E6878] dark:text-[#9BBEC8]" />}
            className="text-xs text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white"
          >
            Configurações & BYOK
          </Button>
        )}

        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="ml-auto text-[11px] font-semibold text-[#B45309] dark:text-amber-400 hover:text-[#92400E] dark:hover:text-amber-300 flex items-center gap-1 py-1 px-2 rounded-lg hover:bg-[#FEF3C7]/60 dark:hover:bg-amber-500/20 transition-colors"
        >
          <span>{showDetails ? 'Ocultar detalhes técnicos' : 'Ver detalhes técnicos'}</span>
          {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Accordion Detalhes Técnicos */}
      {showDetails && (
        <div className="pt-2 border-t border-[#F59E0B]/20 dark:border-amber-500/20 animate-in fade-in duration-150">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-mono uppercase font-bold text-[#92400E] dark:text-amber-300">
              Retorno bruto do servidor (Debug):
            </span>
            <button
              type="button"
              onClick={handleCopyRaw}
              className="text-[11px] text-[#78350F] dark:text-amber-200 hover:text-[#92400E] dark:hover:text-white flex items-center gap-1 font-semibold px-2 py-0.5 rounded bg-white dark:bg-[#00244D] border border-[#F59E0B]/30 dark:border-white/15 hover:bg-[#FEF3C7] dark:hover:bg-white/10 transition-colors"
            >
              {copied ? <Check className="w-3 h-3 text-[#2F9E6D]" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copiado!' : 'Copiar Log'}</span>
            </button>
          </div>
          <pre className="p-3 bg-[#1E293B] text-[#E2E8F0] rounded-xl text-[11px] font-mono overflow-x-auto whitespace-pre-wrap max-h-48 border border-slate-700 select-text">
            {errorInfo.rawDetail}
          </pre>
        </div>
      )}
    </div>
  );
};
