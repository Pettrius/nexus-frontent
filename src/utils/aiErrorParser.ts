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
      title: 'Limite de Cota / Tokens Excedido (Google Gemini)',
      description:
        'A cota gratuita ou limite de tokens por minuto da sua chave Google Gemini foi atingida temporariamente nos servidores do Google Cloud.',
      suggestion: retryFormatted
        ? `Aguarde cerca de ${retryFormatted} para enviar uma nova mensagem com Gemini ou alterne agora mesmo para o provedor local Ollama.`
        : 'Você pode alternar temporariamente para o provedor local Ollama ou cadastrar uma nova chave na aba Configurações & BYOK.',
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
      title: 'Chave de API Gemini Inválida ou Ausente',
      description:
        'Não foi possível autenticar junto à API do Google Gemini. A chave configurada pode estar incorreta, desativada ou ausente.',
      suggestion:
        'Acesse a aba "Configurações & BYOK" para cadastrar e testar uma chave de API válida obtida no Google AI Studio.',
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
      title: 'Servidor Local Ollama Indisponível',
      description:
        'O IntelliData ERP não conseguiu se comunicar com a instância local do Ollama na porta 11434.',
      suggestion:
        'Inicie o serviço do Ollama no seu computador executando "ollama serve" no terminal, ou alterne para o Google Gemini (Nuvem).',
      rawDetail: detail,
      provider,
      failedPrompt,
    };
  }

  // 4. MODELO NÃO ENCONTRADO
  if (
    detailLower.includes('model not found') ||
    detailLower.includes('modelo não encontrado') ||
    detailLower.includes('not found in') ||
    detailLower.includes('model not available')
  ) {
    return {
      type: 'model_not_found',
      title: 'Modelo de IA Não Encontrado',
      description:
        'O modelo de IA selecionado para inferência não está instalado ou disponível no provedor selecionado.',
      suggestion:
        'Selecione outro modelo compatível no menu superior ou faça o download via terminal (ex: "ollama pull gemma4:e4b").',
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
      title: 'Tempo Limite de Conexão Excedido',
      description:
        'A requisição demorou mais que o esperado para responder. O modelo pode estar sobrecarregado ou processando um volume extenso.',
      suggestion:
        'Tente reenviar a pergunta ou opte por um modelo mais leve como gemini-flash-latest.',
      rawDetail: detail,
      provider,
      failedPrompt,
    };
  }

  // 6. GENÉRICO
  return {
    type: 'generic',
    title: 'Erro na Execução da IA',
    description: detail.length > 250 ? `${detail.slice(0, 250)}...` : detail,
    suggestion:
      'Verifique sua conexão ou tente alternar o provedor de IA entre Google Gemini e Ollama.',
    rawDetail: detail,
    provider,
    failedPrompt,
  };
}
