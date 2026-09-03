import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ProvedorItem, AIProviderId } from '../../types/ai';
import {
  Cloud,
  Server,
  Sparkles,
  Zap,
  Check,
  ChevronDown,
  Search,
  Settings,
  BrainCircuit,
  KeyRound,
  ShieldAlert,
  Cpu,
  Star,
} from 'lucide-react';

export interface AIModelOption {
  providerId: AIProviderId;
  providerName: string;
  providerType: 'cloud' | 'local';
  providerIcon: 'gemini' | 'ollama' | 'openai' | 'claude' | 'generic';
  isAvailable: boolean;
  modelId: string;
  displayName: string;
  badgeText: string;
  badgeVariant: 'fast' | 'pro' | 'local' | 'new' | 'default';
  description?: string;
}

export interface AIModelSelectorProps {
  provedores: ProvedorItem[];
  selectedProvedor: AIProviderId;
  selectedModelo: string;
  onSelect: (provedorId: AIProviderId, modeloId: string) => void;
  onOpenConfig?: () => void;
  defaultProvedor?: AIProviderId;
  defaultModelo?: string;
  onSetAsDefault?: (provedorId: AIProviderId, modeloId: string) => void;
  isKeyMissing?: boolean;
  placement?: 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
  className?: string;
}

// Helper para formatar metadados visuais inteligentes dos modelos
function getModelMetadata(providerId: string, modelId: string): {
  displayName: string;
  badgeText: string;
  badgeVariant: 'fast' | 'pro' | 'local' | 'new' | 'default';
  description?: string;
} {
  const m = modelId.toLowerCase();

  // 1. Google Gemini
  if (providerId === 'gemini' || m.includes('gemini')) {
    // Extrai versão dinâmica caso exista (ex: 3.7, 3.6, 2.0, 1.5)
    const versionMatch = m.match(/gemini-(\d+(?:\.\d+)?)/);
    const versionStr = versionMatch ? versionMatch[1] : '';
    const isFlash = m.includes('flash');
    const isPro = m.includes('pro');

    if (versionStr) {
      const typeLabel = isFlash ? 'Flash' : isPro ? 'Pro' : 'Cloud';
      const isNewGen = parseFloat(versionStr) >= 2.0;

      return {
        displayName: `Gemini ${versionStr} ${typeLabel}`,
        badgeText: isNewGen ? 'Nova Geração' : isFlash ? 'Fast' : 'Thinking',
        badgeVariant: isNewGen ? 'new' : isFlash ? 'fast' : 'pro',
        description: isFlash
          ? 'Ultra rápido e otimizado para operações diárias do ERP'
          : 'Raciocínio aprofundado para relatórios e análises complexas',
      };
    }

    if (m.includes('flash-latest') || isFlash) {
      return {
        displayName: 'Gemini Flash Latest',
        badgeText: 'Fast',
        badgeVariant: 'fast',
        description: 'Ultra rápido e otimizado para operações diárias',
      };
    }

    if (m.includes('pro-latest') || isPro) {
      return {
        displayName: 'Gemini Pro Latest',
        badgeText: 'Thinking',
        badgeVariant: 'pro',
        description: 'Raciocínio aprofundado para relatórios e análises complexas',
      };
    }

    return {
      displayName: modelId,
      badgeText: 'Cloud',
      badgeVariant: 'default',
      description: 'Modelo de inteligência na nuvem Google Gemini',
    };
  }

  // 2. Ollama Local / On-Premises
  if (
    providerId === 'ollama' ||
    m.includes('granite') ||
    m.includes('gemma') ||
    m.includes('llama') ||
    m.includes('mistral') ||
    m.includes('deepseek') ||
    m.includes('qwen')
  ) {
    if (m.includes('granite')) {
      const versionMatch = m.match(/granite(\d+(?:\.\d+)?)/) || m.match(/granite-(\d+(?:\.\d+)?)/);
      const version = versionMatch ? versionMatch[1] : '';
      return {
        displayName: `IBM Granite ${version || modelId}`,
        badgeText: 'Local On-Premises',
        badgeVariant: 'local',
        description: 'Modelo local da IBM otimizado para tarefas corporativas e agentes',
      };
    }
    if (m.includes('gemma')) {
      return {
        displayName: `Google Gemma (${modelId})`,
        badgeText: 'Local On-Premises',
        badgeVariant: 'local',
        description: 'Inferência local leve e precisa no servidor da sua empresa',
      };
    }
    if (m.includes('llama')) {
      return {
        displayName: `Meta Llama (${modelId})`,
        badgeText: 'Local On-Premises',
        badgeVariant: 'local',
        description: 'Modelo open-source de alta performance da Meta',
      };
    }
    if (m.includes('mistral') || m.includes('mixtral')) {
      return {
        displayName: `Mistral AI (${modelId})`,
        badgeText: 'Local On-Premises',
        badgeVariant: 'local',
        description: 'Excelente para raciocínio lógico em português',
      };
    }
    if (m.includes('deepseek') || m.includes('qwen')) {
      return {
        displayName: `DeepSeek / Qwen (${modelId})`,
        badgeText: 'Local On-Premises',
        badgeVariant: 'local',
        description: 'Alta eficiência computacional local',
      };
    }
    return {
      displayName: modelId,
      badgeText: 'Local',
      badgeVariant: 'local',
      description: 'Modelo local instalado no Ollama',
    };
  }

  // 3. Anthropic Claude
  if (providerId === 'claude' || m.includes('claude')) {
    return {
      displayName: m.includes('sonnet') ? 'Claude 3.5 Sonnet' : m.includes('opus') ? 'Claude 3 Opus' : modelId,
      badgeText: 'Thinking',
      badgeVariant: 'pro',
      description: 'Raciocínio sofisticado e geração de texto refinada',
    };
  }

  // 4. OpenAI
  if (providerId === 'openai' || m.includes('gpt')) {
    return {
      displayName: m.includes('4o-mini') ? 'GPT-4o Mini' : m.includes('4o') ? 'GPT-4o' : modelId,
      badgeText: 'Cloud',
      badgeVariant: 'fast',
      description: 'Modelo avançado da OpenAI',
    };
  }

  return {
    displayName: modelId,
    badgeText: 'IA',
    badgeVariant: 'default',
  };
}

