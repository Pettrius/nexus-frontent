import api from './api';
import { Pagina, extrairPagina } from './paginacao';
import { Pessoa, PessoaPayload } from '../types/pessoa';

export interface PessoaListaParams {
  skip?: number;
  limit?: number;
  busca?: string;
  /** 'cliente' inclui o contato sem marcação, que também compra no balcão. */
  tipo?: 'cliente' | 'fornecedor' | 'colaborador';
}

export const pessoaService = {
  listar: async (params?: PessoaListaParams): Promise<Pessoa[]> => {
    const response = await api.get<Pessoa[]>('/pessoas', { params });
    return response.data;
  },

  /** Uma página da listagem, com o total de registros que o filtro encontrou. */
  listarPagina: async (params: PessoaListaParams): Promise<Pagina<Pessoa>> =>
    extrairPagina(await api.get<Pessoa[]>('/pessoas', { params })),

  obterPorId: async (id: number): Promise<Pessoa> => {
    const response = await api.get<Pessoa>(`/pessoas/${id}`);
    return response.data;
  },

  criar: async (payload: PessoaPayload): Promise<Pessoa> => {
    const response = await api.post<Pessoa>('/pessoas', payload);
    return response.data;
  },

  atualizar: async (id: number, payload: Partial<PessoaPayload>): Promise<Pessoa> => {
    const response = await api.put<Pessoa>(`/pessoas/${id}`, payload);
    return response.data;
  },

  deletar: async (id: number): Promise<void> => {
    await api.delete(`/pessoas/${id}`);
  },
};
