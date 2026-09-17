import React, { useState } from 'react';
import {
  PackageSearch,
  BookOpen,
  TrendingUp,
  Wallet,
  Boxes,
  Users,
  Calculator,
  Wrench,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Cpu,
  Loader2,
} from 'lucide-react';
import { AIToolCall } from '../../types/ai';

interface ToolMeta {
  label: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  borderColor: string;
}

export const getToolMeta = (toolName: string): ToolMeta => {
  const normalized = (toolName || '').toLowerCase().trim();

  if (normalized.includes('estoque')) {
    return {
      label: 'Consultando estoque e saldos no banco de dados...',
      badge: 'Consulta de Estoque',
      icon: PackageSearch,
      color: 'text-[#C98A12]',
      bgColor: 'bg-[#FAEFD6]/80',
      borderColor: 'border-[#C98A12]/30',
    };
  }

  if (normalized.includes('manual') || normalized.includes('regra') || normalized.includes('document')) {
    return {
      label: 'Buscando regras operacionais no manual do sistema...',
      badge: 'Manual Operacional',
      icon: BookOpen,
      color: 'text-[#427D9D]',
      bgColor: 'bg-[#427D9D]/10',
      borderColor: 'border-[#427D9D]/30',
    };
  }

  if (normalized.includes('venda') || normalized.includes('faturam') || normalized.includes('pedid')) {
    return {
      label: 'Analisando histórico de vendas e indicadores...',
      badge: 'Análise de Vendas',
      icon: TrendingUp,
      color: 'text-[#2F9E6D]',
      bgColor: 'bg-[#2F9E6D]/10',
      borderColor: 'border-[#2F9E6D]/30',
    };
  }

  if (normalized.includes('financ') || normalized.includes('caixa') || normalized.includes('conta')) {
    return {
      label: 'Consultando movimentações e fluxo financeiro...',
      badge: 'Módulo Financeiro',
      icon: Wallet,
      color: 'text-[#002B5B]',
      bgColor: 'bg-[#002B5B]/10',
      borderColor: 'border-[#002B5B]/30',
    };
  }

  if (normalized.includes('produt') || normalized.includes('item') || normalized.includes('catalogo')) {
    return {
      label: 'Buscando catálogo de produtos e precificação...',
      badge: 'Catálogo de Produtos',
      icon: Boxes,
      color: 'text-[#7C3AED]',
      bgColor: 'bg-[#7C3AED]/10',
      borderColor: 'border-[#7C3AED]/30',
    };
  }

  if (normalized.includes('client') || normalized.includes('pesso') || normalized.includes('forneced')) {
    return {
      label: 'Consultando base de clientes e contatos...',
      badge: 'Base de Clientes',
      icon: Users,
      color: 'text-[#2563EB]',
      bgColor: 'bg-[#2563EB]/10',
      borderColor: 'border-[#2563EB]/30',
    };
  }

  if (normalized.includes('calcul') || normalized.includes('metric') || normalized.includes('estat')) {
    return {
      label: 'Calculando projeções e métricas analíticas...',
      badge: 'Cálculo Analítico',
      icon: Calculator,
      color: 'text-[#0284C7]',
      bgColor: 'bg-[#0284C7]/10',
      borderColor: 'border-[#0284C7]/30',
    };
  }

  const humanName = toolName
    ? toolName.replace(/[_-]/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
    : 'Ferramenta Operacional';

  return {
    label: `Executando habilidade: ${humanName}...`,
    badge: humanName,
    icon: Wrench,
    color: 'text-[#427D9D]',
    bgColor: 'bg-[#F4F7FA]',
    borderColor: 'border-[#002B5B]/15',
  };
};

interface AIAgentLiveStatusProps {
  activeTool?: AIToolCall | null;
  statusText?: string | null;
  provider?: string;
}

/**
 * Pílula animada de status exibida em tempo real enquanto o agente raciocina ou executa ferramentas.
 */
export const AIAgentLiveStatus: React.FC<AIAgentLiveStatusProps> = ({
  activeTool,
  statusText,
  provider = 'gemini',
}) => {
  const meta = activeTool ? getToolMeta(activeTool.tool) : null;
  const ToolIcon = meta ? meta.icon : Cpu;

  return (
    <div className="flex flex-col items-start gap-1.5 my-1 animate-in fade-in slide-in-from-bottom-1 duration-200">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#427D9D]">
        <Sparkles className="w-3 h-3 animate-spin text-[#C98A12]" />
        <span>
          {provider === 'gemini' ? 'Assistente Virtual (Google Gemini)' : 'Assistente Virtual (Servidor Local)'}
        </span>
      </div>

      <div
        className={`flex items-center gap-3 px-3.5 py-2 rounded-2xl text-xs font-semibold shadow-xs border transition-all duration-300 ${
          meta
            ? `${meta.bgColor} ${meta.borderColor} ${meta.color}`
            : 'bg-[#F4F7FA] border-[#002B5B]/10 text-[#5E6878]'
        }`}
      >
        <div className="relative flex items-center justify-center">
          <ToolIcon className="w-4 h-4 shrink-0 animate-pulse" />
          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-current animate-ping opacity-75" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
          <span className="font-bold">
            {meta ? meta.label : statusText || 'Consultando base do ERP e formulando raciocínio...'}
          </span>

          {activeTool?.arguments && Object.keys(activeTool.arguments).length > 0 && (
            <span className="text-[10px] font-mono opacity-80 bg-white/70 px-1.5 py-0.5 rounded border border-current/20">
              {Object.entries(activeTool.arguments)
                .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`)
                .join(', ')}
            </span>
          )}
        </div>

        <Loader2 className="w-3.5 h-3.5 animate-spin ml-auto shrink-0 opacity-70" />
      </div>
    </div>
  );
};

interface AIAgentToolHistoryProps {
  toolCalls?: AIToolCall[];
}

/**
 * Badge expansível com histórico de ferramentas acionadas pelo Agente em uma resposta do Chat.
 */
export const AIAgentToolHistory: React.FC<AIAgentToolHistoryProps> = ({ toolCalls }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!toolCalls || toolCalls.length === 0) {
    return null;
  }

  const count = toolCalls.length;

  return (
    <div className="mb-2.5">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-[#001C3E] hover:bg-white dark:hover:bg-white/10 text-[11px] font-bold text-[#002B5B] dark:text-white border border-[#002B5B]/12 dark:border-white/15 shadow-2xs transition-all duration-150 group"
      >
        <Cpu className="w-3 h-3 text-[#427D9D] dark:text-sky-300 group-hover:scale-110 transition-transform" />
        <span>
          {count === 1 ? '1 consulta ao sistema realizada' : `${count} consultas ao sistema realizadas`}
        </span>
        {isOpen ? (
          <ChevronUp className="w-3 h-3 text-[#5E6878] dark:text-[#9BBEC8]" />
        ) : (
          <ChevronDown className="w-3 h-3 text-[#5E6878] dark:text-[#9BBEC8]" />
        )}
      </button>

      {isOpen && (
        <div className="mt-2 p-2.5 bg-white/90 dark:bg-[#001C3E] rounded-2xl border border-[#002B5B]/10 dark:border-white/15 shadow-xs space-y-2 animate-in fade-in-50 slide-in-from-top-1 duration-150">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8] px-1 flex items-center justify-between">
            <span>Consultas Realizadas no Sistema</span>
            <span className="text-[#2F9E6D] dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Concluídas com sucesso
            </span>
          </div>

          <div className="space-y-1.5">
            {toolCalls.map((tc, idx) => {
              const meta = getToolMeta(tc.tool);
              const Icon = meta.icon;
              const hasArgs = tc.arguments && Object.keys(tc.arguments).length > 0;

              return (
                <div
                  key={`${tc.tool}-${idx}`}
                  className="flex flex-col p-2 rounded-xl bg-[#F8FAFC] dark:bg-[#00244D] border border-[#002B5B]/6 dark:border-white/10 text-xs gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-[#002B5B] dark:text-white">
                      <Icon className={`w-3.5 h-3.5 ${meta.color}`} />
                      <span>{meta.badge}</span>
                      <code className="text-[10px] font-mono text-[#5E6878] dark:text-[#9BBEC8] bg-[#002B5B]/5 dark:bg-white/10 px-1 py-0.2 rounded">
                        {tc.tool}
                      </code>
                    </div>
                    {tc.timestamp && (
                      <span className="text-[9px] text-[#8B95A3] dark:text-[#9BBEC8]/70">
                        {new Date(tc.timestamp).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    )}
                  </div>

                  {hasArgs && (
                    <div className="mt-0.5 text-[10px] font-mono text-[#2E3644] dark:text-slate-200 bg-white dark:bg-[#001528] p-1.5 rounded-lg border border-[#002B5B]/8 dark:border-white/10 overflow-x-auto">
                      <span className="font-semibold text-[#5E6878] dark:text-[#9BBEC8]">Filtros aplicados: </span>
                      <code>{JSON.stringify(tc.arguments)}</code>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
