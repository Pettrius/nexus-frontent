import { create } from 'zustand';
import { AuthUser } from '../types/auth';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  tenantId: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  setAuth: (data: { accessToken: string; refreshToken: string; tenantId: string; user?: AuthUser }) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

const STORAGE_KEY = 'nexus_auth';

const getInitialState = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        accessToken: parsed.accessToken || null,
        refreshToken: parsed.refreshToken || null,
        tenantId: parsed.tenantId || null,
        user: parsed.user || null,
        isAuthenticated: !!parsed.accessToken,
      };
    }
  } catch (e) {
    console.error('Erro ao ler auth do localStorage', e);
  }
  return {
    accessToken: null,
    refreshToken: null,
    tenantId: null,
    user: null,
    isAuthenticated: false,
  };
};

export const useAuthStore = create<AuthState>((set, get) => {
  const initial = getInitialState();

  return {
    ...initial,

    setAuth: ({ accessToken, refreshToken, tenantId, user }) => {
      const authUser: AuthUser = user || {
        email: 'usuario@tenant.com',
        identificador: tenantId,
        nome: 'Operador IntelliData',
      };

      const newState = {
        accessToken,
        refreshToken,
        tenantId,
        user: authUser,
        isAuthenticated: true,
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      } catch (e) {
        console.error('Erro ao salvar auth no localStorage', e);
      }

      set(newState);
    },

    setTokens: (accessToken: string, refreshToken: string) => {
      const current = get();
      const newState = {
        ...current,
        accessToken,
        refreshToken,
        isAuthenticated: true,
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      } catch (e) {
        console.error('Erro ao atualizar tokens', e);
      }

      set(newState);
    },

    logout: () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        console.error('Erro ao remover auth do localStorage', e);
      }

      set({
        accessToken: null,
        refreshToken: null,
        tenantId: null,
        user: null,
        isAuthenticated: false,
      });
    },
  };
});
