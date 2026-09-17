export const UNIDADES_MEDIDA = [
  { value: 'UN', label: 'UN - Unidade' },
  { value: 'CX', label: 'CX - Caixa' },
  { value: 'PC', label: 'PC - Peça' },
  { value: 'M', label: 'M - Metro' },
] as const;

export type UnidadeMedida = typeof UNIDADES_MEDIDA[number]['value'];

export interface Produto {
  id: number;
  nome: string;
  descricao?: string;
  codigo_barras?: string;
  sku: string;
  unidade_medida: UnidadeMedida | string;
  preco_custo: number | string;
  preco_venda: number | string;
  saldo_atual?: number | string;
  estoque_atual?: number | string;
  estoque_minimo: number | string;
  fornecedor_id?: number | null;
  fornecedor_nome?: string;
  ativo?: boolean;
  data_cadastro?: string;
}

export interface ProdutoPayload {
  nome: string;
  descricao?: string;
  codigo_barras?: string;
  sku: string;
  unidade_medida: UnidadeMedida | string;
  preco_custo: number;
  preco_venda: number;
  estoque_minimo: number;
  fornecedor_id?: number | null;
}

export interface MovimentacaoEstoque {
  id: number;
  produto_id: number;
  tipo_movimentacao: 'entrada' | 'saida';
  quantidade: number;
  preco_unitario: number;
  motivo?: string;
  referencia_tipo?: string;
  referencia_id?: number;
  data_movimentacao?: string;
}

export interface MovimentacaoPayload {
  produto_id: number;
  tipo_movimentacao: 'entrada' | 'saida';
  quantidade: number;
  preco_unitario: number;
  motivo?: string;
  referencia_tipo?: string;
  referencia_id?: number;
}
