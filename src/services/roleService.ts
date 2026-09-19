import api from './api';
import { PermissaoGrupo, Role, RolePayload } from '../types/permissao';

export const roleService = {
  /** Catálogo de permissões do sistema, agrupado por módulo (definido no backend). */
  listarPermissoes: async (): Promise<PermissaoGrupo[]> => {
    const response = await api.get<PermissaoGrupo[]>('/permissoes');
    return response.data;
  },

  listar: async (): Promise<Role[]> => {
    const response = await api.get<Role[]>('/roles');
    return response.data;
  },

  criar: async (payload: RolePayload): Promise<Role> => {
    const response = await api.post<Role>('/roles', payload);
    return response.data;
  },

  atualizar: async (id: number, payload: Partial<RolePayload>): Promise<Role> => {
    const response = await api.put<Role>(`/roles/${id}`, {
      nome: payload.nome,
      descricao: payload.descricao,
    });
    return response.data;
  },

  /** Substitui o conjunto completo de permissões do papel. */
  definirPermissoes: async (id: number, permissoes: string[]): Promise<Role> => {
    const response = await api.put<Role>(`/roles/${id}/permissoes`, { permissoes });
    return response.data;
  },

  deletar: async (id: number): Promise<void> => {
    await api.delete(`/roles/${id}`);
  },
};
