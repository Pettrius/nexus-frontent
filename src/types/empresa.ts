export interface Empresa {
  id: number;
  nome: string;
  telefone?: string;
  email?: string;
  logradouro?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  logo_url?: string | null;
  data_cadastro?: string;
}

export interface EmpresaPayload {
  nome: string;
  telefone?: string;
  email?: string;
  logradouro?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  logo_url?: string | null;
}
