import api from './api';
import { Pessoa, PessoaPayload } from '../types/pessoa';

export const pessoaService = {
  listar: async (params?: { skip?: number; limit?: number }): Promise<Pessoa[]> => {
    const response = await api.get<Pessoa[]>('/pessoas', { params });
    return response.data;
  },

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
