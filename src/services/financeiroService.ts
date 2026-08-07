import api from './api';
import { FormaPagamento, CategoriaFinanceira, TituloFinanceiro } from '../types/financeiro';

export const financeiroService = {
  listarFormasPagamento: async (): Promise<FormaPagamento[]> => {
    const response = await api.get<FormaPagamento[]>('/formas-pagamento');
    return response.data;
  },

  criarFormaPagamento: async (payload: Omit<FormaPagamento, 'id'>): Promise<FormaPagamento> => {
    const response = await api.post<FormaPagamento>('/formas-pagamento', payload);
    return response.data;
  },

  listarCategorias: async (): Promise<CategoriaFinanceira[]> => {
    const response = await api.get<CategoriaFinanceira[]>('/categorias-financeiras');
    return response.data;
  },

  criarCategoria: async (payload: Omit<CategoriaFinanceira, 'id'>): Promise<CategoriaFinanceira> => {
    const response = await api.post<CategoriaFinanceira>('/categorias-financeiras', payload);
    return response.data;
  },

  listarTitulos: async (params?: { skip?: number; limit?: number }): Promise<TituloFinanceiro[]> => {
    const response = await api.get<TituloFinanceiro[]>('/titulos', { params });
    return response.data;
  },

  criarTitulo: async (payload: Omit<TituloFinanceiro, 'id' | 'categoria_nome' | 'status'>): Promise<TituloFinanceiro> => {
    const response = await api.post<TituloFinanceiro>('/titulos', payload);
    return response.data;
  },

  atualizarTitulo: async (id: number, payload: Partial<TituloFinanceiro>): Promise<TituloFinanceiro> => {
    const response = await api.put<TituloFinanceiro>(`/titulos/${id}`, payload);
    return response.data;
  },
};
