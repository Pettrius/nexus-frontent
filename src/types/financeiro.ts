export interface FormaPagamento {
  id: number;
  nome: string;
  taxa_percentual: number | string;
  taxa_fixa: number | string;
  /** Dias até o recebimento da 1ª parcela. */
  dias_recebimento: number | string;
  /** Em quantas vezes a operadora repassa o valor. */
  numero_parcelas: number | string;
  /** Dias entre uma parcela e a seguinte. */
  intervalo_dias: number | string;
}

export type FormaPagamentoPayload = Omit<FormaPagamento, 'id'>;

export interface CategoriaFinanceira {
  id: number;
  nome: string;
  tipo: 'receita' | 'despesa';
  descricao?: string;
  /** Compra de mercadoria para revenda: entra no CMV, não nas despesas do resultado. */
  custo_mercadoria: boolean;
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


/** Totais calculados pelo backend sobre todos os títulos (GET /titulos/resumo). */
export interface ResumoFinanceiro {
  total_a_receber: number | string;
  quantidade_a_receber: number;
  total_a_pagar: number | string;
  quantidade_a_pagar: number;
  saldo_previsto: number | string;

  total_recebido: number | string;
  total_pago: number | string;
  saldo_realizado: number | string;

  total_vencido_a_receber: number | string;
  total_vencido_a_pagar: number | string;
  quantidade_vencidos: number;
}
