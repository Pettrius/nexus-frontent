import { AxiosError } from 'axios';

export interface ParsedApiError {
  message: string;
  field?: string;
  statusCode?: number;
  details?: string[];
}

/**
 * Utilitário centralizado para extrair e normalizar erros de requisições da API.
 * Suporta formatos do FastAPI (detail em string ou lista 422 de validações Pydantic),
 * mensagens padrão de Axios e erros de conexão de rede.
 */
export function parseApiError(
  error: unknown,
  fallbackMessage: string = 'Ocorreu um erro ao processar a solicitação.'
): ParsedApiError {
  if (!error) {
    return { message: fallbackMessage };
  }

  // Caso seja um AxiosError
  const axiosError = error as AxiosError<{
    detail?: string | Array<{ loc?: (string | number)[]; msg?: string; type?: string }>;
    message?: string;
    error?: string;
  }>;

  const statusCode = axiosError.response?.status;
  const responseData = axiosError.response?.data;

  // 1. Tratamento quando há retorno no corpo da resposta
  if (responseData) {
    // 1.1 `detail` é string (HTTPException padrão do FastAPI)
    if (typeof responseData.detail === 'string' && responseData.detail.trim()) {
      const detail = responseData.detail.trim();
      const field = detectFieldFromMessage(detail);
      return {
        message: detail,
        field,
        statusCode,
      };
    }

    // 1.2 `detail` é array (Erros de validação Pydantic 422)
    if (Array.isArray(responseData.detail) && responseData.detail.length > 0) {
      const validationErrors = responseData.detail;
      const detailsList = validationErrors.map((err) => {
        const fieldName = err.loc && err.loc.length > 0 ? String(err.loc[err.loc.length - 1]) : '';
        const msg = err.msg || 'Valor inválido';
        return fieldName ? `${fieldName}: ${msg}` : msg;
      });

      const firstLoc = validationErrors[0].loc;
      const primaryField =
        firstLoc && firstLoc.length > 0 ? String(firstLoc[firstLoc.length - 1]) : undefined;

      const mainMessage =
        detailsList.length === 1
          ? detailsList[0]
          : `Erros de validação: ${detailsList.join(' | ')}`;

      return {
        message: mainMessage,
        field: primaryField,
        statusCode,
        details: detailsList,
      };
    }

    // 1.3 `message` ou `error` como propriedades no objeto de resposta
    if (typeof responseData.message === 'string' && responseData.message.trim()) {
      return {
        message: responseData.message.trim(),
        statusCode,
        field: detectFieldFromMessage(responseData.message),
      };
    }

    if (typeof responseData.error === 'string' && responseData.error.trim()) {
      return {
        message: responseData.error.trim(),
        statusCode,
      };
    }
  }

  // 2. Erros de rede ou conexão do Axios
  if (axiosError.code === 'ERR_NETWORK' || axiosError.message === 'Network Error') {
    return {
      message: 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet ou se a API está online.',
      statusCode: 0,
    };
  }

  if (axiosError.code === 'ECONNABORTED' || axiosError.message?.toLowerCase().includes('timeout')) {
    return {
      message: 'O servidor demorou muito para responder (tempo limite excedido). Tente novamente.',
      statusCode: 408,
    };
  }

  // 3. Status HTTP conhecidos sem corpo detalhado
  if (statusCode === 401) {
    return { message: 'Sua sessão expirou ou credenciais inválidas. Faça login novamente.', statusCode };
  }
  if (statusCode === 403) {
    return { message: 'Você não tem permissão para realizar esta operação.', statusCode };
  }
  if (statusCode === 404) {
    return { message: 'O registro solicitado não foi encontrado.', statusCode };
  }
  if (statusCode === 409) {
    return { message: 'Conflito de dados: este registro já existe ou está vinculado a outras operações.', statusCode };
  }
  if (statusCode && statusCode >= 500) {
    return { message: 'Erro interno no servidor. Nossa equipe foi notificada.', statusCode };
  }

  // 4. Instâncias normais de Error
  if (error instanceof Error && error.message) {
    return { message: error.message };
  }

  return { message: fallbackMessage };
}

/**
 * Identifica o nome provável do campo a partir de palavras-chave na mensagem de erro.
 */
function detectFieldFromMessage(message: string): string | undefined {
  const lower = message.toLowerCase();
  if (lower.includes('cpf') || lower.includes('cnpj')) return 'cpf_cnpj';
  if (lower.includes('e-mail') || lower.includes('email')) return 'email';
  if (lower.includes('telefone') || lower.includes('celular')) return 'telefone';
  if (lower.includes('sku') || lower.includes('código interno')) return 'sku';
  if (lower.includes('código de barras') || lower.includes('codigo de barras')) return 'codigo_barras';
  if (lower.includes('estoque')) return 'estoque';
  if (lower.includes('senha') || lower.includes('password')) return 'senha';
  if (lower.includes('cep')) return 'cep';
  if (lower.includes('preço') || lower.includes('preco')) return 'preco';
  return undefined;
}
