import React, { useState, useRef, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { aiService } from '../../services/aiService';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { TypewriterText } from '../../components/ui/TypewriterText';
import { MarkdownRenderer } from '../../components/ui/MarkdownRenderer';
import { AIErrorCard } from '../../components/ui/AIErrorCard';
import { AIModelSelector } from '../../components/ui/AIModelSelector';
import { AIAgentLiveStatus, AIAgentToolHistory } from '../../components/ui/AIAgentActivity';
import { parseAIError, AIErrorInfo } from '../../utils/aiErrorParser';
import {
  Bot,
  Sparkles,
  Send,
  TrendingUp,
  AlertTriangle,
  Package,
  BrainCircuit,
  MessageSquare,
  Zap,
  Loader2,
  Plus,
  Trash2,
  Edit3,
  Search,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Clock,
  Check,
  Cloud,
  Server,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Settings,
  RefreshCw,
  Info,
} from 'lucide-react';
import {
  AIConfiguracaoResponse,
  AIConversaResumoResponse,
  AIInsightsResponse,
  AISugestoesEstoqueResponse,
  TestarChaveResponse,
  AIProviderId,
  AIToolCall,
} from '../../types/ai';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  model?: string;
  provider?: string;
  time: string;
  animate?: boolean;
  isError?: boolean;
  errorInfo?: AIErrorInfo;
  toolCalls?: AIToolCall[];
  isStreaming?: boolean;
}