export const AIModelSelector: React.FC<AIModelSelectorProps> = ({
  provedores,
  selectedProvedor,
  selectedModelo,
  onSelect,
  onOpenConfig,
  defaultProvedor,
  defaultModelo,
  onSetAsDefault,
  isKeyMissing = false,
  placement = 'bottom-end',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Fecha o dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Foca no input de busca ao abrir
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Monta a lista completa e estruturada de modelos agregados por provedor
  const allModelOptions = useMemo<AIModelOption[]>(() => {
    const options: AIModelOption[] = [];

    provedores.forEach((prov) => {
      const isCloud = prov.id === 'gemini' || prov.id === 'openai' || prov.id === 'claude';
      const pIcon =
        prov.id === 'gemini'
          ? 'gemini'
          : prov.id === 'ollama'
          ? 'ollama'
          : prov.id === 'openai'
          ? 'openai'
          : prov.id === 'claude'
          ? 'claude'
          : 'generic';

      // Se houver modelos cadastrados
      if (prov.modelos && prov.modelos.length > 0) {
        prov.modelos.forEach((modelId) => {
          const meta = getModelMetadata(prov.id, modelId);
          options.push({
            providerId: prov.id,
            providerName: prov.nome,
            providerType: isCloud ? 'cloud' : 'local',
            providerIcon: pIcon,
            isAvailable: prov.disponivel,
            modelId,
            displayName: meta.displayName,
            badgeText: meta.badgeText,
            badgeVariant: meta.badgeVariant,
            description: meta.description,
          });
        });
      } else if (prov.modelo_padrao) {
        const meta = getModelMetadata(prov.id, prov.modelo_padrao);
        options.push({
          providerId: prov.id,
          providerName: prov.nome,
          providerType: isCloud ? 'cloud' : 'local',
          providerIcon: pIcon,
          isAvailable: prov.disponivel,
          modelId: prov.modelo_padrao,
          displayName: meta.displayName,
          badgeText: meta.badgeText,
          badgeVariant: meta.badgeVariant,
          description: meta.description,
        });
      }
    });

    return options;
  }, [provedores]);

  // Modelo atualmente selecionado
  const activeOption = useMemo(() => {
    return (
      allModelOptions.find(
        (opt) => opt.providerId === selectedProvedor && opt.modelId === selectedModelo
      ) ||
      allModelOptions.find((opt) => opt.providerId === selectedProvedor) ||
      allModelOptions[0]
    );
  }, [allModelOptions, selectedProvedor, selectedModelo]);

  // Filtra opções com base no termo de busca
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return allModelOptions;
    const q = searchQuery.toLowerCase().trim();
    return allModelOptions.filter(
      (opt) =>
        opt.displayName.toLowerCase().includes(q) ||
        opt.modelId.toLowerCase().includes(q) ||
        opt.providerName.toLowerCase().includes(q) ||
        opt.badgeText.toLowerCase().includes(q)
    );
  }, [allModelOptions, searchQuery]);

  // Agrupa os modelos por provedor
  const groupedByProvider = useMemo(() => {
    const groups: { [key: string]: AIModelOption[] } = {};
    filteredOptions.forEach((opt) => {
      if (!groups[opt.providerId]) {
        groups[opt.providerId] = [];
      }
      groups[opt.providerId].push(opt);
    });
    return groups;
  }, [filteredOptions]);

  const handleSelectModel = (option: AIModelOption) => {
    onSelect(option.providerId, option.modelId);
    setIsOpen(false);
    setSearchQuery('');
  };

  const badgeStyles = {
    fast: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20',
    pro: 'bg-indigo-500/10 text-indigo-600 border border-indigo-500/20',
    local: 'bg-sky-500/10 text-sky-600 border border-sky-500/20',
    new: 'bg-purple-500/10 text-purple-600 border border-purple-500/20',
    default: 'bg-slate-100 text-slate-600 border border-slate-200',
  };

  const providerIcons = {
    gemini: <Cloud className="w-3.5 h-3.5 text-[#7C3AED]" />,
    ollama: <Server className="w-3.5 h-3.5 text-[#427D9D]" />,
    openai: <Zap className="w-3.5 h-3.5 text-emerald-600" />,
    claude: <BrainCircuit className="w-3.5 h-3.5 text-amber-600" />,
    generic: <Sparkles className="w-3.5 h-3.5 text-[#002B5B]" />,
  };

  // Posicionamento do Dropdown
  const popoverPositionClass = useMemo(() => {
    switch (placement) {
      case 'top-start':
        return 'bottom-full left-0 mb-2 origin-bottom-left';
      case 'top-end':
        return 'bottom-full right-0 mb-2 origin-bottom-right';
      case 'bottom-start':
        return 'top-full left-0 mt-2 origin-top-left';
      case 'bottom-end':
      default:
        return 'top-full right-0 mt-2 origin-top-right';
    }
  }, [placement]);

  return (
    <div ref={containerRef} className={`relative inline-block text-left ${className}`}>
      {/* Botão Trigger Principal Unificado */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all duration-150 shadow-xs focus:outline-none focus:ring-2 focus:ring-[#002B5B]/20 ${
          isOpen
            ? 'bg-white dark:bg-[#001C3E] border-[#002B5B] dark:border-[#427D9D] text-[#002B5B] dark:text-white shadow-md ring-2 ring-[#002B5B]/10 dark:ring-[#427D9D]/20'
            : 'bg-white dark:bg-[#00244D] hover:bg-[#F4F7FA] dark:hover:bg-white/10 border-[#002B5B]/15 dark:border-white/15 text-[#002B5B] dark:text-white'
        }`}
        title={`Modelo Ativo: ${activeOption?.displayName || selectedModelo} (${selectedProvedor})`}
      >
        {/* Ícone do Provedor */}
        <span className="shrink-0">
          {activeOption ? providerIcons[activeOption.providerIcon] : <Sparkles className="w-3.5 h-3.5" />}
        </span>

        {/* Nome do Modelo */}
        <span className="font-bold text-[#002B5B] dark:text-white truncate max-w-[150px] sm:max-w-[200px]">
          {activeOption?.displayName || selectedModelo || 'Selecionar Modelo'}
        </span>

        {/* Mini Badge de Velocidade/Tipo */}
        {activeOption?.badgeText && (
          <span
            className={`hidden sm:inline-flex px-1.5 py-0.2 rounded text-[10px] font-bold uppercase tracking-wider ${
              badgeStyles[activeOption.badgeVariant] || badgeStyles.default
            }`}
          >
            {activeOption.badgeText}
          </span>
        )}

        {/* Alerta de chave ausente se aplicável */}
        {isKeyMissing && selectedProvedor === 'gemini' && (
          <span className="p-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300" title="Chave de API não configurada">
            <KeyRound className="w-3 h-3" />
          </span>
        )}

        {/* Seta Dropdown */}
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#5E6878] dark:text-[#9BBEC8] transition-transform duration-200 ml-0.5 ${
            isOpen ? 'rotate-180 text-[#002B5B] dark:text-white' : ''
          }`}
        />
      </button>

      {/* Popover Dropdown Completo (Estilo IDE / Modern Popover) */}
      {isOpen && (
        <div
          className={`absolute ${popoverPositionClass} w-80 sm:w-96 bg-white dark:bg-[#00244D] text-[#002B5B] dark:text-white rounded-2xl border border-[#002B5B]/15 dark:border-white/15 shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[440px]`}
        >
          {/* Header do Popover com Título e Campo de Busca */}
          <div className="p-3 bg-[#F8FAFC] dark:bg-[#001C3E] border-b border-[#002B5B]/8 dark:border-white/10 space-y-2 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8] flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#002B5B] dark:text-white" /> Modelos de Inteligência Artificial
              </span>
              <span className="text-[10px] font-mono text-[#8B95A3] dark:text-[#9BBEC8]/70">
                {allModelOptions.length} modelos disponíveis
              </span>
            </div>

            {/* Input de Busca Rápida */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#8B95A3] dark:text-[#9BBEC8]/70 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar por nome, provedor (Gemini, Llama, Gemma...)"
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-[#00244D] border border-[#002B5B]/12 dark:border-white/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#002B5B]/20 text-[#2E3644] dark:text-white placeholder:text-[#8B95A3] dark:placeholder:text-[#9BBEC8]/50"
              />
            </div>
          </div>

          {/* Lista de Modelos Agrupados por Provedor */}
          <div className="flex-1 overflow-y-auto p-2 space-y-3 divide-y divide-[#002B5B]/6 dark:divide-white/5 scroll-smooth">
            {Object.keys(groupedByProvider).length === 0 ? (
              <div className="py-8 text-center text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                Nenhum modelo encontrado para "{searchQuery}".
              </div>
            ) : (
              Object.entries(groupedByProvider).map(([providerId, options]) => {
                const provObj = provedores.find((p) => p.id === providerId);
                const isGemini = providerId === 'gemini';
                const isOllama = providerId === 'ollama';

                return (
                  <div key={providerId} className="pt-2 first:pt-0 space-y-1">
                    {/* Cabeçalho do Grupo do Provedor */}
                    <div className="px-2 py-1 flex items-center justify-between text-[11px] font-bold text-[#5E6878] dark:text-[#9BBEC8]">
                      <div className="flex items-center gap-1.5">
                        {isGemini ? (
                          <Cloud className="w-3.5 h-3.5 text-[#7C3AED]" />
                        ) : isOllama ? (
                          <Server className="w-3.5 h-3.5 text-[#427D9D]" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-[#002B5B] dark:text-white" />
                        )}
                        <span className="uppercase tracking-wider text-[#002B5B] dark:text-white">
                          {provObj?.nome || providerId.toUpperCase()}
                        </span>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.2 rounded font-mono font-medium bg-[#002B5B]/5 dark:bg-white/10 text-[#5E6878] dark:text-[#9BBEC8]">
                        {isGemini ? 'Nuvem / BYOK' : isOllama ? 'Local / Offline' : 'API'}
                      </span>
                    </div>

                    {/* Itens / Modelos do Provedor */}
                    <div className="space-y-0.5">
                      {options.map((opt) => {
                        const isSelected =
                          selectedProvedor === opt.providerId && selectedModelo === opt.modelId;

                        return (
                          <button
                            key={`${opt.providerId}-${opt.modelId}`}
                            type="button"
                            onClick={() => handleSelectModel(opt)}
                            className={`w-full text-left p-2.5 rounded-xl transition-all duration-150 flex items-start justify-between gap-2 group ${
                              isSelected
                                ? 'bg-[#002B5B]/8 dark:bg-white/15 border border-[#002B5B]/20 dark:border-white/20 shadow-xs'
                                : 'hover:bg-[#F4F7FA] dark:hover:bg-white/10 border border-transparent'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <div
                                className={`w-4 h-4 rounded-full flex items-center justify-center mt-0.5 shrink-0 transition-colors ${
                                  isSelected
                                    ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white'
                                    : 'border border-[#002B5B]/20 dark:border-white/20 group-hover:border-[#002B5B]/50'
                                }`}
                              >
                                {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span
                                    className={`text-xs font-bold truncate ${
                                      isSelected ? 'text-[#002B5B] dark:text-white' : 'text-[#2E3644] dark:text-slate-100'
                                    }`}
                                  >
                                    {opt.displayName}
                                  </span>

                                  {opt.badgeText && (
                                    <span
                                      className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase tracking-wider ${
                                        badgeStyles[opt.badgeVariant] || badgeStyles.default
                                      }`}
                                    >
                                      {opt.badgeText}
                                    </span>
                                  )}

                                  {defaultProvedor === opt.providerId && defaultModelo === opt.modelId && (
                                    <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase tracking-wider bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 flex items-center gap-0.5">
                                      <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> Padrão
                                    </span>
                                  )}
                                </div>

                                <span className="text-[10px] font-mono text-[#8B95A3] dark:text-[#9BBEC8]/70 block truncate">
                                  {opt.modelId}
                                </span>

                                {opt.description && (
                                  <p className="text-[10px] text-[#5E6878] dark:text-[#9BBEC8] mt-0.5 leading-snug line-clamp-1">
                                    {opt.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Rodapé com Ações: Definir como Padrão + Atalho de Configurações & BYOK */}
          <div className="p-2.5 bg-[#F8FAFC] dark:bg-[#001C3E] border-t border-[#002B5B]/8 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#5E6878] dark:text-[#9BBEC8] shrink-0">
            {onSetAsDefault && activeOption && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSetAsDefault(activeOption.providerId, activeOption.modelId);
                }}
                disabled={activeOption.providerId === defaultProvedor && activeOption.modelId === defaultModelo}
                className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                  activeOption.providerId === defaultProvedor && activeOption.modelId === defaultModelo
                    ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30 cursor-default'
                    : 'bg-white dark:bg-[#00244D] hover:bg-amber-50 dark:hover:bg-amber-500/10 text-[#002B5B] dark:text-white hover:text-amber-800 dark:hover:text-amber-300 border-[#002B5B]/15 dark:border-white/15 hover:border-amber-300 shadow-2xs'
                }`}
                title="Define o modelo atualmente selecionado como o padrão para todas as operações do tenant"
              >
                <Star
                  className={`w-3.5 h-3.5 ${
                    activeOption.providerId === defaultProvedor && activeOption.modelId === defaultModelo
                      ? 'fill-amber-500 text-amber-500'
                      : 'text-[#8B95A3] dark:text-[#9BBEC8]'
                  }`}
                />
                <span>
                  {activeOption.providerId === defaultProvedor && activeOption.modelId === defaultModelo
                    ? 'Modelo Padrão Ativo'
                    : 'Definir como Padrão'}
                </span>
              </button>
            )}

            {onOpenConfig && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenConfig();
                }}
                className="flex items-center gap-1 font-bold text-[#002B5B] dark:text-white hover:text-[#427D9D] dark:hover:text-sky-300 transition-colors py-1 px-2 rounded-lg hover:bg-white dark:hover:bg-white/10 border border-transparent hover:border-[#002B5B]/10 dark:hover:border-white/10 text-[11px] ml-auto"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Configurações & BYOK</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
