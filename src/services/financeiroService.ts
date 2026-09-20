import api from './api';
import {
  FormaPagamento,
  FormaPagamentoPayload,
  CategoriaFinanceira,
  CategoriaFinanceiraPayload,
  TituloFinanceiro,
  TituloFinanceiroPayload,
  ResumoFinanceiro,
} from '../types/financeiro';

export const financeiroService = {
  // Formas de Pagamento
  listarFormasPagamento: async (): Promise<FormaPagamento[]> => {
    const response = await api.get<FormaPagamento[]>('/formas-pagamento');
    return response.data;
  },

  criarFormaPagamento: async (payload: FormaPagamentoPayload): Promise<FormaPagamento> => {
    const response = await api.post<FormaPagamento>('/formas-pagamento', payload);
    return response.data;
  },

  atualizarFormaPagamento: async (id: number, payload: Partial<FormaPagamentoPayload>): Promise<FormaPagamento> => {
    const response = await api.put<FormaPagamento>(`/formas-pagamento/${id}`, payload);
    return response.data;
  },

  deletarFormaPagamento: async (id: number): Promise<void> => {
    await api.delete(`/formas-pagamento/${id}`);
  },

  // Categorias Financeiras
  listarCategorias: async (): Promise<CategoriaFinanceira[]> => {
    const response = await api.get<CategoriaFinanceira[]>('/categorias-financeiras');
    return response.data;
  },

  criarCategoria: async (payload: CategoriaFinanceiraPayload): Promise<CategoriaFinanceira> => {
    const response = await api.post<CategoriaFinanceira>('/categorias-financeiras', payload);
    return response.data;
  },

  atualizarCategoria: async (id: number, payload: Partial<CategoriaFinanceiraPayload>): Promise<CategoriaFinanceira> => {
    const response = await api.put<CategoriaFinanceira>(`/categorias-financeiras/${id}`, payload);
    return response.data;
  },

  deletarCategoria: async (id: number): Promise<void> => {
    await api.delete(`/categorias-financeiras/${id}`);
  },

  // Títulos Financeiros (Contas a Pagar / Receber)
  listarTitulos: async (params?: {
    skip?: number;
    limit?: number;
    tipo?: 'receita' | 'despesa';
    status?: 'pendente' | 'pago' | 'cancelado';
    pessoa_id?: number;
  }): Promise<TituloFinanceiro[]> => {
    const response = await api.get<TituloFinanceiro[]>('/titulos', { params });
    return response.data;
  },

  obterTituloPorId: async (id: number): Promise<TituloFinanceiro> => {
    const response = await api.get<TituloFinanceiro>(`/titulos/${id}`);
    return response.data;
  },

  criarTitulo: async (payload: TituloFinanceiroPayload): Promise<TituloFinanceiro> => {
    const response = await api.post<TituloFinanceiro>('/titulos', payload);
    return response.data;
  },

  atualizarTitulo: async (id: number, payload: Partial<TituloFinanceiroPayload>): Promise<TituloFinanceiro> => {
    const response = await api.put<TituloFinanceiro>(`/titulos/${id}`, payload);
    return response.data;
  },

  obterResumo: async (): Promise<ResumoFinanceiro> => {
    const response = await api.get<ResumoFinanceiro>('/titulos/resumo');
    return response.data;
  },

  liquidarTitulo: async (id: number, dataPagamento?: string): Promise<TituloFinanceiro> => {
    const now = new Date();
    const isoDate = dataPagamento || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const response = await api.put<TituloFinanceiro>(`/titulos/${id}`, {
      status: 'pago',
      data_pagamento: isoDate,
    });
    return response.data;
  },

  cancelarTitulo: async (id: number): Promise<TituloFinanceiro> => {
    const response = await api.put<TituloFinanceiro>(`/titulos/${id}`, {
      status: 'cancelado',
    });
    return response.data;
  },

  deletarTitulo: async (id: number): Promise<void> => {
    await api.delete(`/titulos/${id}`);
  },
};

