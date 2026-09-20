import { create } from 'zustand';
import { aiService } from '../services/aiService';
import {
  AIProviderId,
  AIToolCall,
  AIChatResponse,
  AIConversaDetalheResponse,
} from '../types/ai';
import { parseAIError, AIErrorInfo } from '../utils/aiErrorParser';
import { queryClient } from '../services/queryClient';

export interface ChatMessage {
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

interface AIChatState {
  // Estado da conversa ativa
  selectedConversaId: number | null;
  messages: ChatMessage[];
  isChatLoading: boolean;
  activeLiveTool: AIToolCall | null;
  activeLiveStatus: string | null;

  // Seleção e contexto
  selectedProvedor: AIProviderId;
  selectedModelo: string;
  contexto: string;

  // Ações de gerenciamento de estado
  setSelectedConversaId: (id: number | null) => void;
  setSelectedProvedor: (provedor: AIProviderId) => void;
  setSelectedModelo: (modelo: string) => void;
  setContexto: (contexto: string) => void;
  setMessages: (
    messagesOrUpdater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])
  ) => void;

  // Carregamento e reset de histórico
  loadHistoricalConversation: (conversa: AIConversaDetalheResponse) => void;
  resetToNewChat: (defaultProvider?: AIProviderId, defaultModel?: string) => void;

  // Execução de envio com persistência em background
  sendMessage: (options: {
    promptText: string;
    provedorOverride?: AIProviderId;
    modeloOverride?: string;
    onSuccessCallback?: (response: AIChatResponse) => void;
  }) => Promise<void>;

  // Cancelamento explícito manual
  abortChat: () => void;
}

// Controller mantido no escopo do módulo para persistir navegações entre rotas
let activeAbortController: AbortController | null = null;

/**
 * Encerra as mensagens que ficaram em streaming quando a resposta é cancelada.
 * Mantém o texto já recebido e sinaliza a interrupção; se nada chegou, troca a
 * bolha vazia por um aviso, para a animação não ficar rodando indefinidamente.
 */
const finalizarMensagensEmAndamento = (messages: ChatMessage[]): ChatMessage[] =>
  messages.map((m) =>
    m.isStreaming
      ? {
          ...m,
          isStreaming: false,
          text: m.text?.trim()
            ? `${m.text}\n\n_(resposta interrompida)_`
            : '_Consulta cancelada._',
        }
      : m
  );

const createWelcomeMessage = (model = 'gemini-flash-latest', provider: AIProviderId = 'gemini'): ChatMessage => ({
  id: 'welcome-msg',
  sender: 'ai',
  text: 'Olá! Sou o seu Assistente Virtual. Posso consultar e analisar suas vendas, produtos em estoque, contas a pagar/receber e clientes em tempo real. O que você gostaria de saber hoje?',
  model,
  provider,
  time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
  animate: false,
});

