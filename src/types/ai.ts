export interface AIChatPayload {
  prompt: string;
  contexto_adicional?: string;
}

export interface AIChatResponse {
  resposta: string;
  modelo: string;
  status: string;
}

export interface AIInsightsResponse {
  resumo_executivo: string;
  analise_detalhada: string;
  modelo: string;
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
}
