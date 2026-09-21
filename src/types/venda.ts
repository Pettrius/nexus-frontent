export interface ItemVendaPayload {
  produto_id: number;
  quantidade: number;
  preco_unitario: number;
}

export interface ItemVendaResponse {
  id: number;
  venda_id: number;
  produto_id: number;
  produto_nome?: string;
  produto_sku?: string;
  produto_unidade?: string;
  quantidade: number | string;
  preco_unitario: number | string;
  subtotal?: number | string;
  valor_total?: number | string;
}

export interface PagamentoVendaPayload {
  forma_pagamento_id: number;
  valor: number;
}

export interface PagamentoVendaResponse {
  id: number;
  venda_id: number;
  forma_pagamento_id: number;
  forma_pagamento_nome?: string;
  valor: number | string;
  valor_taxa?: number | string;
  valor_liquido?: number | string;
  taxa_aplicada?: number | string;
}

export interface VendaPayload {
  cliente_id?: number | null;
  vendedor_id?: number | null;
  percentual_desconto?: number;
  desconto_percentual?: number;
  /** Como o desconto foi informado: em % ou em reais. */
  desconto_tipo?: 'percentual' | 'valor';
  /** Valor em reais quando desconto_tipo = 'valor'. */
  desconto_valor?: number;
  status?: 'prospecto' | 'concluida' | 'cancelada';
  observacoes?: string;
  itens: ItemVendaPayload[];
  pagamentos: PagamentoVendaPayload[];
}

export interface Venda {
  id: number;
  numero_venda: number;
  cliente_id?: number | null;
  cliente_nome?: string;
  vendedor_id?: number | null;
  vendedor_nome?: string;
  valor_sem_desconto: number | string;
  desconto_tipo?: 'percentual' | 'valor';
  desconto_valor?: number | string;
  percentual_desconto: number | string;
  valor_com_desconto: number | string;
  valor_taxa_pagamento: number | string;
  valor_liquido: number | string;
  status: 'prospecto' | 'concluida' | 'cancelada';
  observacoes?: string;
  data_venda: string;
  itens?: ItemVendaResponse[];
  pagamentos?: PagamentoVendaResponse[];
}
