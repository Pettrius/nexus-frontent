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

export interface AIInsightsResponse {
  resumo_executivo: string;
  analise_detalhada: string;
  modelo: string;
  provedor: string;
  data_geracao: string;
}

export interface ItemCriticoEstoqueAI {
  produto_id: number;
  produto_nome: string;
  saldo_atual: number;
  estoque_minimo: number;
  status_critico: boolean;
  sugestao_ia: string;
}

export interface AISugestoesEstoqueResponse {
  itens_analisados: number;
  itens_criticos: ItemCriticoEstoqueAI[];
  parecer_geral_ia: string;
  modelo: string;
  provedor: string;
}

export interface AIToolCall {
  tool: string;
  arguments?: Record<string, any>;
  timestamp?: string;
}

export interface AISSEEvent {
  type: 'tool_call' | 'content' | 'chunk' | 'token' | 'delta' | 'status' | 'done' | 'error' | string;
  tool?: string;
  arguments?: Record<string, any>;
  content?: string;
  text?: string;
  delta?: string;
  status?: string;
  message?: string;
  resposta?: string;
  conversa_id?: number | null;
  titulo?: string | null;
  modelo?: string;
  provedor?: string;
  mensagem_usuario_id?: number | null;
  mensagem_assistente_id?: number | null;
  error?: string;
  detail?: string;
}

export interface AIChatStreamCallbacks {
  onToolCall?: (toolCall: AIToolCall) => void;
  onChunk?: (chunkText: string, accumulatedText: string) => void;
  onStatus?: (status: string) => void;
  onDone?: (response: AIChatResponse, toolCalls: AIToolCall[]) => void;
  onError?: (error: any) => void;
}
