export interface FormaPagamento {
  id: number;
  nome: string;
  taxa_percentual: number | string;
  taxa_fixa: number | string;
  dias_recebimento: number | string;
}

export type FormaPagamentoPayload = Omit<FormaPagamento, 'id'>;

export interface CategoriaFinanceira {
  id: number;
  nome: string;
  tipo: 'receita' | 'despesa';
  descricao?: string;
}

export type CategoriaFinanceiraPayload = Omit<CategoriaFinanceira, 'id'>;

export interface TituloFinanceiro {
  id: number;
  tipo: 'receita' | 'despesa';
  descricao: string;
  categoria_id: number;
  categoria_nome?: string;
  valor: number | string;
  data_vencimento: string;
  data_pagamento?: string | null;
  status: 'pendente' | 'pago' | 'cancelado';
  forma_pagamento_id?: number | null;
  forma_pagamento_nome?: string;
  pessoa_id?: number | null;
  pessoa_nome?: string;
  venda_id?: number | null;
  observacoes?: string;
}

export interface TituloFinanceiroPayload {
  tipo: 'receita' | 'despesa';
  descricao: string;
  categoria_id: number;
  valor: number;
  data_vencimento: string;
  data_pagamento?: string | null;
  status?: 'pendente' | 'pago' | 'cancelado';
  forma_pagamento_id?: number | null;
  pessoa_id?: number | null;
  venda_id?: number | null;
  observacoes?: string;
}

