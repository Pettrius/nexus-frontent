export interface LoginPayload {
  identificador: string; // Tenant code (e.g. "demo")
  email: string;
  senha: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  /** Senha definida por um administrador: a troca é obrigatória antes de usar o sistema. */
  deve_trocar_senha?: boolean;
}

export interface RoleResumo {
  id: number;
  nome: string;
  is_admin: boolean;
}

/** Resposta de GET /auth/me — identidade, papel e permissões efetivas. */
export interface MeResponse {
  id: number;
  email: string;
  nome?: string | null;
  pessoa_id?: number | null;

  tenant_id: number;
  tenant_identificador: string;
  tenant_nome: string;
  is_platform_admin: boolean;

  role?: RoleResumo | null;
  permissoes: string[];
  deve_trocar_senha: boolean;
}

export interface AuthUser {
  id?: number;
  email: string;
  identificador: string; // Tenant
  nome?: string;
  role?: string;
}

export interface AlterarSenhaPayload {
  senha_atual: string;
  nova_senha: string;
}
