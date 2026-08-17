import api from './api';
import {
  AIChatPayload,
  AIChatResponse,
  AIConfiguracaoResponse,
  AIConfiguracaoUpdatePayload,
  AIConversaDetalheResponse,
  AIConversaResumoResponse,
  AIConversaUpdatePayload,
  AIInsightsResponse,
  AISugestoesEstoqueResponse,
  ProvedoresResponse,
  TestarChavePayload,
  TestarChaveResponse,
} from '../types/ai';

export const aiService = {
  // Configuração & BYOK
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

  // Chat e Análises
  chat: async (payload: AIChatPayload): Promise<AIChatResponse> => {
    const response = await api.post<AIChatResponse>('/ai/chat', payload);
    return response.data;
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

