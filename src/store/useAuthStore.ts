import { create } from 'zustand';
import { AuthUser, MeResponse, RoleResumo } from '../types/auth';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  tenantId: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;

  /** Permissões efetivas do usuário, vindas de GET /auth/me. */
  permissoes: string[];
  role: RoleResumo | null;
  /** Tenant administrador da plataforma (substitui a antiga comparação com 'demo'). */
  isPlatformAdmin: boolean;
  /** Senha definida por um administrador: precisa ser trocada antes de usar o sistema. */
  deveTrocarSenha: boolean;
  /** Falso enquanto o /auth/me inicial não respondeu. */
  perfilCarregado: boolean;

  setAuth: (data: { accessToken: string; refreshToken: string; tenantId: string; user?: AuthUser }) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setPerfil: (me: MeResponse) => void;
  setDeveTrocarSenha: (valor: boolean) => void;
  logout: () => void;
}

const STORAGE_KEY = 'nexus_auth';

const ESTADO_VAZIO = {
  accessToken: null,
  refreshToken: null,
  tenantId: null,
  user: null,
  isAuthenticated: false,
  permissoes: [] as string[],
  role: null,
  isPlatformAdmin: false,
  deveTrocarSenha: false,
  perfilCarregado: false,
};

const getInitialState = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        ...ESTADO_VAZIO,
        accessToken: parsed.accessToken || null,
        refreshToken: parsed.refreshToken || null,
        tenantId: parsed.tenantId || null,
        user: parsed.user || null,
        isAuthenticated: !!parsed.accessToken,
        // Permissões nunca são lidas do storage: são sempre revalidadas no
        // /auth/me, para que uma mudança de papel valha no próximo acesso.
      };
    }
  } catch (e) {
    console.error('Erro ao ler auth do localStorage', e);
  }
  return { ...ESTADO_VAZIO };
};

const persistir = (estado: {
  accessToken: string | null;
  refreshToken: string | null;
  tenantId: string | null;
  user: AuthUser | null;
}) => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        accessToken: estado.accessToken,
        refreshToken: estado.refreshToken,
        tenantId: estado.tenantId,
        user: estado.user,
      })
    );
  } catch (e) {
    console.error('Erro ao salvar auth no localStorage', e);
  }
};

export const useAuthStore = create<AuthState>((set, get) => {
  const initial = getInitialState();

  return {
    ...initial,

    setAuth: ({ accessToken, refreshToken, tenantId, user }) => {
      // Valor provisório até o /auth/me responder (setPerfil preenche o nome real).
      const authUser: AuthUser = user || { email: '', identificador: tenantId };

      const newState = {
        accessToken,
        refreshToken,
        tenantId,
        user: authUser,
        isAuthenticated: true,
      };

      persistir(newState);
      set({ ...newState, perfilCarregado: false });
    },

    setTokens: (accessToken: string, refreshToken: string) => {
      const current = get();
      const newState = {
        accessToken,
        refreshToken,
        tenantId: current.tenantId,
        user: current.user,
      };

      persistir(newState);
      set({ ...newState, isAuthenticated: true });
    },

    setPerfil: (me) => {
      const current = get();
      const user: AuthUser = {
        id: me.id,
        email: me.email,
        identificador: me.tenant_identificador,
        nome: me.nome || me.email.split('@')[0],
        role: me.role?.nome,
      };

      const newState = {
        accessToken: current.accessToken,
        refreshToken: current.refreshToken,
        tenantId: me.tenant_identificador,
        user,
      };
      persistir(newState);

      set({
        ...newState,
        isAuthenticated: true,
        permissoes: me.permissoes || [],
        role: me.role || null,
        isPlatformAdmin: me.is_platform_admin,
        deveTrocarSenha: me.deve_trocar_senha,
        perfilCarregado: true,
      });
    },

    setDeveTrocarSenha: (valor) => set({ deveTrocarSenha: valor }),

    logout: () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        console.error('Erro ao remover auth do localStorage', e);
      }
      set({ ...ESTADO_VAZIO });
    },
  };
});
