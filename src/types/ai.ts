export interface AIMensagemResponse {
  id: number;
  conversa_id: number;
  role: 'user' | 'assistant' | 'system';
  conteudo: string;
  modelo: string | null;
  criado_em: string;
}

export interface AIConversaResumoResponse {
  id: number;
  usuario_id: number;
  titulo: string;
  total_mensagens: number;
  ultima_mensagem_preview: string | null;
  criado_em: string;
  atualizado_em: string;
}

export interface AIConversaDetalheResponse {
  id: number;
  usuario_id: number;
  titulo: string;
  criado_em: string;
  atualizado_em: string;
  mensagens: AIMensagemResponse[];
}

export interface AIConversaUpdatePayload {
  titulo: string;
}

export type AIProviderId = 'gemini' | 'ollama' | 'openai' | 'claude' | 'deepseek' | 'groq' | string;

export interface ProvedorItem {
  id: AIProviderId;
  nome: string;
  descricao: string;
  disponivel: boolean;
  icone: string;
  modelos: string[];
  modelo_padrao: string;
}

export interface ProvedoresResponse {
  provedor_padrao: AIProviderId;
  provedores: ProvedorItem[];
}

export interface AIConfiguracaoResponse {
  provedor_padrao: AIProviderId;
  gemini_api_key_configurada: boolean;
  gemini_api_key_mascarada: string | null;
  gemini_modelo: string;
  ollama_modelo: string;
  ollama_base_url?: string | null;
  origem_chave_gemini: 'tenant' | 'servidor' | 'nenhuma';
  atualizado_em: string | null;
}

export interface AIConfiguracaoUpdatePayload {
  provedor_padrao?: AIProviderId;
  gemini_api_key?: string;
  remover_gemini_api_key?: boolean;
  gemini_modelo?: string;
  ollama_modelo?: string;
  ollama_base_url?: string;
}

export interface TestarChavePayload {
  gemini_api_key: string;
}

export interface TestarChaveResponse {
  valida: boolean;
  mensagem: string;
  modelos_disponiveis: string[];
}

export interface TestarOllamaPayload {
  ollama_base_url?: string;
}

export interface TestarOllamaResponse {
  online: boolean;
  mensagem: string;
  modelos_disponiveis: string[];
}

export interface AIChatPayload {
  prompt: string;
  conversa_id?: number | null;
  contexto_adicional?: string;
  provedor?: AIProviderId;
  modelo?: string;
}

export interface AIChatResponse {
  resposta: string;
  modelo: string;
  provedor: string;
  status: string;
  conversa_id?: number | null;
  titulo?: string | null;
  mensagem_usuario_id?: number | null;
  mensagem_assistente_id?: number | null;
}

export interface AIToolCall {
  tool: string;
  arguments?: Record<string, any>;
  timestamp?: string;
}

/**
 * Eventos do stream do chat (POST /ai/chat/stream). São só estes cinco — o
 * contrato é o mesmo de app/modules/ai/service.py no backend.
 *
 * - init: conversa criada ou retomada; sempre o primeiro.
 * - tool_call: o agente acionou uma skill.
 * - chunk: pedaço do texto da resposta.
 * - done: resposta completa e salva; último evento em caso de sucesso.
 * - error: falhou; último evento, sem `done` depois.
 */
export type AIStreamEvent =
  | {
      type: 'init';
      conversa_id: number;
      titulo: string | null;
      provedor: string;
      modelo: string;
      mensagem_usuario_id: number;
    }
  | { type: 'tool_call'; tool: string; arguments?: Record<string, unknown> }
  | { type: 'chunk'; delta: string }
  | { type: 'done'; conversa_id: number; mensagem_assistente_id: number }
  | { type: 'error'; erro: string; conversa_id: number };

export type AIStreamInit = Extract<AIStreamEvent, { type: 'init' }>;
export type AIStreamDone = Extract<AIStreamEvent, { type: 'done' }>;

export interface AIChatStreamCallbacks {
  /** A conversa já existe no banco a partir daqui, mesmo que a resposta falhe depois. */
  onInit?: (init: AIStreamInit) => void;
  onToolCall?: (toolCall: AIToolCall) => void;
  onChunk?: (chunkText: string, accumulatedText: string) => void;
}
