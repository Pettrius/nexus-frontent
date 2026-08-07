import api from './api';
import { AIChatPayload, AIChatResponse, AIInsightsResponse, AISugestoesEstoqueResponse } from '../types/ai';

export const aiService = {
  chat: async (payload: AIChatPayload): Promise<AIChatResponse> => {
    const response = await api.post<AIChatResponse>('/ai/chat', payload);
    return response.data;
  },

  insightsVendas: async (): Promise<AIInsightsResponse> => {
    const response = await api.post<AIInsightsResponse>('/ai/insights-vendas');
    return response.data;
  },

  sugestoesEstoque: async (): Promise<AISugestoesEstoqueResponse> => {
    const response = await api.post<AISugestoesEstoqueResponse>('/ai/sugestoes-estoque');
    return response.data;
  },
};
