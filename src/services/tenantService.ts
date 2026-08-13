import api from './api';
import {
  Tenant,
  TenantProvisionPayload,
  TenantProvisionResponse,
  TenantCreatePayload,
} from '../types/tenant';

export const tenantService = {
  provisionar: async (payload: TenantProvisionPayload): Promise<TenantProvisionResponse> => {
    const response = await api.post<TenantProvisionResponse>('/tenants/provision', payload);
    return response.data;
  },

  listar: async (params?: { skip?: number; limit?: number }): Promise<Tenant[]> => {
    const response = await api.get<Tenant[]>('/tenants/', { params });
    return response.data;
  },

  obterPorId: async (id: number): Promise<Tenant> => {
    const response = await api.get<Tenant>(`/tenants/${id}`);
    return response.data;
  },

  criar: async (payload: TenantCreatePayload): Promise<Tenant> => {
    const response = await api.post<Tenant>('/tenants/', payload);
    return response.data;
  },

  atualizarStatus: async (id: number, ativo: boolean): Promise<Tenant> => {
    const response = await api.patch<Tenant>(`/tenants/${id}/status`, { ativo });
    return response.data;
  },
};
