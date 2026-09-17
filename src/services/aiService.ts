import api from './api';
import { useAuthStore } from '../store/useAuthStore';
import {
  AIChatPayload,
  AIChatResponse,
  AIChatStreamCallbacks,
  AIConfiguracaoResponse,
  AIConfiguracaoUpdatePayload,
  AIConversaDetalheResponse,
  AIConversaResumoResponse,
  AIConversaUpdatePayload,
  AIInsightsResponse,
  AISugestoesEstoqueResponse,
  AIToolCall,
  AISSEEvent,
  ProvedoresResponse,
  TestarChavePayload,
  TestarChaveResponse,
  TestarOllamaPayload,
  TestarOllamaResponse,
} from '../types/ai';

export const aiService = {
  // Configurações de IA
  obterConfiguracao: async (): Promise<AIConfiguracaoResponse> => {
    const response = await api.get<AIConfiguracaoResponse>('/ai/configuracao');
    return response.data;
  },

  atualizarConfiguracao: async (
    dados: AIConfiguracaoUpdatePayload
  ): Promise<AIConfiguracaoResponse> => {
    const response = await api.put<AIConfiguracaoResponse>('/ai/configuracao', dados);
    return response.data;
  },

  testarChaveGemini: async (payload: TestarChavePayload): Promise<TestarChaveResponse> => {
    const response = await api.post<TestarChaveResponse>('/ai/configuracao/testar-chave', payload);
    return response.data;
  },

  testarOllama: async (payload: TestarOllamaPayload): Promise<TestarOllamaResponse> => {
    const response = await api.post<TestarOllamaResponse>('/ai/configuracao/testar-ollama', payload);
    return response.data;
  },

  listarProvedores: async (): Promise<ProvedoresResponse> => {
    const response = await api.get<ProvedoresResponse>('/ai/provedores');
    return response.data;
  },

  // Conversas & Histórico
  listarConversas: async (): Promise<AIConversaResumoResponse[]> => {
    const response = await api.get<AIConversaResumoResponse[]>('/ai/conversas');
    return response.data;
  },

  obterConversa: async (conversaId: number): Promise<AIConversaDetalheResponse> => {
    const response = await api.get<AIConversaDetalheResponse>(`/ai/conversas/${conversaId}`);
    return response.data;
  },

  renomearConversa: async (
    conversaId: number,
    payload: AIConversaUpdatePayload
  ): Promise<AIConversaResumoResponse> => {
    const response = await api.patch<AIConversaResumoResponse>(`/ai/conversas/${conversaId}`, payload);
    return response.data;
  },

  excluirConversa: async (conversaId: number): Promise<void> => {
    await api.delete(`/ai/conversas/${conversaId}`);
  },

  // Chat Tradicional (Non-streaming)
  chat: async (payload: AIChatPayload): Promise<AIChatResponse> => {
    const response = await api.post<AIChatResponse>('/ai/chat', payload);
    return response.data;
  },

  // Chat com Streaming SSE e visualização de Tool Calls do Agente
  chatStream: async (
    payload: AIChatPayload,
    callbacks?: AIChatStreamCallbacks,
    signal?: AbortSignal
  ): Promise<AIChatResponse> => {
    const token = useAuthStore.getState().accessToken;
    const baseURL = api.defaults.baseURL || '/api';
    const streamUrl = `${baseURL}/ai/chat/stream`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(streamUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal,
      });

      // Caso o backend não implemente ou rejeite o endpoint de stream (ex: 404/405/501), fallback transparente
      if (!response.ok) {
        if (response.status === 404 || response.status === 405 || response.status === 501) {
          const fallbackData = await aiService.chat(payload);
          callbacks?.onDone?.(fallbackData, []);
          return fallbackData;
        }

        let errorDetails = `Erro HTTP ${response.status}: ${response.statusText}`;
        try {
          const errJson = await response.json();
          if (errJson.detail || errJson.message) {
            errorDetails = errJson.detail || errJson.message;
          }
        } catch {
          // Ignore JSON parse error on non-json error responses
        }
        throw new Error(errorDetails);
      }

      if (!response.body) {
        throw new Error('Corpo de resposta vazio retornado pelo servidor');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let accumulatedText = '';
      const accumulatedToolCalls: AIToolCall[] = [];
      let finalResponse: AIChatResponse = {
        resposta: '',
        modelo: payload.modelo || 'gemini-flash-latest',
        provedor: payload.provedor || 'gemini',
        status: 'sucesso',
        conversa_id: payload.conversa_id || null,
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line || line.startsWith(':')) continue; // Linhas vazias ou comentários SSE

          if (line.startsWith('data:')) {
            const dataStr = line.slice(5).trim();

            if (dataStr === '[DONE]') {
              continue;
            }

            try {
              const event: AISSEEvent = JSON.parse(dataStr);

              // 1. Tool Call do Agente (ex: consultar_estoque, consultar_manual, etc.)
              if (event.type === 'tool_call' && event.tool) {
                const toolCall: AIToolCall = {
                  tool: event.tool,
                  arguments: event.arguments || {},
                  timestamp: new Date().toISOString(),
                };
                accumulatedToolCalls.push(toolCall);
                callbacks?.onToolCall?.(toolCall);
              }
              // 2. Chunks de texto progressivo
              else if (
                event.type === 'chunk' ||
                event.type === 'token' ||
                event.type === 'content' ||
                event.type === 'delta'
              ) {
                const chunk = event.text || event.content || event.delta || '';
                if (chunk) {
                  accumulatedText += chunk;
                  callbacks?.onChunk?.(chunk, accumulatedText);
                }
              }
              // 3. Status/raciocínio textual
              else if (event.type === 'status' && (event.message || event.status)) {
                callbacks?.onStatus?.(event.message || event.status || '');
              }
              // 4. Conclusão da resposta com metadados
              else if (event.type === 'done') {
                if (event.resposta) {
                  accumulatedText = event.resposta;
                }
                finalResponse = {
                  resposta: accumulatedText || event.resposta || '',
                  modelo: event.modelo || finalResponse.modelo,
                  provedor: event.provedor || finalResponse.provedor,
                  status: 'sucesso',
                  conversa_id: event.conversa_id !== undefined ? event.conversa_id : finalResponse.conversa_id,
                  titulo: event.titulo || null,
                  mensagem_usuario_id: event.mensagem_usuario_id || null,
                  mensagem_assistente_id: event.mensagem_assistente_id || null,
                };
              }
              // 5. Erro no stream
              else if (event.type === 'error') {
                throw new Error(event.error || event.detail || 'Erro durante o streaming da IA');
              }
              // 6. Resposta direta em JSON simples
              else if (event.resposta) {
                accumulatedText = event.resposta;
                if (event.modelo) finalResponse.modelo = event.modelo;
                if (event.provedor) finalResponse.provedor = event.provedor;
                if (event.conversa_id) finalResponse.conversa_id = event.conversa_id;
              }
            } catch (err: any) {
              // Se o dado não for JSON, tratar como token de texto puro
              if (dataStr && !dataStr.startsWith('{')) {
                accumulatedText += dataStr;
                callbacks?.onChunk?.(dataStr, accumulatedText);
              }
            }
          }
        }
      }

      finalResponse.resposta = accumulatedText || finalResponse.resposta;
      callbacks?.onDone?.(finalResponse, accumulatedToolCalls);
      return finalResponse;
    } catch (streamError: any) {
      if (signal?.aborted) {
        throw streamError;
      }
      callbacks?.onError?.(streamError);
      throw streamError;
    }
  },

  insightsVendas: async (params?: { provedor?: string; modelo?: string }): Promise<AIInsightsResponse> => {
    const response = await api.post<AIInsightsResponse>('/ai/insights-vendas', null, { params });
    return response.data;
  },

  sugestoesEstoque: async (params?: { provedor?: string; modelo?: string }): Promise<AISugestoesEstoqueResponse> => {
    const response = await api.post<AISugestoesEstoqueResponse>('/ai/sugestoes-estoque', null, { params });
    return response.data;
  },
};


