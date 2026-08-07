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
  quantidade: number;
  preco_unitario: number;
  valor_total: number;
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
  valor: number;
  taxa_aplicada?: number;
}

export interface VendaPayload {
  cliente_id?: number | null;
  vendedor_id?: number | null;
  percentual_desconto?: number;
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
  valor_sem_desconto: number;
  percentual_desconto: number;
  valor_com_desconto: number;
  valor_taxa_pagamento: number;
  valor_liquido: number;
  status: 'prospecto' | 'concluida' | 'cancelada';
  observacoes?: string;
  data_venda: string;
  itens?: ItemVendaResponse[];
  pagamentos?: PagamentoVendaResponse[];
}
