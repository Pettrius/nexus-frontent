/**
 * Chaves de permissão reconhecidas pelo backend (app/core/permissions.py).
 *
 * O catálogo completo, com rótulos e descrições, vem de GET /permissoes — estas
 * constantes existem só para dar autocomplete e evitar erro de digitação no código.
 */
export const P = {
  VENDAS_LER: 'vendas:ler',
  VENDAS_CRIAR: 'vendas:criar',
  VENDAS_EDITAR: 'vendas:editar',
  VENDAS_CANCELAR: 'vendas:cancelar',
  VENDAS_EXCLUIR: 'vendas:excluir',

  PRODUTOS_LER: 'produtos:ler',
  PRODUTOS_CRIAR: 'produtos:criar',
  PRODUTOS_EDITAR: 'produtos:editar',
  PRODUTOS_EXCLUIR: 'produtos:excluir',
  ESTOQUE_MOVIMENTAR: 'estoque:movimentar',

  PESSOAS_LER: 'pessoas:ler',
  PESSOAS_CRIAR: 'pessoas:criar',
  PESSOAS_EDITAR: 'pessoas:editar',
  PESSOAS_EXCLUIR: 'pessoas:excluir',

  FINANCEIRO_LER: 'financeiro:ler',
  FINANCEIRO_CRIAR: 'financeiro:criar',
  FINANCEIRO_EDITAR: 'financeiro:editar',
  FINANCEIRO_EXCLUIR: 'financeiro:excluir',
  FINANCEIRO_CONFIGURAR: 'financeiro:configurar',

  EMPRESA_LER: 'empresa:ler',
  EMPRESA_EDITAR: 'empresa:editar',

  IA_USAR: 'ia:usar',
  IA_CONFIGURAR: 'ia:configurar',

  PAPEIS_GERENCIAR: 'papeis:gerenciar',
  USUARIOS_LER: 'usuarios:ler',
  USUARIOS_GERENCIAR: 'usuarios:gerenciar',
} as const;

export type Permissao = (typeof P)[keyof typeof P];

/** Item do catálogo retornado por GET /permissoes. */
export interface PermissaoItem {
  chave: string;
  rotulo: string;
  descricao: string;
}

export interface PermissaoGrupo {
  grupo: string;
  permissoes: PermissaoItem[];
}

export interface Role {
  id: number;
  nome: string;
  descricao?: string | null;
  is_admin: boolean;
  permissoes: string[];
  total_funcionarios: number;
}

export interface RolePayload {
  nome: string;
  descricao?: string | null;
  permissoes?: string[];
}

export interface Usuario {
  id: number;
  pessoa_id: number;
  email: string;
  ativo: boolean;
  deve_trocar_senha: boolean;
  ultimo_login?: string | null;
  data_cadastro?: string;
}

export interface UsuarioPayload {
  pessoa_id: number;
  email: string;
  senha: string;
}

export interface UsuarioUpdatePayload {
  email?: string;
  senha?: string;
  ativo?: boolean;
}
