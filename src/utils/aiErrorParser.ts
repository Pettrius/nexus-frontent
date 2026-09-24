import { AIProviderId } from '../types/ai';

export interface AIErrorInfo {
  type: 'quota_exceeded' | 'invalid_key' | 'ollama_offline' | 'model_not_found' | 'network_error' | 'generic';
  title: string;
  description: string;
  suggestion: string;
  retryAfterSeconds?: number;
  retryAfterFormatted?: string;
  rawDetail: string;
  provider: AIProviderId;
  failedPrompt?: string;
}

/**
 * Parses raw backend/AI API error into a friendly, actionable UI error model.
 */
export function parseAIError(
  error: any,
  provider: AIProviderId,
  failedPrompt?: string
): AIErrorInfo {
  const detail: string =
    (typeof error?.response?.data?.detail === 'string' && error.response.data.detail) ||
    (typeof error?.response?.data?.message === 'string' && error.response.data.message) ||
    error?.message ||
    String(error || 'Erro desconhecido ao processar requisição');

  const detailLower = detail.toLowerCase();

  // 1. COTA / RATE LIMIT / TOKENS EXCEDIDOS (Google Gemini)
  if (
    detailLower.includes('quota') ||
    detailLower.includes('rate-limit') ||
    detailLower.includes('rate_limit') ||
    detailLower.includes('exceeded your current quota') ||
    detailLower.includes('free_tier_input_token_count') ||
    detailLower.includes('free_tier_requests') ||
    detailLower.includes('resource_exhausted') ||
    detailLower.includes('429')
  ) {
    // Tenta extrair tempo de espera (ex: "Please retry in 57.123140246s")
    const retryMatch = detail.match(/retry in ([\d.]+)s/i);
    let retrySec: number | undefined;
    let retryFormatted: string | undefined;

    if (retryMatch && retryMatch[1]) {
      retrySec = Math.ceil(parseFloat(retryMatch[1]));
      retryFormatted = `${retrySec} segundos`;
    }

    return {
      type: 'quota_exceeded',
      title: 'Limite Temporário de Consultas Excedido',
      description:
        'O limite gratuito de consultas por minuto da sua conta Google Gemini foi atingido temporariamente.',
      suggestion: retryFormatted
        ? `Aguarde cerca de ${retryFormatted} para enviar uma nova pergunta ou alterne para o Servidor Local.`
        : 'Você pode alternar temporariamente para o Servidor Local ou cadastrar uma nova chave na aba Configurações.',
      retryAfterSeconds: retrySec,
      retryAfterFormatted: retryFormatted,
      rawDetail: detail,
      provider,
      failedPrompt,
    };
  }

  // 2. CHAVE DE API INVÁLIDA / NÃO CONFIGURADA
  if (
    detailLower.includes('api_key_invalid') ||
    detailLower.includes('api key not valid') ||
    detailLower.includes('chave de api') ||
    detailLower.includes('chave do google gemini') ||
    detailLower.includes('nenhuma chave') ||
    detailLower.includes('unauthorized') ||
    error?.response?.status === 401 ||
    error?.response?.status === 403
  ) {
    return {
      type: 'invalid_key',
      title: 'Chave do Google Gemini Não Configurada ou Inválida',
      description:
        'Não foi possível conectar ao serviço do Google Gemini. A chave configurada pode estar incorreta ou ainda não foi informada.',
      suggestion:
        'Acesse a aba "Configurações" para cadastrar sua chave de acesso do Google Gemini.',
      rawDetail: detail,
      provider,
      failedPrompt,
    };
  }

  // 3. SERVIDOR OLLAMA OFFLINE / CONEXÃO RECUSADA
  if (
    detailLower.includes('11434') ||
    detailLower.includes('econnrefused') ||
    detailLower.includes('connection refused') ||
    detailLower.includes('failed to connect') ||
    detailLower.includes('ollama') && (detailLower.includes('indisponível') || detailLower.includes('offline') || detailLower.includes('conectar'))
  ) {
    return {
      type: 'ollama_offline',
      title: 'Servidor Local Indisponível',
      description:
        'O sistema não conseguiu se conectar ao servidor local de inteligência artificial da sua empresa.',
      suggestion:
        'Verifique se o computador servidor está ligado com o serviço ativo, ou alterne para o Google Gemini.',
      rawDetail: detail,
      provider,
      failedPrompt,
    };
  }

  // 4. MODELO NÃO ENCONTRADO
  if (
    detailLower.includes('model not found') ||
    detailLower.includes('modelo não encontrado') ||
    // Mensagem do backend: "Modelo 'x' não encontrado no Ollama local..."
    detailLower.includes('não encontrado no ollama') ||
    detailLower.includes('not found in') ||
    detailLower.includes('model not available')
  ) {
    return {
      type: 'model_not_found',
      title: 'Modelo de IA Não Encontrado',
      description:
        'O modelo de inteligência artificial selecionado ainda não foi instalado no seu servidor.',
      suggestion:
        'Selecione outro modelo disponível no menu acima ou configure o download no servidor.',
      rawDetail: detail,
      provider,
      failedPrompt,
    };
  }

  // 5. ERRO DE REDE / TIMEOUT
  if (
    detailLower.includes('network error') ||
    detailLower.includes('timeout') ||
    detailLower.includes('aborted')
  ) {
    return {
      type: 'network_error',
      title: 'Tempo de Resposta Esgotado',
      description:
        'A consulta demorou mais que o esperado para ser processada. O sistema pode estar com muitas operações em andamento.',
      suggestion:
        'Tente reenviar sua pergunta em alguns instantes.',
      rawDetail: detail,
      provider,
      failedPrompt,
    };
  }

  // 6. GENÉRICO
  return {
    type: 'generic',
    title: 'Falha no Processamento da Mensagem',
    description: detail.length > 250 ? `${detail.slice(0, 250)}...` : detail,
    suggestion:
      'Verifique sua conexão com a internet ou tente alternar entre Google Gemini e Servidor Local.',
    rawDetail: detail,
    provider,
    failedPrompt,
  };
}
