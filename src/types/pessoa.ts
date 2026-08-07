export interface Pessoa {
  id: number;
  nome: string;
  cpf_cnpj?: string;
  email?: string;
  telefone?: string;
  is_cliente: boolean;
  is_fornecedor: boolean;
  is_funcionario: boolean;
  role_id?: number | null;
  data_cadastro?: string;
}

export interface PessoaPayload {
  nome: string;
  cpf_cnpj?: string;
  email?: string;
  telefone?: string;
  is_cliente: boolean;
  is_fornecedor: boolean;
  is_funcionario: boolean;
  role_id?: number | null;
}
