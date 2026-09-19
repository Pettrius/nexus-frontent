export interface Empresa {
  id: number;
  /** Nome fantasia — como a empresa aparece no sistema. */
  nome: string;
  razao_social?: string | null;
  /** Apenas dígitos. */
  cnpj?: string | null;
  /** Apenas dígitos. */
  telefone?: string | null;
  email?: string | null;
  /** Apenas dígitos. */
  cep?: string | null;
  logradouro?: string | null;
  numero?: string | null;
  complemento?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  /** UF, ex.: "SP". */
  estado?: string | null;
  logo_url?: string | null;
  data_cadastro?: string;
}

export interface EmpresaPayload {
  nome: string;
  razao_social?: string | null;
  cnpj?: string | null;
  telefone?: string | null;
  email?: string | null;
  cep?: string | null;
  logradouro?: string | null;
  numero?: string | null;
  complemento?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  estado?: string | null;
  logo_url?: string | null;
}
