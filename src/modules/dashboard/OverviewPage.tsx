import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { vendaService } from '../../services/vendaService';
import { produtoService } from '../../services/produtoService';
import { pessoaService } from '../../services/pessoaService';
import { financeiroService } from '../../services/financeiroService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DatePicker } from '../../components/ui/DatePicker';
import { Select } from '../../components/ui/Select';
import { formatMoney, toNumber, formatDate } from '../../utils/formatters';
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  ArrowUpRight,
  ArrowRight,
  Calendar,
  RotateCcw,
  X,
  BarChart3,
  TrendingDown,
  CheckCircle2,
  ExternalLink,
  Receipt,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  useFilterStore,
  PresetPeriodo,
  StatusVendaFilter,
  formatYMD,
} from '../../store/useFilterStore';

export const OverviewPage: React.FC = () => {
  const navigate = useNavigate();

  // ==========================================
  // ESTADOS DE FILTRO GLOBAL (PERSISTIDOS VIA STORE)
  // ==========================================
  const {
    overview: { presetPeriodo, statusVenda, dataInicio, dataFim },
    setOverviewFilters,
    resetOverviewFilters,
  } = useFilterStore();

  // ==========================================
  // QUERIES DE DADOS
  // ==========================================
  const { data: vendas = [], isLoading: isLoadingVendas, refetch: refetchVendas } = useQuery({
    queryKey: ['vendas'],
    queryFn: () => vendaService.listar(),
  });

  const { data: produtos = [], isLoading: isLoadingProdutos, refetch: refetchProdutos } = useQuery({
    queryKey: ['produtos'],
    queryFn: () => produtoService.listar(),
  });

  const { data: pessoas = [] } = useQuery({
    queryKey: ['pessoas'],
    queryFn: () => pessoaService.listar(),
  });

  const { data: titulos = [], isLoading: isLoadingTitulos, refetch: refetchTitulos } = useQuery({
    queryKey: ['titulos'],
    queryFn: () => financeiroService.listarTitulos(),
  });

  const { data: categorias = [] } = useQuery({
    queryKey: ['categoriasFinanceiras'],
    queryFn: () => financeiroService.listarCategorias(),
  });

  // Maps auxiliares
  const pessoasMap = useMemo(() => new Map(pessoas.map((p) => [p.id, p])), [pessoas]);
  const produtosMap = useMemo(() => new Map(produtos.map((p) => [p.id, p])), [produtos]);
  const categoriasMap = useMemo(() => new Map(categorias.map((c) => [c.id, c])), [categorias]);

  // Helper de comparação segura de datas
  const isDateInRange = (dateStr?: string | null): boolean => {
    if (!dateStr) return true;
    if (!dataInicio && !dataFim) return true;
    const ymd = dateStr.slice(0, 10);
    if (dataInicio && ymd < dataInicio) return false;
    if (dataFim && ymd > dataFim) return false;
    return true;
  };

  // Handler de Presets de Data
  const applyPreset = (preset: PresetPeriodo) => {
    const now = new Date();
    let newStart = '';
    let newEnd = '';

    if (preset === 'hoje') {
      const s = formatYMD(now);
      newStart = s;
      newEnd = s;
    } else if (preset === 'ontem') {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      const s = formatYMD(y);
      newStart = s;
      newEnd = s;
    } else if (preset === 'estaSemana') {
      const d = new Date(now);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(d.setDate(diff));
      newStart = formatYMD(monday);
      newEnd = formatYMD(now);
    } else if (preset === 'semanaPassada') {
      const d = new Date(now);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1) - 7;
      const lastMonday = new Date(d.setDate(diff));
      const lastSunday = new Date(lastMonday);
      lastSunday.setDate(lastMonday.getDate() + 6);
      newStart = formatYMD(lastMonday);
      newEnd = formatYMD(lastSunday);
    } else if (preset === 'esteMes') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      newStart = formatYMD(start);
      newEnd = formatYMD(end);
    } else if (preset === 'mesPassado') {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0);
      newStart = formatYMD(start);
      newEnd = formatYMD(end);
    } else if (preset === 'anoAtual') {
      const start = new Date(now.getFullYear(), 0, 1);
      const end = new Date(now.getFullYear(), 11, 31);
      newStart = formatYMD(start);
      newEnd = formatYMD(end);
    } else if (preset === 'todos') {
      newStart = '';
      newEnd = '';
    }

    setOverviewFilters({
      presetPeriodo: preset,
      dataInicio: newStart,
      dataFim: newEnd,
    });
  };

  const handleResetFilters = () => {
    resetOverviewFilters();
  };

  // ==========================================
  // FILTRAGEM GLOBAL DE VENDAS
  // ==========================================
  const filteredVendas = useMemo(() => {
    return vendas.filter((venda) => {
      // 1. Data
      if (!isDateInRange(venda.data_venda)) return false;

      // 2. Status
      if (statusVenda !== 'all' && venda.status !== statusVenda) return false;

      return true;
    });
  }, [vendas, dataInicio, dataFim, statusVenda]);

  // ==========================================
  // FILTRAGEM GLOBAL DE TÍTULOS (FINANCEIRO & CONTAS A PAGAR)
  // ==========================================
  const filteredTitulos = useMemo(() => {
    return titulos.filter((titulo) => {
      const targetDate = titulo.data_pagamento || titulo.data_vencimento;
      return isDateInRange(targetDate);
    });
  }, [titulos, dataInicio, dataFim]);

  // Contas a pagar no período filtrado
  const contasAPagarList = useMemo(() => {
    return filteredTitulos.filter((t) => t.tipo === 'despesa');
  }, [filteredTitulos]);

  // Helper para verificar se título está vencido
  const isTituloVencido = (titulo: any): boolean => {
    if (titulo.status !== 'pendente') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = (titulo.data_vencimento || '').split('-').map(Number);
    if (!y || !m || !d) return false;
    const venc = new Date(y, m - 1, d, 23, 59, 59);
    return venc < today;
  };

  // ==========================================
  // CÁLCULO GERAL DOS KPIS & RELATÓRIOS DO DASHBOARD
  // ==========================================
  const dashboard = useMemo(() => {
    // 1. FATURAMENTO (LÍQUIDO EM DESTAQUE E BRUTO MENOR)
    const concluidas = filteredVendas.filter((v) => v.status === 'concluida');
    const faturamentoLiquido = concluidas.reduce((acc, v) => acc + toNumber(v.valor_liquido), 0);
    const faturamentoBruto = concluidas.reduce((acc, v) => acc + toNumber(v.valor_sem_desconto), 0);
    const faturamentoComDesconto = concluidas.reduce((acc, v) => acc + toNumber(v.valor_com_desconto ?? v.valor_sem_desconto), 0);
    const totalDescontos = Math.max(0, faturamentoBruto - faturamentoComDesconto);
    const totalTaxasPagamento = concluidas.reduce((acc, v) => acc + toNumber(v.valor_taxa_pagamento ?? 0), 0);

    // 2. VENDAS REALIZADAS
    const totalVendasConcluidas = concluidas.length;
    const ticketMedio = totalVendasConcluidas > 0 ? faturamentoLiquido / totalVendasConcluidas : 0;

    // 3. LUCRO DO PERÍODO (LUCRO LÍQUIDO EM DESTAQUE E BRUTO EM CAIXA MENOR)
    let custoMercadorias = 0;
    concluidas.forEach((v) => {
      if (v.itens && v.itens.length > 0) {
        v.itens.forEach((it) => {
          const prod = produtosMap.get(it.produto_id);
          const qtd = toNumber(it.quantidade);
          const precoCustoUnit =
            prod && prod.preco_custo !== null && prod.preco_custo !== undefined && prod.preco_custo !== ''
              ? toNumber(prod.preco_custo)
              : toNumber(it.preco_unitario) * 0.55;
          custoMercadorias += (precoCustoUnit * qtd);
        });
      } else {
        custoMercadorias += toNumber(v.valor_liquido) * 0.55;
      }
    });

    // Despesas pagas no período
    const despesasPagas = filteredTitulos
      .filter((t) => t.tipo === 'despesa' && t.status === 'pago')
      .reduce((acc, t) => acc + toNumber(t.valor), 0);

    // Lucro Bruto e Lucro Líquido
    const lucroBruto = Math.max(0, faturamentoComDesconto - custoMercadorias);
    const lucroLiquido = faturamentoLiquido - custoMercadorias - despesasPagas;
    const margemLucro = faturamentoLiquido > 0 ? (lucroLiquido / faturamentoLiquido) * 100 : 0;

    // 4. ESTOQUE CRÍTICO (QUANTIDADE MÍNIMA E ESTOQUE ATUAL)
    const produtosCriticos = produtos.filter((p) => {
      const saldo = toNumber(p.saldo_atual ?? p.estoque_atual ?? 0);
      const min = toNumber(p.estoque_minimo ?? 0);
      return saldo <= min;
    });

    // 5. CONTAS A PAGAR (DESPESAS NO PERÍODO)
    const despesasPendentes = contasAPagarList.filter((t) => t.status === 'pendente');
    const totalContasAPagar = despesasPendentes.reduce((acc, t) => acc + toNumber(t.valor), 0);
    const totalDespesasGeralPeriodo = contasAPagarList.reduce((acc, t) => acc + toNumber(t.valor), 0);

    return {
      faturamentoLiquido,
      faturamentoBruto,
      faturamentoComDesconto,
      totalDescontos,
      totalTaxasPagamento,
      totalVendasConcluidas,
      ticketMedio,
      custoMercadorias,
      despesasPagas,
      lucroBruto,
      lucroLiquido,
      margemLucro,
      produtosCriticos,
      totalContasAPagar,
      totalDespesasGeralPeriodo,
      despesasPendentesCount: despesasPendentes.length,
      contasAPagarList,
    };
  }, [filteredVendas, filteredTitulos, produtos, produtosMap, contasAPagarList]);

  // Função para redirecionar para Contas a Pagar no Financeiro
  const handleIrParaDespesas = () => {
    navigate('/financeiro?tipo=despesa');
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#002B5B] to-[#427D9D] dark:from-[#001C3E] dark:via-[#00244D] dark:to-[#002B5B] dark:border dark:border-white/15 text-white p-6 sm:p-8 rounded-2xl shadow-lg relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 transition-all">
        <div className="space-y-2 relative z-10">
          <Badge variant="info" className="bg-white/20 text-white border border-white/20 mb-1">
            Plataforma ERP & Inteligência de Dados
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Dashboard da Operação
          </h1>
          <p className="text-sm text-white/80 max-w-xl">
            Acompanhe o faturamento, vendas, lucro líquido, estoque crítico e contas a pagar do período.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 relative z-10 flex-wrap">
          <Button
            variant="outline"
            size="md"
            className="bg-white/10 hover:bg-white/20 text-white border-white/20 font-bold"
            onClick={() => {
              refetchVendas();
              refetchProdutos();
              refetchTitulos();
            }}
            title="Atualizar dados em tempo real"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>

          {/* Botão de Consultar IA (Fundo branco e fonte em azul) */}
          <Button
            size="lg"
            className="!bg-white dark:!bg-white !text-[#002B5B] dark:!text-[#002B5B] hover:!bg-white/90 dark:hover:!bg-white/90 font-bold shadow-md transition-all border border-white"
            leftIcon={<Sparkles className="w-4 h-4 !text-[#002B5B] dark:!text-[#002B5B]" />}
            onClick={() => navigate('/ai')}
          >
            Consultar Assistente IA
          </Button>
        </div>
      </div>

      {/* ========================================================
          BARRA GLOBAL DE FILTRO POR DATAS & CONDIÇÕES
          ======================================================== */}
      <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-4 sm:p-5 shadow-xs space-y-4 transition-colors">
        {/* Linha 1: Presets Rápidos */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#002B5B]/8 dark:border-white/10">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-[#002B5B] dark:text-white mr-1 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#427D9D] dark:text-[#9BBEC8]" /> Filtrar Período:
            </span>
            {[
              { id: 'hoje', label: 'Hoje' },
              { id: 'ontem', label: 'Ontem' },
              { id: 'estaSemana', label: 'Esta Semana' },
              { id: 'semanaPassada', label: 'Semana Passada' },
              { id: 'esteMes', label: 'Este Mês' },
              { id: 'mesPassado', label: 'Mês Passado' },
              { id: 'anoAtual', label: 'Ano Atual' },
              { id: 'todos', label: 'Todo o Histórico' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id as PresetPeriodo)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  presetPeriodo === p.id
                    ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-xs'
                    : 'bg-[#EDF1F6] dark:bg-white/10 text-[#5E6878] dark:text-slate-200 hover:bg-[#002B5B]/10 dark:hover:bg-white/20 hover:text-[#002B5B] dark:hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {(presetPeriodo !== 'esteMes' || statusVenda !== 'all') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-1.5 rounded-lg text-xs text-[#C63B3B] dark:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20 font-semibold flex items-center gap-1 self-end lg:self-auto transition-colors"
            >
              <X className="w-3.5 h-3.5" /> Limpar Filtros
            </button>
          )}
        </div>

        {/* Linha 2: Caixas de Datas e Condição de Venda */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <DatePicker
              label="Data Inicial"
              value={dataInicio}
              onChange={(val) => {
                setOverviewFilters({
                  dataInicio: val,
                  presetPeriodo: 'personalizado',
                });
              }}
              placeholder="DD/MM/AAAA"
            />
          </div>

          <div className="md:col-span-4">
            <DatePicker
              label="Data Final"
              value={dataFim}
              onChange={(val) => {
                setOverviewFilters({
                  dataFim: val,
                  presetPeriodo: 'personalizado',
                });
              }}
              placeholder="DD/MM/AAAA"
            />
          </div>

          <div className="md:col-span-4">
            <Select
              label="Condição de Venda"
              value={statusVenda}
              onChange={(e) => setOverviewFilters({ statusVenda: e.target.value as StatusVendaFilter })}
              options={[
                { value: 'all', label: 'Todas as Vendas' },
                { value: 'concluida', label: 'Vendas Concluídas' },
                { value: 'prospecto', label: 'Em Aberto / Orçamentos' },
                { value: 'cancelada', label: 'Vendas Canceladas' },
              ]}
            />
          </div>
        </div>
      </div>

      {/* ========================================================
          KPIS DO DASHBOARD (REAGINDO AO FILTRO GERAL)
          ======================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Faturamento (Líquido em Destaque e Bruto Menor) */}
        <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-5 shadow-xs space-y-2 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider">
              Faturamento Líquido
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#E4F4EC] dark:bg-emerald-500/20 text-[#2F9E6D] dark:text-emerald-300 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          {/* Líquido em Destaque */}
          <p className="text-2xl font-extrabold text-[#002B5B] dark:text-white num-tabular">
            R$ {formatMoney(dashboard.faturamentoLiquido)}
          </p>
          {/* Bruto em Caixa Menor e Deduções de Taxas/Descontos */}
          <div className="flex items-center justify-between text-xs text-[#5E6878] dark:text-slate-300 pt-0.5 flex-wrap gap-x-2 gap-y-0.5">
            <span>Bruto: <strong className="text-[#002B5B] dark:text-white font-semibold">R$ {formatMoney(dashboard.faturamentoBruto)}</strong></span>
            <div className="flex items-center gap-1.5 text-[11px]">
              {dashboard.totalDescontos > 0 && (
                <span className="text-[#C63B3B] dark:text-rose-400 font-medium" title="Descontos comerciais concedidos">
                  -R$ {formatMoney(dashboard.totalDescontos)} desc.
                </span>
              )}
              <span
                className={`font-medium ${
                  dashboard.totalTaxasPagamento > 0
                    ? 'text-[#C63B3B] dark:text-rose-400'
                    : 'text-[#5E6878] dark:text-slate-400'
                }`}
                title="Taxas deduzidas por operadoras de pagamento / maquininhas"
              >
                {dashboard.totalTaxasPagamento > 0
                  ? `-R$ ${formatMoney(dashboard.totalTaxasPagamento)} taxas`
                  : 'R$ 0,00 taxas'}
              </span>
            </div>
          </div>
        </div>

        {/* KPI 2: Vendas Realizadas */}
        <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-5 shadow-xs space-y-2 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider">
              Vendas Realizadas
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#ECF3F6] dark:bg-sky-500/20 text-[#427D9D] dark:text-sky-300 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-[#002B5B] dark:text-white num-tabular">
            {dashboard.totalVendasConcluidas} <span className="text-xs font-normal text-[#5E6878] dark:text-slate-300">pedidos</span>
          </p>
          <div className="flex items-center justify-between text-xs text-[#427D9D] dark:text-sky-300 font-semibold pt-0.5">
            <span>Ticket Médio:</span>
            <span className="num-tabular">R$ {formatMoney(dashboard.ticketMedio)}</span>
          </div>
        </div>

        {/* KPI 3: Lucro do Período (Líquido em Destaque e Bruto Menor) */}
        <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-5 shadow-xs space-y-2 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider">
              Lucro do Período
            </span>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              dashboard.lucroLiquido >= 0
                ? 'bg-[#E4F4EC] dark:bg-emerald-500/20 text-[#2F9E6D] dark:text-emerald-300'
                : 'bg-[#FBE6E6] dark:bg-rose-500/20 text-[#C63B3B] dark:text-rose-400'
            }`}>
              {dashboard.lucroLiquido >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
            </div>
          </div>
          {/* Lucro Líquido em Destaque */}
          <p className={`text-2xl font-extrabold num-tabular ${
            dashboard.lucroLiquido >= 0 ? 'text-[#2F9E6D] dark:text-emerald-400' : 'text-[#C63B3B] dark:text-rose-400'
          }`}>
            R$ {formatMoney(dashboard.lucroLiquido)}
          </p>
          {/* Lucro Bruto em Caixa Menor */}
          <div className="flex items-center justify-between text-xs text-[#5E6878] dark:text-slate-300 pt-0.5">
            <span>Bruto: <strong className="text-[#002B5B] dark:text-white font-semibold">R$ {formatMoney(dashboard.lucroBruto)}</strong></span>
            <span className={`font-bold text-[11px] ${dashboard.margemLucro >= 0 ? 'text-[#2F9E6D] dark:text-emerald-400' : 'text-[#C63B3B] dark:text-rose-400'}`}>
              {dashboard.margemLucro.toFixed(1)}% margem
            </span>
          </div>
        </div>

        {/* KPI 4: Contas a Pagar com Redirecionamento Direto */}
        <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-5 shadow-xs space-y-2 relative group hover:border-[#C63B3B]/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider">
              Contas a Pagar
            </span>
            <button
              type="button"
              onClick={handleIrParaDespesas}
              title="Ir para Financeiro de Despesas"
              className="w-9 h-9 rounded-xl bg-[#FBE6E6] dark:bg-rose-500/20 text-[#C63B3B] dark:text-rose-400 hover:bg-[#C63B3B] hover:text-white dark:hover:bg-rose-600 flex items-center justify-center transition-colors"
            >
              <ArrowUpRight className="w-5 h-5" />
            </button>
          </div>
          {/* Total a Pagar em Destaque */}
          <p className="text-2xl font-extrabold text-[#C63B3B] dark:text-rose-400 num-tabular">
            R$ {formatMoney(dashboard.totalContasAPagar)}
          </p>
          <div className="flex items-center justify-between text-xs pt-0.5">
            <span className="text-[#5E6878] dark:text-slate-300">{dashboard.despesasPendentesCount} títulos pendentes</span>
            <button
              type="button"
              onClick={handleIrParaDespesas}
              className="text-xs font-bold text-[#C63B3B] dark:text-rose-400 hover:underline flex items-center gap-0.5"
            >
              Ver Despesas <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          RELATÓRIOS DO DASHBOARD (GRID 1: VENDAS & CONTAS A PAGAR)
          ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Relatório 1: Transações de Venda no Período */}
        <div className="lg:col-span-7 bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-5 shadow-xs space-y-4 transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-[#002B5B]/8 dark:border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#ECF3F6] dark:bg-sky-500/20 text-[#427D9D] dark:text-sky-300 flex items-center justify-center">
                <ShoppingCart className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-[#002B5B] dark:text-white text-sm">Transações de Venda no Período</h3>
                <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">Listagem filtrada com cliente, data e valores</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/vendas')}
              rightIcon={<ArrowUpRight className="w-3.5 h-3.5" />}
              className="text-xs font-bold dark:text-white dark:hover:bg-white/10"
            >
              Ver no PDV
            </Button>
          </div>

          <div className="space-y-2.5">
            {isLoadingVendas ? (
              <p className="text-xs text-[#5E6878] dark:text-slate-400 py-6 text-center">Carregando transações...</p>
            ) : filteredVendas.length === 0 ? (
              <p className="text-xs text-[#5E6878] dark:text-slate-400 py-6 text-center">Nenhuma venda encontrada no período selecionado.</p>
            ) : (
              filteredVendas.slice(0, 5).map((venda) => {
                const clienteNome = venda.cliente_nome || (venda.cliente_id ? pessoasMap.get(venda.cliente_id)?.nome : 'Consumidor Final') || 'Consumidor Final';

                return (
                  <div
                    key={venda.id}
                    className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-white/5 border border-[#002B5B]/5 dark:border-white/10 flex items-center justify-between hover:bg-[#F4F7FA] dark:hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#002B5B]/10 dark:bg-white/15 text-[#002B5B] dark:text-white font-bold flex items-center justify-center text-xs shrink-0">
                        {clienteNome.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-[#002B5B] dark:text-white text-xs leading-tight">
                          #{venda.numero_venda || venda.id} &bull; {clienteNome}
                        </span>
                        <span className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8] mt-0.5">
                          {new Date(venda.data_venda).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-3">
                      <div className="flex flex-col items-end">
                        <span className="font-extrabold text-[#002B5B] dark:text-white text-sm num-tabular">
                          R$ {formatMoney(venda.valor_liquido)}
                        </span>
                        {toNumber(venda.percentual_desconto) > 0 ? (
                          <span className="text-[10px] text-[#427D9D] dark:text-sky-300 font-medium">
                            {toNumber(venda.percentual_desconto)}% desc.
                          </span>
                        ) : (
                          <span className="text-[10px] text-[#5E6878] dark:text-[#9BBEC8]">
                            Bruto: R$ {formatMoney(venda.valor_sem_desconto)}
                          </span>
                        )}
                      </div>
                      <Badge variant={venda.status === 'concluida' ? 'success' : venda.status === 'prospecto' ? 'warning' : 'danger'}>
                        {venda.status}
                      </Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Relatório 2: Contas a Pagar (Despesas do Período) com Redirecionamento */}
        <div className="lg:col-span-5 bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-5 shadow-xs space-y-4 transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-[#002B5B]/8 dark:border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#FBE6E6] dark:bg-rose-500/20 text-[#C63B3B] dark:text-rose-400 flex items-center justify-center">
                <Receipt className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-[#002B5B] dark:text-white text-sm">Contas a Pagar no Período</h3>
                <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">Compromissos financeiros e despesas</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleIrParaDespesas}
              rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
              className="text-xs font-bold text-[#C63B3B] dark:text-rose-400 border-[#C63B3B]/30 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20"
            >
              Ver Despesas
            </Button>
          </div>

          <div className="space-y-2.5">
            {isLoadingTitulos ? (
              <p className="text-xs text-[#5E6878] dark:text-slate-400 py-6 text-center">Carregando contas a pagar...</p>
            ) : dashboard.contasAPagarList.length === 0 ? (
              <div className="text-center py-6 space-y-1">
                <CheckCircle2 className="w-7 h-7 text-[#2F9E6D] dark:text-emerald-400 mx-auto" />
                <p className="text-xs font-bold text-[#002B5B] dark:text-white">Nenhuma Conta a Pagar</p>
                <p className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8]">Nenhuma despesa registrada para o período selecionado.</p>
              </div>
            ) : (
              dashboard.contasAPagarList.slice(0, 5).map((titulo) => {
                const vencido = isTituloVencido(titulo);
                const pessoaNome = titulo.pessoa_nome || (titulo.pessoa_id ? pessoasMap.get(titulo.pessoa_id)?.nome : 'Geral') || 'Geral';
                const catNome = titulo.categoria_nome || (titulo.categoria_id ? categoriasMap.get(titulo.categoria_id)?.nome : 'Despesa') || 'Despesa';

                return (
                  <div
                    key={titulo.id}
                    className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-white/5 border border-[#002B5B]/5 dark:border-white/10 flex items-center justify-between hover:bg-[#F4F7FA] dark:hover:bg-white/10 transition-colors"
                  >
                    <div className="space-y-0.5 max-w-[60%]">
                      <span className="font-bold text-[#002B5B] dark:text-white text-xs block truncate" title={titulo.descricao}>
                        {titulo.descricao}
                      </span>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#5E6878] dark:text-[#9BBEC8]">
                        <span className="truncate">{pessoaNome}</span>
                        <span>&bull;</span>
                        <span className="text-[10px] bg-[#EDF1F6] dark:bg-white/15 px-1.5 py-0.2 rounded font-medium text-[#002B5B] dark:text-white">
                          {catNome}
                        </span>
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-2.5">
                      <div className="flex flex-col items-end">
                        <span className="font-extrabold text-[#C63B3B] dark:text-rose-400 text-sm num-tabular">
                          - R$ {formatMoney(titulo.valor)}
                        </span>
                        <span className={`text-[10px] ${vencido ? 'text-[#C63B3B] dark:text-rose-400 font-bold' : 'text-[#5E6878] dark:text-[#9BBEC8]'}`}>
                          Venc: {formatDate(titulo.data_vencimento)}
                        </span>
                      </div>
                      <Badge variant={titulo.status === 'pago' ? 'success' : vencido ? 'danger' : 'warning'}>
                        {vencido ? 'Vencido' : titulo.status}
                      </Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* ========================================================
          RELATÓRIOS DO DASHBOARD (GRID 2: ESTOQUE CRÍTICO & DRE LUCRO)
          ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Relatório 3: Estoque Crítico (Quantidade Mínima e Estoque Atual) */}
        <div className="lg:col-span-7 bg-white dark:bg-[#00244D] rounded-xl border border-[#C63B3B]/20 dark:border-[#C63B3B]/40 p-5 shadow-xs space-y-4 transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-[#002B5B]/8 dark:border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#FBE6E6] dark:bg-rose-500/20 text-[#C63B3B] dark:text-rose-400 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-[#C63B3B] dark:text-rose-400 text-sm">Estoque Crítico (Abaixo do Mínimo)</h3>
                <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">Comparativo entre saldo atual e estoque mínimo de segurança</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/produtos')}
              className="text-xs font-bold text-[#C63B3B] dark:text-rose-400 dark:hover:bg-rose-500/20"
            >
              Ir ao Estoque
            </Button>
          </div>

          <div className="space-y-2.5">
            {isLoadingProdutos ? (
              <p className="text-xs text-[#5E6878] dark:text-slate-400 py-6 text-center">Verificando estoque...</p>
            ) : dashboard.produtosCriticos.length === 0 ? (
              <div className="text-center py-6 space-y-1">
                <CheckCircle2 className="w-7 h-7 text-[#2F9E6D] dark:text-emerald-400 mx-auto" />
                <p className="text-xs font-bold text-[#002B5B] dark:text-white">Estoque Totalmente Abastecido</p>
                <p className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8]">Nenhum item está abaixo do limite de segurança cadastrado.</p>
              </div>
            ) : (
              dashboard.produtosCriticos.map((p) => {
                const saldoAtual = toNumber(p.saldo_atual ?? p.estoque_atual ?? 0);
                const qtdMinima = toNumber(p.estoque_minimo ?? 0);

                return (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl bg-[#FBE6E6]/60 dark:bg-[#C63B3B]/10 border border-[#C63B3B]/20 dark:border-[#C63B3B]/30 flex items-center justify-between hover:border-[#C63B3B]/40 transition-colors"
                  >
                    <div className="space-y-0.5">
                      <span className="font-bold text-[#002B5B] dark:text-white text-xs block">{p.nome}</span>
                      <span className="text-[#5E6878] dark:text-[#9BBEC8] mono text-[11px]">SKU: {p.sku}</span>
                    </div>

                    <div className="flex items-center gap-4 text-right">
                      {/* Estoque Atual */}
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] text-[#5E6878] dark:text-[#9BBEC8] uppercase font-semibold">Estoque Atual</span>
                        <span className="font-extrabold text-[#C63B3B] dark:text-rose-400 text-sm num-tabular">
                          {saldoAtual} {p.unidade_medida}
                        </span>
                      </div>

                      {/* Quantidade Mínima */}
                      <div className="flex flex-col items-end pl-3 border-l border-[#C63B3B]/20 dark:border-white/10">
                        <span className="text-[10px] text-[#5E6878] dark:text-[#9BBEC8] uppercase font-semibold">Quantidade Mínima</span>
                        <span className="font-bold text-[#002B5B] dark:text-white text-sm num-tabular">
                          {qtdMinima} {p.unidade_medida}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Relatório 4: Demonstrativo de Lucratividade & DRE Resumido */}
        <div className="lg:col-span-5 bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-5 shadow-xs space-y-4 transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-[#002B5B]/8 dark:border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#E4F4EC] dark:bg-emerald-500/20 text-[#2F9E6D] dark:text-emerald-300 flex items-center justify-center">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-[#002B5B] dark:text-white text-sm">Demonstrativo de Lucratividade</h3>
                <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">Composição de receita, custos e resultado</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/financeiro')}
              className="text-xs font-bold dark:text-white dark:hover:bg-white/10"
            >
              Financeiro
            </Button>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-white/5 border border-[#002B5B]/5 dark:border-white/10">
              <span className="font-medium text-[#5E6878] dark:text-slate-300">(+) Receita Bruta de Vendas</span>
              <span className="font-bold text-[#002B5B] dark:text-white num-tabular">R$ {formatMoney(dashboard.faturamentoBruto)}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-white/5 border border-[#002B5B]/5 dark:border-white/10">
              <span className="font-medium text-[#C63B3B] dark:text-rose-400">(-) Descontos Concedidos</span>
              <span className="font-bold text-[#C63B3B] dark:text-rose-400 num-tabular">- R$ {formatMoney(dashboard.totalDescontos)}</span>
            </div>

            {dashboard.totalTaxasPagamento > 0 && (
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-white/5 border border-[#002B5B]/5 dark:border-white/10">
                <span className="font-medium text-[#C63B3B] dark:text-rose-400">(-) Taxas de Pagamento / Operadoras</span>
                <span className="font-bold text-[#C63B3B] dark:text-rose-400 num-tabular">- R$ {formatMoney(dashboard.totalTaxasPagamento)}</span>
              </div>
            )}

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#ECF3F6] dark:bg-white/10 font-bold text-[#002B5B] dark:text-white">
              <span>(=) Receita Líquida Realizada</span>
              <span className="num-tabular">R$ {formatMoney(dashboard.faturamentoLiquido)}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-white/5 border border-[#002B5B]/5 dark:border-white/10">
              <span className="font-medium text-[#5E6878] dark:text-slate-300">(-) Custo das Mercadorias (CMV)</span>
              <span className="font-bold text-[#5E6878] dark:text-slate-300 num-tabular">- R$ {formatMoney(dashboard.custoMercadorias)}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-white/5 border border-[#002B5B]/5 dark:border-white/10">
              <span className="font-medium text-[#C63B3B] dark:text-rose-400">(-) Despesas Pagas no Período</span>
              <span className="font-bold text-[#C63B3B] dark:text-rose-400 num-tabular">- R$ {formatMoney(dashboard.despesasPagas)}</span>
            </div>

            <div className={`flex items-center justify-between p-3 rounded-xl border font-extrabold text-sm ${
              dashboard.lucroLiquido >= 0
                ? 'bg-[#E4F4EC] dark:bg-emerald-500/20 border-[#2F9E6D]/20 dark:border-emerald-500/30 text-[#2F9E6D] dark:text-emerald-300'
                : 'bg-[#FBE6E6] dark:bg-rose-500/20 border-[#C63B3B]/20 dark:border-rose-500/30 text-[#C63B3B] dark:text-rose-400'
            }`}>
              <span>(=) Lucro Líquido do Período</span>
              <span className="num-tabular">R$ {formatMoney(dashboard.lucroLiquido)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
