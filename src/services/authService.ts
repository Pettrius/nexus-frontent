import api from './api';
import { AlterarSenhaPayload, LoginPayload, MeResponse, TokenResponse } from '../types/auth';

export const authService = {
  login: async (payload: LoginPayload): Promise<TokenResponse> => {
    const response = await api.post<TokenResponse>('/auth/login', payload);
    return response.data;
  },

  refresh: async (refreshToken: string): Promise<TokenResponse> => {
    const response = await api.post<TokenResponse>('/auth/refresh', { refresh_token: refreshToken });
    return response.data;
  },

  /** Identidade, papel e permissões efetivas do usuário logado. */
  me: async (): Promise<MeResponse> => {
    const response = await api.get<MeResponse>('/auth/me');
    return response.data;
  },

  alterarSenha: async (payload: AlterarSenhaPayload): Promise<void> => {
    await api.post('/auth/alterar-senha', payload);
  },
};
