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
  AIStreamDone,
  AIStreamEvent,
  AIStreamInit,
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

  /**
   * Chat com streaming (SSE). Resolve com a resposta completa quando chega o
   * `done`; rejeita com a mensagem do backend quando chega um `error`, quando a
   * requisição falha ou quando a conexão fecha antes do fim.
   *
   * Sucesso e erro têm um caminho só cada: quem chama usa await e catch.
   */
  chatStream: async (
    payload: AIChatPayload,
    callbacks: AIChatStreamCallbacks = {},
    signal?: AbortSignal
  ): Promise<AIChatResponse> => {
    const token = useAuthStore.getState().accessToken;
    const baseURL = api.defaults.baseURL || '/api';

    const response = await fetch(`${baseURL}/ai/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
      signal,
    });

    // Conversa inexistente, IA sem chave etc. chegam aqui com o status certo:
    // o backend resolve tudo isso antes de começar a transmitir.
    if (!response.ok) {
      throw new Error(await lerMensagemDeErroHttp(response));
    }
    if (!response.body) {
      throw new Error('O servidor não devolveu o conteúdo da resposta.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    // Objeto em vez de `let`: o TypeScript não enxerga atribuição feita dentro
    // de closure e trataria `inicio`/`fim` como sempre nulos depois do laço.
    const estado: { texto: string; inicio: AIStreamInit | null; fim: AIStreamDone | null } = {
      texto: '',
      inicio: null,
      fim: null,
    };

    // Fora de qualquer try: o `throw` do evento de erro precisa chegar a quem
    // chamou. Antes ele era lançado dentro do try do JSON.parse e o catch o
    // descartava em silêncio.
    const tratar = (evento: AIStreamEvent) => {
      switch (evento.type) {
        case 'init':
          estado.inicio = evento;
          callbacks.onInit?.(evento);
          break;
        case 'tool_call':
          callbacks.onToolCall?.({
            tool: evento.tool,
            arguments: evento.arguments || {},
            timestamp: new Date().toISOString(),
          });
          break;
        case 'chunk':
          estado.texto += evento.delta;
          callbacks.onChunk?.(evento.delta, estado.texto);
          break;
        case 'done':
          estado.fim = evento;
          break;
        case 'error':
          throw new Error(evento.erro || 'Erro ao processar a resposta da IA.');
      }
    };

    const consumirLinhas = (bloco: string) => {
      for (const linha of bloco.split(/\r?\n/)) {
        const evento = lerEvento(linha);
        if (evento) tratar(evento);
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      // A última linha pode ter chegado pela metade: fica no buffer até completar.
      const corte = buffer.lastIndexOf('\n');
      if (corte >= 0) {
        consumirLinhas(buffer.slice(0, corte));
        buffer = buffer.slice(corte + 1);
      }
    }
    consumirLinhas(buffer + decoder.decode());

    // Sem `done` e sem `error`: a conexão caiu no meio. Não é uma resposta.
    const { texto, inicio, fim } = estado;
    if (!fim) {
      throw new Error('A conexão com a IA foi encerrada antes do fim da resposta.');
    }

    return {
      resposta: texto,
      modelo: inicio?.modelo || payload.modelo || '',
      provedor: inicio?.provedor || payload.provedor || '',
      status: 'sucesso',
      conversa_id: fim.conversa_id,
      titulo: inicio?.titulo ?? null,
      mensagem_usuario_id: inicio?.mensagem_usuario_id ?? null,
      mensagem_assistente_id: fim.mensagem_assistente_id,
    };
  },
};

/** Uma linha SSE vira um evento; linha vazia, comentário ou outro campo, não. */
const lerEvento = (linha: string): AIStreamEvent | null => {
  const conteudo = linha.trim();
  if (!conteudo.startsWith('data:')) return null;

  const json = conteudo.slice(5).trim();
  if (!json) return null;

  try {
    return JSON.parse(json) as AIStreamEvent;
  } catch {
    // O backend manda um JSON por linha; uma linha quebrada é defeito de
    // protocolo. Registra e segue: uma linha ruim não deve derrubar a resposta.
    console.warn('Evento do stream da IA com JSON inválido:', json);
    return null;
  }
};

const lerMensagemDeErroHttp = async (response: Response): Promise<string> => {
  try {
    const corpo = await response.json();
    if (typeof corpo?.detail === 'string') return corpo.detail;
  } catch {
    // corpo sem JSON: fica a mensagem padrão abaixo
  }
  return `Erro HTTP ${response.status} ao consultar a IA.`;
};
