export interface Pessoa {
  id: number;
  nome: string;
  cpf_cnpj?: string;
  email?: string;
  telefone?: string;
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
  is_cliente: boolean;
  is_fornecedor: boolean;
  is_funcionario: boolean;
  role_id?: number | null;
  ativo?: boolean;
  data_cadastro?: string;
}

export interface PessoaPayload {
  nome: string;
  cpf_cnpj?: string;
  email?: string;
  telefone?: string;
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
  is_cliente: boolean;
  is_fornecedor: boolean;
  is_funcionario: boolean;
  role_id?: number | null;
}