export const AIAssistantPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'chat' | 'insights' | 'estoque' | 'configuracoes'>('chat');

  // Estado da conversa ativa
  const [selectedConversaId, setSelectedConversaId] = useState<number | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchConversa, setSearchConversa] = useState('');

  // Provedor e modelo selecionados na sessão de chat/análises
  const [selectedProvedor, setSelectedProvedor] = useState<AIProviderId>('gemini');
  const [selectedModelo, setSelectedModelo] = useState<string>('');

  // Modais de ação de conversas
  const [conversaToDelete, setConversaToDelete] = useState<AIConversaResumoResponse | null>(null);
  const [conversaToRename, setConversaToRename] = useState<AIConversaResumoResponse | null>(null);
  const [renameTitleInput, setRenameTitleInput] = useState('');

  // Formulário de envio do chat
  const [prompt, setPrompt] = useState('');
  const [contexto, setContexto] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'ai',
      text: 'Olá! Sou o Assistente de Inteligência Artificial do IntelliData ERP. Posso analisar suas vendas, sugerir compras para o estoque e responder dúvidas operacionais em tempo real. Como posso ajudar hoje?',
      model: 'gemini-flash-latest',
      provider: 'gemini',
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      animate: false,
    },
  ]);

  // Estados da aba de Configuração & BYOK
  const [geminiApiKeyInput, setGeminiApiKeyInput] = useState('');
  const [geminiModeloConfig, setGeminiModeloConfig] = useState('');
  const [ollamaModeloConfig, setOllamaModeloConfig] = useState('');
  const [provedorPadraoConfig, setProvedorPadraoConfig] = useState<AIProviderId>('gemini');
  const [testeResultado, setTesteResultado] = useState<TestarChaveResponse | null>(null);
  const [configSuccessMsg, setConfigSuccessMsg] = useState<string | null>(null);

  const [insightsData, setInsightsData] = useState<AIInsightsResponse | null>(null);
  const [insightsError, setInsightsError] = useState<AIErrorInfo | null>(null);

  const [estoqueData, setEstoqueData] = useState<AISugestoesEstoqueResponse | null>(null);
  const [estoqueError, setEstoqueError] = useState<AIErrorInfo | null>(null);

  // Queries
  const provedoresQuery = useQuery({
    queryKey: ['ai-provedores'],
    queryFn: aiService.listarProvedores,
  });

  const configuracaoQuery = useQuery({
    queryKey: ['ai-configuracao'],
    queryFn: aiService.obterConfiguracao,
  });

  const conversasQuery = useQuery({
    queryKey: ['ai-conversas'],
    queryFn: aiService.listarConversas,
  });

  const conversaDetalheQuery = useQuery({
    queryKey: ['ai-conversa', selectedConversaId],
    queryFn: () => aiService.obterConversa(selectedConversaId!),
    enabled: selectedConversaId !== null,
  });

  // Inicializa preferências com base na configuração do tenant
  useEffect(() => {
    if (configuracaoQuery.data) {
      const cfg = configuracaoQuery.data;
      setProvedorPadraoConfig(cfg.provedor_padrao);
      setGeminiModeloConfig(cfg.gemini_modelo);
      setOllamaModeloConfig(cfg.ollama_modelo);

      // Se ainda não escolheu manualmente na sessão
      if (!selectedModelo) {
        setSelectedProvedor(cfg.provedor_padrao);
        setSelectedModelo(cfg.provedor_padrao === 'gemini' ? cfg.gemini_modelo : cfg.ollama_modelo);
      }
    }
  }, [configuracaoQuery.data]);

  const lastLoadedConversaIdRef = useRef<number | null>(null);

  // Sincroniza mensagens apenas quando o usuário troca explicitamente de conversa
  useEffect(() => {
    if (selectedConversaId !== null) {
      if (
        selectedConversaId !== lastLoadedConversaIdRef.current &&
        conversaDetalheQuery.data &&
        conversaDetalheQuery.data.id === selectedConversaId
      ) {
        const historicalMessages: ChatMessage[] = conversaDetalheQuery.data.mensagens.map((msg) => ({
          id: `msg-${msg.id}`,
          sender: msg.role === 'user' ? 'user' : 'ai',
          text: msg.conteudo,
          model: msg.modelo || undefined,
          provider: msg.modelo?.includes('gemini') ? 'gemini' : 'ollama',
          time: new Date(msg.criado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          animate: false,
        }));
        setMessages(historicalMessages);
        lastLoadedConversaIdRef.current = selectedConversaId;
      }
    } else if (selectedConversaId === null && lastLoadedConversaIdRef.current !== null) {
      setMessages([
        {
          id: 'welcome-msg',
          sender: 'ai',
          text: 'Olá! Sou o Assistente de Inteligência Artificial do IntelliData ERP. Posso analisar suas vendas, sugerir compras para o estoque e responder dúvidas operacionais em tempo real. Como posso ajudar hoje?',
          model: selectedModelo || 'gemini-flash-latest',
          provider: selectedProvedor,
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          animate: false,
        },
      ]);
      lastLoadedConversaIdRef.current = null;
    }
  }, [selectedConversaId, conversaDetalheQuery.data]);

  // Mutations
  // Estados de streaming do chat & visualização de tools
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [activeLiveTool, setActiveLiveTool] = useState<AIToolCall | null>(null);
  const [activeLiveStatus, setActiveLiveStatus] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Cancela stream ativo caso o componente seja desmontado
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const executeSendChat = async (
    textToSend: string,
    providerOverride?: AIProviderId,
    modelOverride?: string
  ) => {
    if (!textToSend.trim() || isChatLoading) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const currentProvider = providerOverride || selectedProvedor;
    const currentModel =
      modelOverride ||
      selectedModelo ||
      (currentProvider === 'gemini'
        ? (geminiProvedor?.modelo_padrao || configuracaoQuery.data?.gemini_modelo || 'gemini-flash-latest')
        : (ollamaProvedor?.modelo_padrao || configuracaoQuery.data?.ollama_modelo || 'gemma4:e4b'));

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      animate: false,
    };

    const liveMsgId = `ai-live-${Date.now()}`;
    const liveAiMsg: ChatMessage = {
      id: liveMsgId,
      sender: 'ai',
      text: '',
      model: currentModel,
      provider: currentProvider,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      animate: false,
      toolCalls: [],
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMsg, liveAiMsg]);
    setPrompt('');
    setIsChatLoading(true);
    setActiveLiveTool(null);
    setActiveLiveStatus('Consultando base do ERP e formulando raciocínio...');

    try {
      await aiService.chatStream(
        {
          prompt: textToSend,
          conversa_id: selectedConversaId,
          contexto_adicional: contexto.trim() ? contexto : undefined,
          provedor: currentProvider,
          modelo: currentModel || undefined,
        },
        {
          onToolCall: (toolCall) => {
            setActiveLiveTool(toolCall);
            setMessages((prev) =>
              prev.map((m) =>
                m.id === liveMsgId
                  ? { ...m, toolCalls: [...(m.toolCalls || []), toolCall] }
                  : m
              )
            );
          },
          onChunk: (_chunk, accumulated) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === liveMsgId ? { ...m, text: accumulated } : m))
            );
          },
          onStatus: (status) => {
            setActiveLiveStatus(status);
          },
          onDone: (response, accumulatedTools) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === liveMsgId
                  ? {
                      ...m,
                      id: `ai-${response.mensagem_assistente_id || Date.now()}`,
                      text: response.resposta || m.text,
                      model: response.modelo || currentModel,
                      provider: response.provedor || currentProvider,
                      toolCalls: accumulatedTools && accumulatedTools.length > 0 ? accumulatedTools : m.toolCalls,
                      isStreaming: false,
                      animate: false,
                    }
                  : m
              )
            );

            if (response.conversa_id) {
              lastLoadedConversaIdRef.current = response.conversa_id;
              if (selectedConversaId !== response.conversa_id) {
                setSelectedConversaId(response.conversa_id);
              }
            }

            queryClient.invalidateQueries({ queryKey: ['ai-conversas'] });
          },
          onError: (error) => {
            const parsed = parseAIError(error, currentProvider, textToSend);
            setMessages((prev) =>
              prev.map((m) =>
                m.id === liveMsgId
                  ? {
                      ...m,
                      id: `err-${Date.now()}`,
                      text: parsed.description,
                      model: currentModel,
                      provider: currentProvider,
                      isError: true,
                      errorInfo: parsed,
                      isStreaming: false,
                    }
                  : m
              )
            );
          },
        },
        abortController.signal
      );
    } catch (error: any) {
      if (abortController.signal.aborted) return;
      const parsed = parseAIError(error, currentProvider, textToSend);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === liveMsgId
            ? {
                ...m,
                id: `err-${Date.now()}`,
                text: parsed.description,
                model: currentModel,
                provider: currentProvider,
                isError: true,
                errorInfo: parsed,
                isStreaming: false,
              }
            : m
        )
      );
    } finally {
      setIsChatLoading(false);
      setActiveLiveTool(null);
      setActiveLiveStatus(null);
      abortControllerRef.current = null;
    }
  };

  const renameMutation = useMutation({
    mutationFn: ({ id, titulo }: { id: number; titulo: string }) =>
      aiService.renomearConversa(id, { titulo }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-conversas'] });
      if (selectedConversaId) {
        queryClient.invalidateQueries({ queryKey: ['ai-conversa', selectedConversaId] });
      }
      setConversaToRename(null);
      setRenameTitleInput('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => aiService.excluirConversa(id),
    onSuccess: (_, deletedId) => {
      if (selectedConversaId === deletedId) {
        setSelectedConversaId(null);
      }
      queryClient.invalidateQueries({ queryKey: ['ai-conversas'] });
      setConversaToDelete(null);
    },
  });

  const testarChaveMutation = useMutation({
    mutationFn: aiService.testarChaveGemini,
    onSuccess: (data) => {
      setTesteResultado(data);
    },
  });

  const salvarConfigMutation = useMutation({
    mutationFn: aiService.atualizarConfiguracao,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['ai-configuracao'] });
      queryClient.invalidateQueries({ queryKey: ['ai-provedores'] });
      setConfigSuccessMsg('Configurações de IA salvas com sucesso!');
      setGeminiApiKeyInput('');
      setTesteResultado(null);
      setTimeout(() => setConfigSuccessMsg(null), 4000);
    },
  });

  const insightsMutation = useMutation({
    mutationFn: () => aiService.insightsVendas({ provedor: selectedProvedor, modelo: selectedModelo || undefined }),
    onMutate: () => {
      setInsightsError(null);
    },
    onSuccess: (data) => {
      setInsightsData(data);
      setInsightsError(null);
    },
    onError: (error: any) => {
      setInsightsError(parseAIError(error, selectedProvedor));
    },
  });

  const estoqueMutation = useMutation({
    mutationFn: () => aiService.sugestoesEstoque({ provedor: selectedProvedor, modelo: selectedModelo || undefined }),
    onMutate: () => {
      setEstoqueError(null);
    },
    onSuccess: (data) => {
      setEstoqueData(data);
      setEstoqueError(null);
    },
    onError: (error: any) => {
      setEstoqueError(parseAIError(error, selectedProvedor));
    },
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior });
    }
  };

  useEffect(() => {
    scrollToBottom('smooth');
  }, [messages, isChatLoading]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isChatLoading) return;
    executeSendChat(prompt);
  };

  const handleRetryChat = (failedPrompt?: string) => {
    const textToSend = failedPrompt || prompt;
    if (!textToSend.trim() || isChatLoading) return;
    executeSendChat(textToSend);
  };

  const handleSwitchAndRetry = (targetProvider: AIProviderId, failedPrompt?: string) => {
    setSelectedProvedor(targetProvider);
    const targetModel =
      targetProvider === 'gemini'
        ? (geminiProvedor?.modelo_padrao || configuracaoQuery.data?.gemini_modelo || 'gemini-flash-latest')
        : (ollamaProvedor?.modelo_padrao || configuracaoQuery.data?.ollama_modelo || 'gemma4:e4b');
    setSelectedModelo(targetModel);

    const textToSend = failedPrompt || prompt;
    if (!textToSend.trim() || isChatLoading) return;
    executeSendChat(textToSend, targetProvider, targetModel);
  };

  const handleQuickPrompt = (quickText: string) => {
    setPrompt(quickText);
  };

  const handleStartNewChat = () => {
    setSelectedConversaId(null);
    setPrompt('');
  };

  const handleOpenRename = (conversa: AIConversaResumoResponse, e: React.MouseEvent) => {
    e.stopPropagation();
    setConversaToRename(conversa);
    setRenameTitleInput(conversa.titulo);
  };

  const handleOpenDelete = (conversa: AIConversaResumoResponse, e: React.MouseEvent) => {
    e.stopPropagation();
    setConversaToDelete(conversa);
  };

  const handleConfirmRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conversaToRename || !renameTitleInput.trim()) return;
    renameMutation.mutate({
      id: conversaToRename.id,
      titulo: renameTitleInput.trim(),
    });
  };

  const handleConfirmDelete = () => {
    if (!conversaToDelete) return;
    deleteMutation.mutate(conversaToDelete.id);
  };

  const handleTestarChave = () => {
    if (!geminiApiKeyInput.trim()) return;
    testarChaveMutation.mutate({ gemini_api_key: geminiApiKeyInput.trim() });
  };

  const handleSalvarConfiguracoes = (e: React.FormEvent) => {
    e.preventDefault();
    salvarConfigMutation.mutate({
      provedor_padrao: provedorPadraoConfig,
      gemini_api_key: geminiApiKeyInput.trim() || undefined,
      gemini_modelo: geminiModeloConfig || undefined,
      ollama_modelo: ollamaModeloConfig || undefined,
    });
  };

  const handleRemoverChave = () => {
    if (window.confirm('Deseja realmente remover a chave de API cadastrada da empresa?')) {
      salvarConfigMutation.mutate({
        remover_gemini_api_key: true,
      });
    }
  };

  const handleSetModelAsDefault = (prov: AIProviderId, mod: string) => {
    salvarConfigMutation.mutate({
      provedor_padrao: prov,
      gemini_modelo: prov === 'gemini' ? mod : undefined,
      ollama_modelo: prov === 'ollama' ? mod : undefined,
    });
  };

  const defaultProvedor = configuracaoQuery.data?.provedor_padrao;
  const defaultModelo =
    defaultProvedor === 'gemini'
      ? configuracaoQuery.data?.gemini_modelo
      : configuracaoQuery.data?.ollama_modelo;

  const formatDataRelativa = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const now = new Date();
      const isToday = d.toDateString() === now.toDateString();
      if (isToday) {
        return `Hoje às ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
      }
      return d.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const filteredConversas = (conversasQuery.data || []).filter((c) =>
    c.titulo.toLowerCase().includes(searchConversa.toLowerCase())
  );

  const activeConversaObj = (conversasQuery.data || []).find((c) => c.id === selectedConversaId);
  const provedoresList = provedoresQuery.data?.provedores || [];
  const geminiProvedor = provedoresList.find((p) => p.id === 'gemini');
  const ollamaProvedor = provedoresList.find((p) => p.id === 'ollama');
  const activeProvedorObj = provedoresList.find((p) => p.id === selectedProvedor);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#002B5B] dark:text-white tracking-tight flex items-center gap-2">
            <Bot className="w-7 h-7 text-[#427D9D] dark:text-sky-300" />
            Assistente de IA Operations Core
          </h1>
          <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] mt-1">
            Inteligência híbrida conectada ao Google Gemini (Nuvem / BYOK) e Ollama (Servidor Local).
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-white dark:bg-[#00244D] p-1 rounded-2xl border border-[#002B5B]/10 dark:border-white/15 shadow-xs flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'chat'
                ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-sm'
                : 'text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Chat IA
          </button>
          <button
            onClick={() => {
              setActiveTab('insights');
              if (!insightsData) insightsMutation.mutate();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'insights'
                ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-sm'
                : 'text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Insights Vendas
          </button>
          <button
            onClick={() => {
              setActiveTab('estoque');
              if (!estoqueData) estoqueMutation.mutate();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'estoque'
                ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-sm'
                : 'text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            Plano Estoque
          </button>
          <button
            onClick={() => setActiveTab('configuracoes')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'configuracoes'
                ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-sm'
                : 'text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Configurações & BYOK
          </button>
        </div>
      </div>

      {/* TAB 1: CHAT INTERATIVO COM SELEÇÃO DE PROVEDOR E PERSISTÊNCIA */}
      {activeTab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Chat Area */}
          <div className="lg:col-span-8 xl:col-span-8 2xl:col-span-9 flex flex-col md:flex-row h-[calc(100vh-14rem)] min-h-[600px] max-h-[920px] bg-white dark:bg-[#00244D] rounded-3xl border border-[#002B5B]/10 dark:border-white/15 shadow-md overflow-hidden relative transition-colors">
            {/* Sidebar de Histórico de Conversas */}
            <div
              className={`${
                isSidebarOpen ? 'w-full md:w-72' : 'hidden md:flex md:w-16'
              } bg-[#F8FAFC] dark:bg-[#001C3E] border-r border-[#002B5B]/10 dark:border-white/10 flex flex-col transition-all duration-200 shrink-0`}
            >
              {/* Header do Sidebar */}
              <div className="p-3 border-b border-[#002B5B]/8 dark:border-white/10 flex items-center justify-between gap-2">
                {isSidebarOpen ? (
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleStartNewChat}
                      className="flex-1 justify-center gap-1.5 shadow-xs font-semibold text-xs"
                      leftIcon={<Plus className="w-4 h-4" />}
                    >
                      Nova Conversa
                    </Button>
                    <button
                      onClick={() => setIsSidebarOpen(false)}
                      title="Recolher histórico"
                      className="p-1.5 rounded-lg text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white hover:bg-[#002B5B]/5 dark:hover:bg-white/10 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsSidebarOpen(true)}
                    title="Expandir histórico de chats"
                    className="w-full py-2 flex flex-col items-center justify-center text-[#002B5B] dark:text-white hover:bg-[#002B5B]/5 dark:hover:bg-white/10 rounded-xl transition-colors"
                  >
                    <Plus className="w-5 h-5 mb-1" />
                    <ChevronRight className="w-4 h-4 text-[#5E6878] dark:text-[#9BBEC8]" />
                  </button>
                )}
              </div>

              {/* Busca de Conversas */}
              {isSidebarOpen && (
                <div className="p-2.5 border-b border-[#002B5B]/6 dark:border-white/10">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#5E6878] dark:text-[#9BBEC8] absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Buscar conversas..."
                      value={searchConversa}
                      onChange={(e) => setSearchConversa(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#002B5B]/20 text-[#2E3644] dark:text-white placeholder:text-[#8B95A3] dark:placeholder:text-[#9BBEC8]/50"
                    />
                  </div>
                </div>
              )}

              {/* Lista de Sessões / Conversas */}
              {isSidebarOpen ? (
                <div className="flex-1 overflow-y-auto p-2 space-y-1 scroll-smooth">
                  {conversasQuery.isLoading ? (
                    <div className="flex flex-col items-center justify-center py-10 text-[#5E6878] dark:text-[#9BBEC8] text-xs gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-[#427D9D]" />
                      <span>Carregando histórico...</span>
                    </div>
                  ) : filteredConversas.length === 0 ? (
                    <div className="text-center py-8 px-3 text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                      <MessageCircle className="w-6 h-6 mx-auto mb-2 text-[#427D9D]/50" />
                      {searchConversa ? 'Nenhuma conversa encontrada.' : 'Nenhuma conversa salva ainda.'}
                    </div>
                  ) : (
                    filteredConversas.map((conversa) => {
                      const isSelected = selectedConversaId === conversa.id;
                      return (
                        <div
                          key={conversa.id}
                          onClick={() => setSelectedConversaId(conversa.id)}
                          className={`group relative p-2.5 rounded-xl cursor-pointer transition-all border ${
                            isSelected
                              ? 'bg-white dark:bg-[#00244D] border-[#427D9D] shadow-xs'
                              : 'bg-transparent border-transparent hover:bg-white/80 dark:hover:bg-white/10 hover:border-[#002B5B]/8 dark:hover:border-white/10 text-[#5E6878] dark:text-[#9BBEC8]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1 mb-1">
                            <h4
                              className={`text-xs font-bold truncate flex-1 ${
                                isSelected ? 'text-[#002B5B] dark:text-white' : 'text-[#2E3644] dark:text-slate-200'
                              }`}
                              title={conversa.titulo}
                            >
                              {conversa.titulo}
                            </h4>

                            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={(e) => handleOpenRename(conversa, e)}
                                title="Renomear título"
                                className="p-1 rounded text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white hover:bg-[#002B5B]/8 dark:hover:bg-white/10 transition-colors"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={(e) => handleOpenDelete(conversa, e)}
                                title="Excluir conversa"
                                className="p-1 rounded text-[#C63B3B] dark:text-rose-400 hover:bg-[#C63B3B]/10 transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-[#8B95A3] dark:text-[#9BBEC8]/70">
                            <span className="flex items-center gap-1">
                              <Clock className="w-2.5 h-2.5" />
                              {formatDataRelativa(conversa.atualizado_em)}
                            </span>
                            <span className="font-semibold px-1.5 py-0.2 bg-[#002B5B]/6 dark:bg-white/10 rounded text-[#002B5B] dark:text-white">
                              {conversa.total_mensagens} msgs
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto p-1 space-y-2 flex flex-col items-center">
                  {(conversasQuery.data || []).map((conversa) => {
                    const isSelected = selectedConversaId === conversa.id;
                    return (
                      <button
                        key={conversa.id}
                        onClick={() => setSelectedConversaId(conversa.id)}
                        title={`${conversa.titulo} (${conversa.total_mensagens} msgs)`}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                          isSelected
                            ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-xs'
                            : 'text-[#5E6878] dark:text-[#9BBEC8] hover:bg-[#002B5B]/8 dark:hover:bg-white/10'
                        }`}
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Caixa Principal de Chat */}
            <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#00244D]">
              {/* Header do Chat Ativo + Seletor de Modelo e Provedor */}
              <div className="px-4 py-2.5 border-b border-[#002B5B]/8 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-gradient-to-r from-white to-[#F8FAFC] dark:from-[#00244D] dark:to-[#001C3E]">
                <div className="flex items-center gap-2 overflow-hidden">
                  {!isSidebarOpen && (
                    <button
                      onClick={() => setIsSidebarOpen(true)}
                      className="p-1.5 rounded-lg text-[#5E6878] hover:text-[#002B5B] hover:bg-[#002B5B]/5 transition-colors mr-1"
                      title="Abrir histórico"
                    >
                      <ChevronRight className="w-4 h-4 text-[#5E6878] dark:text-[#9BBEC8]" />
                    </button>
                  )}
                  <div className="truncate">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-[#002B5B] dark:text-white truncate">
                        {activeConversaObj ? activeConversaObj.titulo : 'Nova Conversa'}
                      </h3>
                      {activeConversaObj && (
                        <button
                          onClick={(e) => handleOpenRename(activeConversaObj, e)}
                          className="p-1 text-[#8B95A3] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white transition-colors"
                          title="Editar título"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <p className="text-[10px] text-[#5E6878] dark:text-[#9BBEC8]">
                      {activeConversaObj
                        ? `Sessão persistida no banco • ${activeConversaObj.total_mensagens} interações`
                        : 'Sessão em tempo real • Conectada ao banco do tenant'}
                    </p>
                  </div>
                </div>

                {/* Seletor Unificado de Modelos de IA (Escalável para N IAs) */}
                <div className="flex items-center gap-2 shrink-0">
                  <AIModelSelector
                    provedores={provedoresList}
                    selectedProvedor={selectedProvedor}
                    selectedModelo={selectedModelo}
                    defaultProvedor={defaultProvedor}
                    defaultModelo={defaultModelo}
                    onSelect={(prov, mod) => {
                      setSelectedProvedor(prov);
                      setSelectedModelo(mod);
                    }}
                    onSetAsDefault={handleSetModelAsDefault}
                    onOpenConfig={() => setActiveTab('configuracoes')}
                    isKeyMissing={configuracaoQuery.data?.origem_chave_gemini === 'nenhuma'}
                    placement="bottom-end"
                  />
                </div>
              </div>

              {/* Alerta caso o Gemini esteja selecionado mas sem chave configurada */}
              {selectedProvedor === 'gemini' &&
                configuracaoQuery.data?.origem_chave_gemini === 'nenhuma' && (
                  <div className="bg-[#FAEFD6] dark:bg-amber-500/10 px-4 py-2 border-b border-[#C98A12]/30 dark:border-amber-500/20 flex items-center justify-between text-xs text-[#C98A12] dark:text-amber-300">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        Nenhuma chave do Google Gemini foi cadastrada. Configure seu BYOK para inferência rápida na nuvem.
                      </span>
                    </div>
                    <button
                      onClick={() => setActiveTab('configuracoes')}
                      className="font-bold underline text-[#002B5B] dark:text-sky-300 hover:opacity-80"
                    >
                      Cadastrar Chave
                    </button>
                  </div>
                )}

              {/* Feed de Mensagens */}
              <div ref={chatContainerRef} className="flex-1 p-6 overflow-y-auto space-y-4 scroll-smooth">
                {conversaDetalheQuery.isLoading ? (
                  <div className="flex flex-col items-center justify-center h-full text-[#5E6878] dark:text-[#9BBEC8] gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-[#427D9D]" />
                    <span className="text-xs font-medium">Recuperando mensagens da conversa...</span>
                  </div>
                ) : (
                  <>
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold text-[#5E6878] dark:text-[#9BBEC8] uppercase">
                            {msg.sender === 'user' ? 'Você' : 'IntelliData AI Agent'}
                          </span>
                          {msg.provider && (
                            <span
                              className={`text-[9px] px-1.5 py-0.2 rounded font-semibold flex items-center gap-1 ${
                                msg.provider === 'gemini'
                                  ? 'bg-[#7C3AED]/10 dark:bg-purple-500/20 text-[#7C3AED] dark:text-purple-300'
                                  : 'bg-[#427D9D]/10 dark:bg-sky-500/20 text-[#427D9D] dark:text-sky-300'
                              }`}
                            >
                              {msg.provider === 'gemini' ? (
                                <Cloud className="w-2.5 h-2.5" />
                              ) : (
                                <Server className="w-2.5 h-2.5" />
                              )}
                              {msg.provider === 'gemini' ? 'Gemini Cloud' : 'Ollama Local'}
                            </span>
                          )}
                          {msg.model && (
                            <span className="text-[9px] bg-[#002B5B]/5 dark:bg-white/10 text-[#5E6878] dark:text-[#9BBEC8] px-1.5 py-0.2 rounded font-mono">
                              {msg.model}
                            </span>
                          )}
                          <span className="text-[10px] text-[#8B95A3] dark:text-[#9BBEC8]/70">{msg.time}</span>
                        </div>

                        {msg.isError && msg.errorInfo ? (
                          <div className="max-w-[95%] sm:max-w-[85%] w-full">
                            <AIErrorCard
                              errorInfo={msg.errorInfo}
                              onRetry={(failedPrompt) => handleRetryChat(failedPrompt)}
                              onSwitchProviderAndRetry={(targetProvider, failedPrompt) =>
                                handleSwitchAndRetry(targetProvider, failedPrompt)
                              }
                              onOpenConfig={() => setActiveTab('configuracoes')}
                            />
                          </div>
                        ) : (
                          <div
                            className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${
                              msg.sender === 'user'
                                ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white rounded-tr-xs shadow-xs'
                                : 'bg-[#F4F7FA] dark:bg-[#001C3E] text-[#2E3644] dark:text-slate-100 border border-[#002B5B]/8 dark:border-white/10 rounded-tl-xs shadow-xs'
                            }`}
                          >
                            {msg.sender === 'user' ? (
                              <span className="whitespace-pre-wrap">{msg.text}</span>
                            ) : (
                              <>
                                {/* Histórico de Ferramentas / Tool Calls do Agente */}
                                <AIAgentToolHistory toolCalls={msg.toolCalls} />

                                {/* Durante Streaming: se estiver executando ferramentas ou sem texto ainda */}
                                {msg.isStreaming && (!msg.text || activeLiveTool) && (
                                  <AIAgentLiveStatus
                                    activeTool={activeLiveTool}
                                    statusText={activeLiveStatus}
                                    provider={msg.provider || selectedProvedor}
                                  />
                                )}

                                {/* Conteúdo Textual */}
                                {msg.text ? (
                                  msg.isStreaming ? (
                                    <MarkdownRenderer content={msg.text} />
                                  ) : msg.animate ? (
                                    <TypewriterText
                                      text={msg.text}
                                      animate={true}
                                      markdown={true}
                                      onTick={() => scrollToBottom('auto')}
                                      onComplete={() => {
                                        setMessages((prev) =>
                                          prev.map((m) => (m.id === msg.id ? { ...m, animate: false } : m))
                                        );
                                      }}
                                    />
                                  ) : (
                                    <MarkdownRenderer content={msg.text} />
                                  )
                                ) : msg.isStreaming ? null : (
                                  <span className="text-xs text-[#5E6878] dark:text-[#9BBEC8] italic">Resposta vazia retornada pela IA.</span>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    ))}

                    {isChatLoading && !messages.some((m) => m.isStreaming) && (
                      <div className="flex flex-col items-start">
                        <AIAgentLiveStatus
                          activeTool={activeLiveTool}
                          statusText={activeLiveStatus}
                          provider={selectedProvedor}
                        />
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Form de Envio com Seletor de Modelo Estilo IDE */}
              <form onSubmit={handleSendChat} className="p-3 sm:p-4 bg-[#EDF1F6] dark:bg-[#001C3E] border-t border-[#002B5B]/10 dark:border-white/10 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Pergunte sobre clientes, vendas, saldo de estoque ou finanças..."
                    className="flex-1 bg-white dark:bg-[#00244D] border border-[#002B5B]/14 dark:border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5B]/20 text-[#2E3644] dark:text-white placeholder:text-[#8B95A3] dark:placeholder:text-[#9BBEC8]/50"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isChatLoading}
                    disabled={!prompt.trim() || isChatLoading}
                    rightIcon={<Send className="w-4 h-4" />}
                  >
                    Enviar
                  </Button>
                </div>

                {/* Barra Inferior do Chat: Seletor de Modelo + Dica de Teclado */}
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <AIModelSelector
                      provedores={provedoresList}
                      selectedProvedor={selectedProvedor}
                      selectedModelo={selectedModelo}
                      defaultProvedor={defaultProvedor}
                      defaultModelo={defaultModelo}
                      onSelect={(prov, mod) => {
                        setSelectedProvedor(prov);
                        setSelectedModelo(mod);
                      }}
                      onSetAsDefault={handleSetModelAsDefault}
                      onOpenConfig={() => setActiveTab('configuracoes')}
                      isKeyMissing={configuracaoQuery.data?.origem_chave_gemini === 'nenhuma'}
                      placement="top-start"
                    />
                  </div>
                  <span className="text-[10px] text-[#8B95A3] dark:text-[#9BBEC8] font-medium hidden sm:inline">
                    Pressione <strong>Enter</strong> para enviar a pergunta
                  </span>
                </div>
              </form>
            </div>
          </div>

          {/* Painel Lateral: Contexto & Sugestões Rápidas */}
          <div className="lg:col-span-4 xl:col-span-4 2xl:col-span-3 space-y-4">
            <Card padding="md" className="space-y-4 border border-[#427D9D]/30 dark:border-white/15 bg-gradient-to-br from-white to-[#F4F8FA] dark:from-[#00244D] dark:to-[#001C3E]">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-[#427D9D] dark:text-sky-300" />
                <h3 className="font-bold text-[#002B5B] dark:text-white text-sm">Contexto Adicional da Empresa</h3>
              </div>
              <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                Adicione instruções específicas para a IA personalizar a análise das operações.
              </p>
              <Input
                placeholder="Ex: Empresa de Varejo de Eletrônicos em SP"
                value={contexto}
                onChange={(e) => setContexto(e.target.value)}
              />
            </Card>

            <Card padding="md" className="space-y-3 bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15">
              <h4 className="text-xs uppercase font-extrabold tracking-wider text-[#002B5B] dark:text-white flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#C98A12] dark:text-amber-400" /> Sugestões de Perguntas
              </h4>

              <div className="space-y-2">
                {[
                  'Como posso melhorar a margem de lucro este mês?',
                  'Quais produtos apresentam maior risco de desabastecimento?',
                  'Gere uma recomendação de compra para reposição.',
                  'Qual é a projeção de faturamento com base no histórico?',
                ].map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuickPrompt(q)}
                    className="w-full text-left text-xs p-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#001C3E] hover:bg-[#002B5B]/5 dark:hover:bg-white/10 text-[#2E3644] dark:text-slate-200 font-medium border border-[#002B5B]/8 dark:border-white/10 transition-colors flex items-center justify-between group"
                  >
                    <span>{q}</span>
                    <Sparkles className="w-3 h-3 text-[#427D9D] dark:text-sky-300 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2" />
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: INSIGHTS EXECUTIVOS DE VENDAS */}
      {activeTab === 'insights' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-[#002B5B] dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#2F9E6D] dark:text-emerald-400" /> Parecer Executivo de Vendas
            </h2>
            <div className="flex items-center gap-2">
              {/* Seletor Unificado de Modelo */}
              <AIModelSelector
                provedores={provedoresList}
                selectedProvedor={selectedProvedor}
                selectedModelo={selectedModelo}
                defaultProvedor={defaultProvedor}
                defaultModelo={defaultModelo}
                onSelect={(prov, mod) => {
                  setSelectedProvedor(prov);
                  setSelectedModelo(mod);
                }}
                onSetAsDefault={handleSetModelAsDefault}
                onOpenConfig={() => setActiveTab('configuracoes')}
                isKeyMissing={configuracaoQuery.data?.origem_chave_gemini === 'nenhuma'}
                placement="bottom-end"
              />

              <Button
                variant="outline"
                size="sm"
                isLoading={insightsMutation.isPending}
                onClick={() => insightsMutation.mutate()}
              >
                Recalcular Insights
              </Button>
            </div>
          </div>

          {insightsMutation.isPending ? (
            <Card padding="lg" className="text-center py-16 bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15">
              <Loader2 className="w-8 h-8 animate-spin text-[#427D9D] mx-auto mb-3" />
              <p className="text-sm font-semibold text-[#002B5B] dark:text-white">
                Processando modelo de IA ({selectedProvedor.toUpperCase()}) sobre transações e faturamento do tenant...
              </p>
            </Card>
          ) : insightsError ? (
            <div className="space-y-4">
              <AIErrorCard
                errorInfo={insightsError}
                onRetry={() => insightsMutation.mutate()}
                onSwitchProviderAndRetry={(targetProvider) => {
                  setSelectedProvedor(targetProvider);
                  const targetModel =
                    targetProvider === 'gemini'
                      ? (geminiProvedor?.modelo_padrao || configuracaoQuery.data?.gemini_modelo || 'gemini-flash-latest')
                      : (ollamaProvedor?.modelo_padrao || configuracaoQuery.data?.ollama_modelo || 'gemma4:e4b');
                  setSelectedModelo(targetModel);
                  setTimeout(() => insightsMutation.mutate(), 50);
                }}
                onOpenConfig={() => setActiveTab('configuracoes')}
              />
            </div>
          ) : insightsData ? (
            <div className="space-y-4">
              <Card padding="lg" className="border-l-4 border-l-[#2F9E6D] bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs uppercase font-extrabold tracking-widest text-[#2F9E6D] dark:text-emerald-400">
                    Resumo Executivo Preditivo
                  </h3>
                  <Badge variant="info">
                    {insightsData.provedor === 'gemini' ? '☁️ Google Gemini' : '🖥️ Ollama'} • {insightsData.modelo}
                  </Badge>
                </div>
                <p className="text-base font-semibold text-[#002B5B] dark:text-white leading-relaxed">
                  {insightsData.resumo_executivo}
                </p>
              </Card>

              <Card padding="lg" className="bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#002B5B]/8 dark:border-white/10">
                  <h4 className="text-sm font-bold text-[#002B5B] dark:text-white">Análise Detalhada Operacional</h4>
                  <span className="text-xs text-[#8B95A3] dark:text-[#9BBEC8]">
                    Gerado em: {new Date(insightsData.data_geracao).toLocaleString('pt-BR')}
                  </span>
                </div>
                <MarkdownRenderer content={insightsData.analise_detalhada} />
              </Card>
            </div>
          ) : (
            <Card padding="lg" className="text-center py-12 bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15">
              <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8]">Clique em "Recalcular Insights" para gerar o relatório.</p>
            </Card>
          )}
        </div>
      )}

      {/* TAB 3: PLANO PREDITIVO DE ESTOQUE */}
      {activeTab === 'estoque' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-[#002B5B] dark:text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-[#C98A12] dark:text-amber-400" /> Plano Preditivo de Reposição de Estoque
            </h2>
            <div className="flex items-center gap-2">
              {/* Seletor Unificado de Modelo */}
              <AIModelSelector
                provedores={provedoresList}
                selectedProvedor={selectedProvedor}
                selectedModelo={selectedModelo}
                defaultProvedor={defaultProvedor}
                defaultModelo={defaultModelo}
                onSelect={(prov, mod) => {
                  setSelectedProvedor(prov);
                  setSelectedModelo(mod);
                }}
                onSetAsDefault={handleSetModelAsDefault}
                onOpenConfig={() => setActiveTab('configuracoes')}
                isKeyMissing={configuracaoQuery.data?.origem_chave_gemini === 'nenhuma'}
                placement="bottom-end"
              />

              <Button
                variant="outline"
                size="sm"
                isLoading={estoqueMutation.isPending}
                onClick={() => estoqueMutation.mutate()}
              >
                Analisar Inventário
              </Button>
            </div>
          </div>

          {estoqueMutation.isPending ? (
            <Card padding="lg" className="text-center py-16 bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15">
              <Loader2 className="w-8 h-8 animate-spin text-[#C98A12] mx-auto mb-3" />
              <p className="text-sm font-semibold text-[#002B5B] dark:text-white">
                Cruzando saldo atual com limites mínimos cadastrados...
              </p>
            </Card>
          ) : estoqueError ? (
            <div className="space-y-4">
              <AIErrorCard
                errorInfo={estoqueError}
                onRetry={() => estoqueMutation.mutate()}
                onSwitchProviderAndRetry={(targetProvider) => {
                  setSelectedProvedor(targetProvider);
                  const targetModel =
                    targetProvider === 'gemini'
                      ? (geminiProvedor?.modelo_padrao || configuracaoQuery.data?.gemini_modelo || 'gemini-flash-latest')
                      : (ollamaProvedor?.modelo_padrao || configuracaoQuery.data?.ollama_modelo || 'gemma4:e4b');
                  setSelectedModelo(targetModel);
                  setTimeout(() => estoqueMutation.mutate(), 50);
                }}
                onOpenConfig={() => setActiveTab('configuracoes')}
              />
            </div>
          ) : estoqueData ? (
            <div className="space-y-4">
              <Card padding="md" className="bg-[#FAEFD6] dark:bg-amber-500/10 border border-[#C98A12]/30 dark:border-amber-500/20">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-[#C98A12] dark:text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-[#C98A12] dark:text-amber-300">Parecer Geral da IA</h4>
                      <p className="text-xs text-[#2E3644] dark:text-slate-200 mt-1 font-medium">
                        {estoqueData.parecer_geral_ia}
                      </p>
                    </div>
                  </div>
                  <Badge variant="warning">
                    {estoqueData.provedor === 'gemini' ? '☁️ Google Gemini' : '🖥️ Ollama'}
                  </Badge>
                </div>
              </Card>

              <div className="border border-[#002B5B]/10 dark:border-white/15 rounded-2xl overflow-hidden bg-white dark:bg-[#00244D] shadow-xs">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#EDF1F6] dark:bg-white/5 text-[#002B5B] dark:text-white font-bold text-xs uppercase border-b border-[#002B5B]/10 dark:border-white/10">
                    <tr>
                      <th className="p-3.5">Produto ID / Nome</th>
                      <th className="p-3.5">Saldo Atual</th>
                      <th className="p-3.5">Estoque Mínimo</th>
                      <th className="p-3.5">Sugestão Preditiva da IA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#002B5B]/8 dark:divide-white/5">
                    {estoqueData.itens_criticos.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-[#5E6878] dark:text-slate-400">
                          Todos os itens analisados estão em níveis saudáveis de estoque.
                        </td>
                      </tr>
                    ) : (
                      estoqueData.itens_criticos.map((item) => (
                        <tr key={item.produto_id} className="hover:bg-[#F4F7FA] dark:hover:bg-white/5 transition-colors">
                          <td className="p-3.5 font-bold text-[#002B5B] dark:text-white">{item.produto_nome}</td>
                          <td className="p-3.5 num-tabular font-bold text-[#C63B3B] dark:text-rose-400">
                            {item.saldo_atual}
                          </td>
                          <td className="p-3.5 num-tabular font-semibold text-[#5E6878] dark:text-[#9BBEC8]">
                            {item.estoque_minimo}
                          </td>
                          <td className="p-3.5 text-xs text-[#2E3644] dark:text-white font-medium">
                            <Badge variant="danger" className="mb-1 block w-max">
                              {item.sugestao_ia}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <Card padding="lg" className="text-center py-12 bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15">
              <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8]">Clique em "Analisar Inventário" para executar o plano.</p>
            </Card>
          )}
        </div>
      )}

      {/* TAB 4: CONFIGURAÇÕES DE IA & BYOK */}
      {activeTab === 'configuracoes' && (
        <div className="space-y-6 max-w-5xl 2xl:max-w-6xl">
          {configSuccessMsg && (
            <div className="p-4 bg-[#2F9E6D]/10 dark:bg-emerald-500/20 border border-[#2F9E6D]/30 dark:border-emerald-500/30 rounded-2xl flex items-center gap-3 text-sm text-[#2F9E6D] dark:text-emerald-300 font-semibold animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{configSuccessMsg}</span>
            </div>
          )}

          {/* Banner de Apresentação do BYOK */}
          <Card padding="lg" className="bg-gradient-to-br from-[#002B5B] to-[#1A4574] text-white border-0 shadow-lg">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/10 rounded-2xl shrink-0">
                <ShieldCheck className="w-8 h-8 text-[#5EEAD4]" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  Bring Your Own Key (BYOK) & Arquitetura Híbrida
                </h3>
                <p className="text-xs text-white/80 leading-relaxed">
                  Cadastre a chave de API do <strong>Google Gemini</strong> da sua empresa para ter acesso à inteligência de ponta na nuvem.
                  Suas chaves são criptografadas no banco de dados isolado da sua empresa com chave simétrica segura.
                  Você também pode alternar a qualquer momento para o <strong>Ollama Local</strong> para inferência offline.
                </p>
              </div>
            </div>
          </Card>

          <form onSubmit={handleSalvarConfiguracoes} className="space-y-6">
            {/* Seção 1: Google Gemini Cloud */}
            <Card padding="lg" className="space-y-5 bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15">
              <div className="flex items-center justify-between pb-3 border-b border-[#002B5B]/8 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-[#7C3AED]/10 dark:bg-purple-500/20 text-[#7C3AED] dark:text-purple-300 rounded-xl">
                    <Cloud className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#002B5B] dark:text-white text-sm">Google Gemini (Nuvem)</h4>
                    <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">Modelos de linguagem avançados de alta velocidade do Google</p>
                  </div>
                </div>

                {configuracaoQuery.data?.origem_chave_gemini === 'tenant' ? (
                  <Badge variant="success">Chave da Empresa Ativa</Badge>
                ) : configuracaoQuery.data?.origem_chave_gemini === 'servidor' ? (
                  <Badge variant="info">Chave Global do Servidor</Badge>
                ) : (
                  <Badge variant="warning">Chave não configurada</Badge>
                )}
              </div>

              {/* Status da Chave Atual */}
              {configuracaoQuery.data?.gemini_api_key_mascarada && (
                <div className="p-3 bg-[#F4F7FA] dark:bg-[#001C3E] rounded-xl border border-[#002B5B]/8 dark:border-white/10 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-xs text-[#2E3644] dark:text-white">
                    <KeyRound className="w-4 h-4 text-[#427D9D] dark:text-sky-300" />
                    <span>Chave atual cadastrada:</span>
                    <code className="bg-white dark:bg-[#00244D] px-2 py-0.5 rounded border border-[#002B5B]/10 dark:border-white/15 font-mono font-bold text-[#002B5B] dark:text-white">
                      {configuracaoQuery.data.gemini_api_key_mascarada}
                    </code>
                  </div>
                  {configuracaoQuery.data.origem_chave_gemini === 'tenant' && (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={handleRemoverChave}
                      isLoading={salvarConfigMutation.isPending}
                      leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                    >
                      Remover Chave
                    </Button>
                  )}
                </div>
              )}

              {/* Campo para Nova Chave */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#002B5B] dark:text-white block">
                  {configuracaoQuery.data?.gemini_api_key_mascarada
                    ? 'Substituir Chave da API (Google Gemini)'
                    : 'Cadastrar Chave da API (Google Gemini)'}
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type="password"
                    placeholder="Cole sua API Key: AIzaSy..."
                    value={geminiApiKeyInput}
                    onChange={(e) => setGeminiApiKeyInput(e.target.value)}
                    className="flex-1 font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={handleTestarChave}
                    isLoading={testarChaveMutation.isPending}
                    disabled={!geminiApiKeyInput.trim()}
                    leftIcon={<RefreshCw className="w-4 h-4" />}
                  >
                    Testar Conexão
                  </Button>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#5E6878] dark:text-[#9BBEC8]">
                  <span>Obtenha sua chave gratuitamente no Google AI Studio.</span>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#427D9D] dark:text-sky-300 font-bold hover:underline flex items-center gap-1"
                  >
                    Abrir Google AI Studio <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Resultado do Teste de Chave */}
              {testeResultado && (
                <div
                  className={`p-3 rounded-xl text-xs border ${
                    testeResultado.valida
                      ? 'bg-[#2F9E6D]/10 dark:bg-emerald-500/20 border-[#2F9E6D]/30 dark:border-emerald-500/30 text-[#2F9E6D] dark:text-emerald-300'
                      : 'bg-[#C63B3B]/10 dark:bg-rose-500/20 border-[#C63B3B]/30 dark:border-rose-500/30 text-[#C63B3B] dark:text-rose-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold mb-1">
                    {testeResultado.valida ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    <span>{testeResultado.mensagem}</span>
                  </div>
                  {testeResultado.modelos_disponiveis.length > 0 && (
                    <div className="mt-2 text-[11px] text-[#2E3644] dark:text-slate-200">
                      <span className="font-semibold">Modelos suportados: </span>
                      {testeResultado.modelos_disponiveis.join(', ')}
                    </div>
                  )}
                </div>
              )}

              {/* Seleção de Modelo Gemini */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-xs font-bold text-[#002B5B] dark:text-white block mb-1">
                    Modelo Padrão do Gemini
                  </label>
                  <select
                    value={geminiModeloConfig}
                    onChange={(e) => setGeminiModeloConfig(e.target.value)}
                    className="w-full text-xs bg-white dark:bg-[#001C3E] border border-[#002B5B]/14 dark:border-white/15 rounded-xl px-3 py-2 text-[#2E3644] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#002B5B]/20 font-mono"
                  >
                    <option value="gemini-flash-latest">gemini-flash-latest (Recomendado - Ultra Rápido)</option>
                    <option value="gemini-1.5-flash">gemini-1.5-flash</option>
                    <option value="gemini-2.0-flash">gemini-2.0-flash (Nova Geração)</option>
                    <option value="gemini-1.5-pro">gemini-1.5-pro (Raciocínio Profundo)</option>
                  </select>
                </div>
              </div>
            </Card>

            {/* Seção 2: Ollama Local */}
            <Card padding="lg" className="space-y-4 bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15">
              <div className="flex items-center justify-between pb-3 border-b border-[#002B5B]/8 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-[#427D9D]/10 dark:bg-sky-500/20 text-[#427D9D] dark:text-sky-300 rounded-xl">
                    <Server className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#002B5B] dark:text-white text-sm">Ollama (Servidor Local)</h4>
                    <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">Inferência on-premises local e independente</p>
                  </div>
                </div>
                <Badge variant={ollamaProvedor?.disponivel ? 'success' : 'neutral'}>
                  {ollamaProvedor?.disponivel ? 'Online (Porta 11434)' : 'Conectado'}
                </Badge>
              </div>

              <div>
                <label className="text-xs font-bold text-[#002B5B] dark:text-white block mb-1">
                  Modelo Padrão do Ollama
                </label>
                <input
                  type="text"
                  value={ollamaModeloConfig}
                  onChange={(e) => setOllamaModeloConfig(e.target.value)}
                  placeholder="Ex: gemma4:e4b, llama3:8b, mistral"
                  className="w-full text-xs bg-white dark:bg-[#001C3E] border border-[#002B5B]/14 dark:border-white/15 rounded-xl px-3 py-2 text-[#2E3644] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#002B5B]/20 font-mono"
                />
              </div>
            </Card>

            {/* Seção 3: Provedor Padrão do Tenant */}
            <Card padding="lg" className="space-y-4 bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15">
              <h4 className="font-bold text-[#002B5B] dark:text-white text-sm">Provedor Padrão do Tenant</h4>
              <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                Define qual inteligência artificial será utilizada por padrão em todas as operações do sistema.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  onClick={() => setProvedorPadraoConfig('gemini')}
                  className={`p-3.5 rounded-2xl border-2 cursor-pointer flex items-center gap-3 transition-all ${
                    provedorPadraoConfig === 'gemini'
                      ? 'border-[#002B5B] dark:border-[#427D9D] bg-[#002B5B]/5 dark:bg-white/10 shadow-xs'
                      : 'border-[#002B5B]/10 dark:border-white/15 hover:border-[#002B5B]/20 dark:hover:border-white/30'
                  }`}
                >
                  <input
                    type="radio"
                    name="provedor_padrao"
                    checked={provedorPadraoConfig === 'gemini'}
                    onChange={() => setProvedorPadraoConfig('gemini')}
                    className="text-[#002B5B]"
                  />
                  <div>
                    <span className="font-bold text-xs text-[#002B5B] dark:text-white flex items-center gap-1">
                      <Cloud className="w-3.5 h-3.5 text-[#7C3AED] dark:text-purple-300" /> Google Gemini (Nuvem)
                    </span>
                    <p className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8] mt-0.5">Maior velocidade e precisão analítica</p>
                  </div>
                </label>

                <label
                  onClick={() => setProvedorPadraoConfig('ollama')}
                  className={`p-3.5 rounded-2xl border-2 cursor-pointer flex items-center gap-3 transition-all ${
                    provedorPadraoConfig === 'ollama'
                      ? 'border-[#002B5B] dark:border-[#427D9D] bg-[#002B5B]/5 dark:bg-white/10 shadow-xs'
                      : 'border-[#002B5B]/10 dark:border-white/15 hover:border-[#002B5B]/20 dark:hover:border-white/30'
                  }`}
                >
                  <input
                    type="radio"
                    name="provedor_padrao"
                    checked={provedorPadraoConfig === 'ollama'}
                    onChange={() => setProvedorPadraoConfig('ollama')}
                    className="text-[#002B5B]"
                  />
                  <div>
                    <span className="font-bold text-xs text-[#002B5B] dark:text-white flex items-center gap-1">
                      <Server className="w-3.5 h-3.5 text-[#427D9D] dark:text-sky-300" /> Ollama (Local)
                    </span>
                    <p className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8] mt-0.5">Privacidade local e inferência sem custos</p>
                  </div>
                </label>
              </div>
            </Card>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={salvarConfigMutation.isPending}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Salvar Configurações de IA
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL DE RENOMEAR CONVERSA */}
      <Modal
        isOpen={!!conversaToRename}
        onClose={() => setConversaToRename(null)}
        title="Renomear Conversa"
        description="Digite um novo título para identificar facilmente esta sessão de chat."
        maxWidth="sm"
      >
        <form onSubmit={handleConfirmRename} className="space-y-4">
          <Input
            label="Título da Conversa"
            value={renameTitleInput}
            onChange={(e) => setRenameTitleInput(e.target.value)}
            placeholder="Ex: Análise de Estoque de Bebidas"
            autoFocus
          />

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConversaToRename(null)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={renameMutation.isPending}
              disabled={!renameTitleInput.trim()}
              leftIcon={<Check className="w-4 h-4" />}
            >
              Salvar
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL DE CONFIRMAÇÃO DE EXCLUSÃO */}
      <Modal
        isOpen={!!conversaToDelete}
        onClose={() => setConversaToDelete(null)}
        title="Excluir Conversa"
        description="Tem certeza que deseja excluir esta conversa? Todo o histórico de mensagens vinculado será removido permanentemente."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="p-3 bg-[#C63B3B]/10 dark:bg-rose-500/20 border border-[#C63B3B]/20 dark:border-rose-500/30 rounded-xl text-xs text-[#C63B3B] dark:text-rose-300">
            <p className="font-bold">Conversa: {conversaToDelete?.titulo}</p>
            <p className="mt-0.5 text-[11px]">Total de mensagens: {conversaToDelete?.total_mensagens}</p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConversaToDelete(null)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={deleteMutation.isPending}
              onClick={handleConfirmDelete}
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Excluir Conversa
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
