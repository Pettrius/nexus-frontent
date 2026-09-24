import api from './api';
import { ResumoDashboard, ResumoDashboardParams } from '../types/dashboard';

export const dashboardService = {
  /**
   * Indicadores do período calculados no servidor, sobre todos os registros.
   * A tela não faz conta nenhuma: só exibe o que vem daqui.
   */
  obterResumo: async (params: ResumoDashboardParams): Promise<ResumoDashboard> => {
    const response = await api.get<ResumoDashboard>('/dashboard/resumo', { params });
    return response.data;
  },
};