export const useAIChatStore = create<AIChatState>((set, get) => ({
  selectedConversaId: null,
  messages: [createWelcomeMessage()],
  isChatLoading: false,
  activeLiveTool: null,
  activeLiveStatus: null,
  selectedProvedor: 'gemini',
  selectedModelo: '',
  contexto: (() => {
    try {
      return localStorage.getItem('nexus_ai_contexto_adicional') || '';
    } catch {
      return '';
    }
  })(),

  setSelectedConversaId: (id) => set({ selectedConversaId: id }),
  setSelectedProvedor: (provedor) => set({ selectedProvedor: provedor }),
  setSelectedModelo: (modelo) => set({ selectedModelo: modelo }),
  setContexto: (contexto) => {
    try {
      localStorage.setItem('nexus_ai_contexto_adicional', contexto);
    } catch {
      // Ignora erro de storage se indisponível
    }
    set({ contexto });
  },

  setMessages: (messagesOrUpdater) => {
    if (typeof messagesOrUpdater === 'function') {
      set((state) => ({ messages: messagesOrUpdater(state.messages) }));
    } else {
      set({ messages: messagesOrUpdater });
    }
  },

  loadHistoricalConversation: (conversa) => {
    const historicalMessages: ChatMessage[] = conversa.mensagens.map((msg) => ({
      id: `msg-${msg.id}`,
      sender: msg.role === 'user' ? 'user' : 'ai',
      text: msg.conteudo,
      model: msg.modelo || undefined,
      provider: msg.modelo?.includes('gemini') ? 'gemini' : 'ollama',
      time: new Date(msg.criado_em).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      animate: false,
    }));

    set({
      selectedConversaId: conversa.id,
      messages: historicalMessages,
      isChatLoading: false,
      activeLiveTool: null,
      activeLiveStatus: null,
    });
  },

  resetToNewChat: (defaultProvider = 'gemini', defaultModel = '') => {
    set({
      selectedConversaId: null,
      messages: [createWelcomeMessage(defaultModel || 'gemini-flash-latest', defaultProvider)],
      isChatLoading: false,
      activeLiveTool: null,
      activeLiveStatus: null,
    });
  },

  abortChat: () => {
    if (activeAbortController) {
      activeAbortController.abort();
      activeAbortController = null;
    }
    set((s) => ({
      isChatLoading: false,
      activeLiveTool: null,
      activeLiveStatus: null,
      // Sem isto a bolha continua com isStreaming=true e texto vazio, e a
      // animação "Consultando base do ERP..." roda para sempre.
      messages: finalizarMensagensEmAndamento(s.messages),
    }));
  },

  sendMessage: async ({ promptText, provedorOverride, modeloOverride, onSuccessCallback }) => {
    const state = get();
    if (!promptText.trim() || state.isChatLoading) return;

    // Cancela eventual requisição anterior pendente
    if (activeAbortController) {
      activeAbortController.abort();
      set((s) => ({ messages: finalizarMensagensEmAndamento(s.messages) }));
    }
    const abortController = new AbortController();
    activeAbortController = abortController;

    const currentProvider = provedorOverride || state.selectedProvedor;
    const currentModel =
      modeloOverride ||
      state.selectedModelo ||
      (currentProvider === 'gemini' ? 'gemini-flash-latest' : 'gemma4:e4b');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: promptText,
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

    set((s) => ({
      messages: [...s.messages, userMsg, liveAiMsg],
      isChatLoading: true,
      activeLiveTool: null,
      activeLiveStatus: 'Consultando base do ERP e formulando raciocínio...',
    }));

    try {
      await aiService.chatStream(
        {
          prompt: promptText,
          conversa_id: state.selectedConversaId,
          contexto_adicional: state.contexto.trim() ? state.contexto : undefined,
          provedor: currentProvider,
          modelo: currentModel || undefined,
        },
        {
          onToolCall: (toolCall) => {
            set((s) => ({
              activeLiveTool: toolCall,
              messages: s.messages.map((m) =>
                m.id === liveMsgId
                  ? { ...m, toolCalls: [...(m.toolCalls || []), toolCall] }
                  : m
              ),
            }));
          },
          onChunk: (_chunk, accumulated) => {
            set((s) => ({
              messages: s.messages.map((m) =>
                m.id === liveMsgId ? { ...m, text: accumulated } : m
              ),
            }));
          },
          onStatus: (status) => {
            set({ activeLiveStatus: status });
          },
          onDone: (response, accumulatedTools) => {
            set((s) => ({
              messages: s.messages.map((m) =>
                m.id === liveMsgId
                  ? {
                      ...m,
                      id: `ai-${response.mensagem_assistente_id || Date.now()}`,
                      text: response.resposta || m.text,
                      model: response.modelo || currentModel,
                      provider: response.provedor || currentProvider,
                      toolCalls:
                        accumulatedTools && accumulatedTools.length > 0
                          ? accumulatedTools
                          : m.toolCalls,
                      isStreaming: false,
                      animate: false,
                    }
                  : m
              ),
              selectedConversaId: response.conversa_id || s.selectedConversaId,
            }));

            if (onSuccessCallback) {
              onSuccessCallback(response);
            }

            queryClient.invalidateQueries({ queryKey: ['ai-conversas'] });
          },
          onError: (error) => {
            const parsed = parseAIError(error, currentProvider, promptText);
            set((s) => ({
              messages: s.messages.map((m) =>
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
              ),
            }));
          },
        },
        abortController.signal
      );
    } catch (error: any) {
      if (abortController.signal.aborted) {
        // Cancelamento também pode chegar por aqui (fetch abortado): garante que
        // nenhuma bolha fique presa na animação.
        set((s) => ({ messages: finalizarMensagensEmAndamento(s.messages) }));
        return;
      }
      const parsed = parseAIError(error, currentProvider, promptText);
      set((s) => ({
        messages: s.messages.map((m) =>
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
        ),
      }));
    } finally {
      set({
        isChatLoading: false,
        activeLiveTool: null,
        activeLiveStatus: null,
      });
      if (activeAbortController === abortController) {
        activeAbortController = null;
      }
    }
  },
}));
