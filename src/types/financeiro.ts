export interface FormaPagamento {
  id: number;
  nome: string;
  taxa_percentual: number;
  taxa_fixa: number;
  dias_recebimento: number;
}

export interface CategoriaFinanceira {
  id: number;
  nome: string;
  tipo: 'receita' | 'despesa';
  descricao?: string;
}

export interface TituloFinanceiro {
  id: number;
  tipo: 'receita' | 'despesa';
  descricao: string;
  categoria_id: number;
  categoria_nome?: string;
  valor: number;
  data_vencimento: string;
  data_pagamento?: string | null;
  status: 'pendente' | 'pago' | 'cancelado';
  forma_pagamento_id?: number | null;
  pessoa_id?: number | null;
  venda_id?: number | null;
  observacoes?: string;
}
