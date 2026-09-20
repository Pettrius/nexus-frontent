import api from './api';
import { Pagina, extrairPagina } from './paginacao';
import { Venda, VendaPayload, ItemVendaResponse, PagamentoVendaResponse } from '../types/venda';

export interface VendaListaParams {
  skip?: number;
  limit?: number;
  cliente_id?: number;
  status?: 'prospecto' | 'concluida' | 'cancelada' | 'todos';
  busca?: string;
  data_inicio?: string;
  data_fim?: string;
}

export const vendaService = {
  listar: async (params?: VendaListaParams): Promise<Venda[]> => {
    const response = await api.get<Venda[]>('/vendas/', { params });
    return response.data;
  },

  /** Uma página da listagem, com o total de registros que o filtro encontrou. */
  listarPagina: async (params: VendaListaParams): Promise<Pagina<Venda>> =>
    extrairPagina(await api.get<Venda[]>('/vendas/', { params })),

  obterPorId: async (id: number): Promise<Venda> => {
    const response = await api.get<Venda>(`/vendas/${id}`);
    return response.data;
  },

  criar: async (payload: VendaPayload): Promise<Venda> => {
    const response = await api.post<Venda>('/vendas/', payload);
    return response.data;
  },

  atualizar: async (id: number, payload: Partial<VendaPayload>): Promise<Venda> => {
    const response = await api.put<Venda>(`/vendas/${id}`, payload);
    return response.data;
  },

  atualizarStatus: async (id: number, status: 'prospecto' | 'concluida' | 'cancelada'): Promise<Venda> => {
    const response = await api.put<Venda>(`/vendas/${id}`, { status });
    return response.data;
  },

  obterItens: async (vendaId: number): Promise<ItemVendaResponse[]> => {
    const response = await api.get<ItemVendaResponse[]>(`/vendas/${vendaId}/itens`);
    return response.data;
  },

  obterPagamentos: async (vendaId: number): Promise<PagamentoVendaResponse[]> => {
    const response = await api.get<PagamentoVendaResponse[]>(`/vendas/${vendaId}/pagamentos`);
    return response.data;
  },
};
