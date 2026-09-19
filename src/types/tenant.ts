export interface Tenant {
  id: number;
  identificador: string;
  nome: string;
  db_host: string;
  db_port: number;
  db_name: string;
  ativo: boolean;
  /** Tenant administrador da plataforma (gerencia todas as empresas). */
  is_platform_admin: boolean;
  data_criacao: string;
}

export interface TenantProvisionPayload {
  nome_empresa: string;
  identificador: string;
  admin_nome: string;
  admin_email: string;
  admin_senha: string;
  telefone?: string;
}

export interface TenantProvisionResponse {
  tenant: Tenant;
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface TenantCreatePayload {
  identificador: string;
  nome: string;
  db_host: string;
  db_port?: number;
  db_name: string;
  db_user?: string;
  db_senha?: string;
}
