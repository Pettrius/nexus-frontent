export interface LoginPayload {
  identificador: string; // Tenant code (e.g. "demo")
  email: string;
  senha: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface AuthUser {
  id?: number;
  email: string;
  identificador: string; // Tenant
  nome?: string;
  role?: string;
}
