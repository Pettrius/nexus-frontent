import api from './api';
import { Usuario, UsuarioPayload, UsuarioUpdatePayload } from '../types/permissao';

export const usuarioService = {
  listar: async (): Promise<Usuario[]> => {
    const response = await api.get<Usuario[]>('/usuarios');
    return response.data;
  },

  /** Cria o login de um funcionário; ele precisará trocar a senha no primeiro acesso. */
  criar: async (payload: UsuarioPayload): Promise<Usuario> => {
    const response = await api.post<Usuario>('/usuarios', payload);
    return response.data;
  },

  atualizar: async (id: number, payload: UsuarioUpdatePayload): Promise<Usuario> => {
    const response = await api.put<Usuario>(`/usuarios/${id}`, payload);
    return response.data;
  },

  redefinirSenha: async (id: number, novaSenha: string): Promise<Usuario> => {
    const response = await api.post<Usuario>(`/usuarios/${id}/redefinir-senha`, {
      nova_senha: novaSenha,
    });
    return response.data;
  },

  deletar: async (id: number): Promise<void> => {
    await api.delete(`/usuarios/${id}`);
  },
};
