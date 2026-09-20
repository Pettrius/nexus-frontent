import api from './api';
import { Pagina, extrairPagina } from './paginacao';
import { Produto, ProdutoPayload, MovimentacaoEstoque, MovimentacaoPayload } from '../types/produto';

export interface ProdutoListaParams {
  skip?: number;
  limit?: number;
  fornecedor_id?: number;
  busca?: string;
}

export const produtoService = {
  listar: async (params?: ProdutoListaParams): Promise<Produto[]> => {
    const response = await api.get<Produto[]>('/produtos', { params });
    return response.data;
  },

  /** Uma página da listagem, com o total de registros que o filtro encontrou. */
  listarPagina: async (params: ProdutoListaParams): Promise<Pagina<Produto>> =>
    extrairPagina(await api.get<Produto[]>('/produtos', { params })),

  obterPorId: async (id: number): Promise<Produto> => {
    const response = await api.get<Produto>(`/produtos/${id}`);
    return response.data;
  },

  criar: async (payload: ProdutoPayload): Promise<Produto> => {
    const response = await api.post<Produto>('/produtos', payload);
    return response.data;
  },

  atualizar: async (id: number, payload: Partial<ProdutoPayload>): Promise<Produto> => {
    const response = await api.put<Produto>(`/produtos/${id}`, payload);
    return response.data;
  },

  deletar: async (id: number): Promise<void> => {
    await api.delete(`/produtos/${id}`);
  },

  listarMovimentacoes: async (produtoId: number, params?: { skip?: number; limit?: number }): Promise<MovimentacaoEstoque[]> => {
    const response = await api.get<MovimentacaoEstoque[]>(`/produtos/${produtoId}/movimentacoes`, { params });
    return response.data;
  },

  registrarMovimentacao: async (payload: MovimentacaoPayload): Promise<MovimentacaoEstoque> => {
    const response = await api.post<MovimentacaoEstoque>('/produtos/movimentacoes', payload);
    return response.data;
  },

  listarPorFornecedor: async (fornecedorId: number): Promise<Produto[]> => {
    const response = await api.get<Produto[]>(`/produtos/fornecedor/${fornecedorId}`);
    return response.data;
  },
};
