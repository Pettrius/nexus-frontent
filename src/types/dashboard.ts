import { TituloFinanceiro } from './financeiro';
import { Venda } from './venda';

/** Valores monetários chegam como string decimal (ex.: "750670.82"). */
type Dinheiro = number | string;

export interface IndicadoresVendas {
  quantidade: number;
  faturamento_bruto: Dinheiro;
  descontos: Dinheiro;
  taxas: Dinheiro;
  faturamento_liquido: Dinheiro;
  ticket_medio: Dinheiro;
}

/** Receita líquida - CMV - despesas operacionais (compras de mercadoria ficam no CMV). */
export interface ResultadoPeriodo {
  custo_mercadorias: Dinheiro;
  lucro_bruto: Dinheiro;
  despesas_operacionais: Dinheiro;
  lucro_liquido: Dinheiro;
  margem_percentual: Dinheiro;
}

/** Despesas em aberto com vencimento até o fim do período, atrasadas inclusive. */
export interface ContasAPagarResumo {
  total: Dinheiro;
  quantidade: number;
  vencidas: number;
  proximas: TituloFinanceiro[];
}

export interface ProdutoCritico {
  id: number;
  nome: string;
  sku: string;
  saldo_atual: Dinheiro;
  estoque_minimo: Dinheiro;
  unidade_medida: string;
}

export interface EstoqueCriticoResumo {
  quantidade: number;
  produtos: ProdutoCritico[];
}

/** Seções que o usuário não tem permissão de ver chegam como null. */
export interface ResumoDashboard {
  periodo: { inicio: string | null; fim: string | null };
  vendas: IndicadoresVendas;
  ultimas_vendas: Venda[];
  resultado: ResultadoPeriodo | null;
  contas_a_pagar: ContasAPagarResumo | null;
  estoque_critico: EstoqueCriticoResumo | null;
}

export interface ResumoDashboardParams {
  data_inicio?: string;
  data_fim?: string;
  status_venda?: 'prospecto' | 'concluida' | 'cancelada';
}
