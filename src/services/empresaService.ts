import api from './api';
import { Empresa, EmpresaPayload } from '../types/empresa';

export const empresaService = {
  obterPerfil: async (): Promise<Empresa> => {
    const response = await api.get<Empresa>('/empresa/');
    return response.data;
  },

  cadastrar: async (payload: EmpresaPayload): Promise<Empresa> => {
    const response = await api.post<Empresa>('/empresa/', payload);
    return response.data;
  },

  atualizar: async (payload: Partial<EmpresaPayload>): Promise<Empresa> => {
    const response = await api.put<Empresa>('/empresa/', payload);
    return response.data;
  },
};
