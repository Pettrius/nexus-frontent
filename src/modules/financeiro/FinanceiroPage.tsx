import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation, useSearchParams, useNavigate } from 'react-router-dom';
import { financeiroService } from '../../services/financeiroService';
import { pessoaService } from '../../services/pessoaService';
import { TituloFinanceiro } from '../../types/financeiro';
import { formatMoney, toNumber } from '../../utils/formatters';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { DatePicker } from '../../components/ui/DatePicker';
import { Pagination } from '../../components/ui/Pagination';
import { NovoTituloModal } from './NovoTituloModal';
import { ConfiguracoesFinanceirasModal } from './ConfiguracoesFinanceirasModal';
import {
  DollarSign,
  Plus,
  Settings,
  RefreshCw,
  Search,
  CheckCircle2,
  MinusCircle,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeft,
  Filter,
  X,
  User,
  Calendar,
  Layers,
} from 'lucide-react';
import {
  useFilterStore,
  TipoTituloFilter,
  StatusTituloFilter,
  DataTipoTituloFilter,
  formatYMD,
} from '../../store/useFilterStore';

export const FinanceiroPage: React.FC = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  // Estados de Filtro Persistidos via Store Global
  const {
    financeiro: { tipoTab, statusFilter, dataTipo, dataInicio, dataFim, searchTerm },
    setFinanceiroFilters,
    resetFinanceiroFilters,
  } = useFilterStore();

  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    const urlTipo = searchParams.get('tipo') as TipoTituloFilter | null;
    if (urlTipo && (urlTipo === 'despesa' || urlTipo === 'receita' || urlTipo === 'all')) {
      setFinanceiroFilters({ tipoTab: urlTipo });
    }
  }, [searchParams, setFinanceiroFilters]);

  // Modals
  const [isNovoTituloOpen, setIsNovoTituloOpen] = useState(false);
  const [novoTituloTipo, setNovoTituloTipo] = useState<'receita' | 'despesa'>('despesa');
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  // Queries
  const { data: titulos = [], isLoading: isLoadingTitulos, refetch } = useQuery({
    queryKey: ['titulos'],
    queryFn: () => financeiroService.listarTitulos({ limit: 200 }),
  });

  const { data: pessoas = [] } = useQuery({
    queryKey: ['pessoas'],
    queryFn: () => pessoaService.listar(),
  });

  const { data: categorias = [] } = useQuery({
    queryKey: ['categoriasFinanceiras'],
    queryFn: () => financeiroService.listarCategorias(),
  });

  const pessoasMap = useMemo(() => new Map(pessoas.map((p) => [p.id, p])), [pessoas]);
  const categoriasMap = useMemo(() => new Map(categorias.map((c) => [c.id, c])), [categorias]);

  // Helper para verificar se um título está vencido
  const isVencido = (titulo: TituloFinanceiro): boolean => {
    if (titulo.status !== 'pendente') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = (titulo.data_vencimento || '').split('-').map(Number);
    if (!y || !m || !d) return false;
    const venc = new Date(y, m - 1, d, 23, 59, 59);
    return venc < today;
  };

  // Mutations
  const liquidarMutation = useMutation({
    mutationFn: (id: number) => financeiroService.liquidarTitulo(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['titulos'] }),
  });

  const cancelarMutation = useMutation({
    mutationFn: (id: number) => financeiroService.cancelarTitulo(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['titulos'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => financeiroService.deletarTitulo(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['titulos'] }),
  });

  // KPIs Consolidados
  const kpis = useMemo(() => {
    let totalAReceber = 0;
    let countReceber = 0;
    let totalAPagar = 0;
    let countPagar = 0;
    let totalLiquidadoReceitas = 0;
    let totalLiquidadoDespesas = 0;

    titulos.forEach((t) => {
      const val = toNumber(t.valor);
      if (t.tipo === 'receita') {
        if (t.status === 'pendente') {
          totalAReceber += val;
          countReceber += 1;
        } else if (t.status === 'pago') {
          totalLiquidadoReceitas += val;
        }
      } else if (t.tipo === 'despesa') {
        if (t.status === 'pendente') {
          totalAPagar += val;
          countPagar += 1;
        } else if (t.status === 'pago') {
          totalLiquidadoDespesas += val;
        }
      }
    });

    const saldoPrevisto = totalAReceber - totalAPagar;
    const totalLiquidadoLiquido = totalLiquidadoReceitas - totalLiquidadoDespesas;

    return {
      totalAReceber,
      countReceber,
      totalAPagar,
      countPagar,
      saldoPrevisto,
      totalLiquidadoReceitas,
      totalLiquidadoDespesas,
      totalLiquidadoLiquido,
    };
  }, [titulos]);

  // Filtragem de Títulos com Suporte Unificado de Datas
  const filteredTitulos = useMemo(() => {
    return titulos.filter((titulo) => {
      // Filtro de Aba (Tipo)
      if (tipoTab !== 'all' && titulo.tipo !== tipoTab) return false;

      // Filtro de Status
      if (statusFilter === 'vencido') {
        if (!isVencido(titulo)) return false;
      } else if (statusFilter !== 'all' && titulo.status !== statusFilter) {
        return false;
      }

      // Filtro de Busca
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase().trim();
        const desc = (titulo.descricao || '').toLowerCase();
        const pessoaNome = (pessoasMap.get(titulo.pessoa_id || 0)?.nome || titulo.pessoa_nome || '').toLowerCase();
        const catNome = (categoriasMap.get(titulo.categoria_id)?.nome || titulo.categoria_nome || '').toLowerCase();
        const obs = (titulo.observacoes || '').toLowerCase();
        const numId = `#${titulo.id}`;

        const matches =
          desc.includes(term) ||
          pessoaNome.includes(term) ||
          catNome.includes(term) ||
          obs.includes(term) ||
          numId.includes(term);

        if (!matches) return false;
      }

      // Filtro de Data
      if (dataInicio || dataFim) {
        const checkInRange = (dateStr?: string | null): boolean => {
          if (!dateStr) return false;
          const ymd = dateStr.slice(0, 10);
          if (dataInicio && ymd < dataInicio) return false;
          if (dataFim && ymd > dataFim) return false;
          return true;
        };

        if (dataTipo === 'vencimento') {
          if (!checkInRange(titulo.data_vencimento)) return false;
        } else if (dataTipo === 'pagamento') {
          if (!checkInRange(titulo.data_pagamento)) return false;
        } else {
          // 'qualquer': verifica tanto vencimento quanto pagamento/operação
          const inVenc = checkInRange(titulo.data_vencimento);
          const inPag = checkInRange(titulo.data_pagamento);
          if (!inVenc && !inPag) return false;
        }
      }

      return true;
    });
  }, [titulos, tipoTab, statusFilter, dataTipo, searchTerm, dataInicio, dataFim, pessoasMap, categoriasMap]);

  // Reset de página ao alterar filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [tipoTab, statusFilter, dataTipo, searchTerm, dataInicio, dataFim, itemsPerPage]);

  const totalPages = Math.ceil(filteredTitulos.length / itemsPerPage) || 1;
  const paginatedTitulos = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTitulos.slice(start, start + itemsPerPage);
  }, [filteredTitulos, currentPage, itemsPerPage]);

  // Helpers de Atalhos Rápidos de Datas
  const handlePresetHoje = () => {
    const today = formatYMD(new Date());
    setFinanceiroFilters({ dataInicio: today, dataFim: today });
  };

  const handlePreset7Dias = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 6);
    setFinanceiroFilters({ dataInicio: formatYMD(start), dataFim: formatYMD(end) });
  };

  const handlePresetEsteMes = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setFinanceiroFilters({ dataInicio: formatYMD(start), dataFim: formatYMD(end) });
  };

  const handlePresetProximos30Dias = () => {
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 30);
    setFinanceiroFilters({ dataInicio: formatYMD(start), dataFim: formatYMD(end) });
  };

  const handleClearFilters = () => {
    resetFinanceiroFilters();
  };

  const hasActiveFilters = Boolean(
    searchTerm || tipoTab !== 'all' || statusFilter !== 'all' || dataInicio || dataFim
  );

  const handleOpenNovoTitulo = (tipo: 'receita' | 'despesa') => {
    setNovoTituloTipo(tipo);
    setIsNovoTituloOpen(true);
  };

  const handleLiquidar = (id: number) => {
    if (confirm('Deseja confirmar a liquidação (quitação) deste título financeiro?')) {
      liquidarMutation.mutate(id);
    }
  };

  const handleCancelar = (id: number) => {
    if (confirm('Tem certeza que deseja cancelar este título financeiro?')) {
      cancelarMutation.mutate(id);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm('Tem certeza que deseja excluir permanentemente este lançamento?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <Button
            variant="outline"
            size="md"
            onClick={() => {
              if (window.history.length > 1) {
                navigate(-1);
              } else {
                navigate('/dashboard');
              }
            }}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            title="Voltar para a tela anterior"
            className="font-bold text-[#002B5B] dark:text-white border-[#002B5B]/20 dark:border-white/20 hover:bg-[#F4F7FA] dark:hover:bg-white/10"
          >
            Voltar
          </Button>

          <div>
            <h1 className="text-2xl font-extrabold text-[#002B5B] dark:text-white tracking-tight flex items-center gap-2">
              <DollarSign className="w-7 h-7 text-[#002B5B] dark:text-white" />
              Módulo Financeiro & Contas
            </h1>
            <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] mt-0.5">
              Gestão unificada de Contas a Pagar, Contas a Receber e Projeção de Caixa.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="md" onClick={() => refetch()} title="Atualizar listagem">
            <RefreshCw className="w-4 h-4" />
          </Button>

          <Button
            variant="outline"
            size="md"
            leftIcon={<Settings className="w-4 h-4 text-[#427D9D] dark:text-sky-300" />}
            onClick={() => setIsConfigOpen(true)}
          >
            Configurações
          </Button>

          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => handleOpenNovoTitulo('despesa')}
          >
            Novo Lançamento
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Contas a Receber */}
        <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-5 shadow-xs space-y-2 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider">
              Contas a Receber (Em Aberto)
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#E4F4EC] dark:bg-emerald-500/20 text-[#2F9E6D] dark:text-emerald-300 flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-[#002B5B] dark:text-white num-tabular">
            R$ {formatMoney(kpis.totalAReceber)}
          </p>
          <span className="text-xs text-[#2F9E6D] dark:text-emerald-400 font-semibold block">
            {kpis.countReceber} {kpis.countReceber === 1 ? 'título a receber' : 'títulos a receber'}
          </span>
        </div>

        {/* KPI 2: Contas a Pagar */}
        <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-5 shadow-xs space-y-2 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider">
              Contas a Pagar (Em Aberto)
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FBE6E6] dark:bg-rose-500/20 text-[#C63B3B] dark:text-rose-400 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-[#002B5B] dark:text-white num-tabular">
            R$ {formatMoney(kpis.totalAPagar)}
          </p>
          <span className="text-xs text-[#C63B3B] dark:text-rose-400 font-semibold block">
            {kpis.countPagar} {kpis.countPagar === 1 ? 'compromisso a pagar' : 'compromissos a pagar'}
          </span>
        </div>

        {/* KPI 3: Saldo Previsto */}
        <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-5 shadow-xs space-y-2 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider">
              Saldo Previsto em Aberto
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#EDF1F6] dark:bg-white/10 text-[#002B5B] dark:text-white flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p
            className={`text-2xl font-extrabold num-tabular ${
              kpis.saldoPrevisto >= 0 ? 'text-[#002B5B] dark:text-white' : 'text-[#C63B3B] dark:text-rose-400'
            }`}
          >
            R$ {formatMoney(kpis.saldoPrevisto)}
          </p>
          <span className="text-xs text-[#5E6878] dark:text-[#9BBEC8] block">
            Projeção líquida de entradas vs saídas
          </span>
        </div>

        {/* KPI 4: Total Liquidado */}
        <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-5 shadow-xs space-y-2 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider">
              Total Realizado (Quitado)
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#ECF3F6] dark:bg-sky-500/20 text-[#427D9D] dark:text-sky-300 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-[#002B5B] dark:text-white num-tabular">
            R$ {formatMoney(kpis.totalLiquidadoReceitas)}
          </p>
          <span className="text-xs text-[#427D9D] dark:text-sky-300 font-semibold block">
            Recebido | Pago: R$ {formatMoney(kpis.totalLiquidadoDespesas)}
          </span>
        </div>
      </div>

      {/* Container Unificado de Gestão Financeira & Lançamentos */}
      <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 overflow-hidden shadow-xs transition-colors">
        {/* Filtros e Barra de Busca */}
        <div className="p-4 sm:p-5 border-b border-[#002B5B]/8 dark:border-white/10 space-y-4">
          {/* Abas Tipo de Título */}
          <div className="flex items-center justify-between border-b border-[#002B5B]/8 dark:border-white/10 pb-2 flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setFinanceiroFilters({ tipoTab: 'all' })}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  tipoTab === 'all'
                    ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-sm'
                    : 'bg-[#EDF1F6] dark:bg-white/10 text-[#5E6878] dark:text-[#9BBEC8] hover:bg-[#002B5B]/10 dark:hover:bg-white/20 hover:text-[#002B5B] dark:hover:text-white'
                }`}
              >
                Todos os Títulos ({titulos.length})
              </button>
              <button
                type="button"
                onClick={() => setFinanceiroFilters({ tipoTab: 'receita' })}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  tipoTab === 'receita'
                    ? 'bg-[#2F9E6D] dark:bg-emerald-600 text-white shadow-sm'
                    : 'bg-[#E4F4EC] dark:bg-emerald-500/20 text-[#2F9E6D] dark:text-emerald-300 hover:bg-[#2F9E6D]/20'
                }`}
              >
                <ArrowDownLeft className="w-3.5 h-3.5" />
                Contas a Receber ({titulos.filter((t) => t.tipo === 'receita').length})
              </button>
              <button
                type="button"
                onClick={() => setFinanceiroFilters({ tipoTab: 'despesa' })}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  tipoTab === 'despesa'
                    ? 'bg-[#C63B3B] dark:bg-rose-600 text-white shadow-sm'
                    : 'bg-[#FBE6E6] dark:bg-rose-500/20 text-[#C63B3B] dark:text-rose-400 hover:bg-[#C63B3B]/20'
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                Contas a Pagar ({titulos.filter((t) => t.tipo === 'despesa').length})
              </button>
            </div>

            {/* Filtro Status Pills */}
            <div className="flex items-center gap-1 text-xs flex-wrap">
              <span className="text-[#5E6878] dark:text-[#9BBEC8] font-medium mr-1">Status:</span>
              {(['all', 'pendente', 'pago', 'vencido', 'cancelado'] as const).map((st) => {
                const labels = {
                  all: 'Todos',
                  pendente: 'Pendentes',
                  pago: 'Pagos',
                  vencido: 'Vencidos',
                  cancelado: 'Cancelados',
                };
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFinanceiroFilters({ statusFilter: st })}
                    className={`px-2 py-1 rounded-lg font-medium transition-colors ${
                      statusFilter === st
                        ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white'
                        : 'text-[#5E6878] dark:text-[#9BBEC8] hover:bg-[#EDF1F6] dark:hover:bg-white/10'
                    }`}
                  >
                    {labels[st]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Linha de Busca, Critério de Data e DatePickers */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            {/* Busca Textual */}
            <div className="md:col-span-5">
              <Input
                label="Buscar Lançamentos"
                placeholder="Buscar por descrição, cliente/fornecedor, categoria (#123)..."
                leftIcon={<Search className="w-4 h-4" />}
                value={searchTerm}
                onChange={(e) => setFinanceiroFilters({ searchTerm: e.target.value })}
              />
            </div>

            {/* Critério de Filtragem de Data */}
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-[#002B5B] dark:text-white mb-1.5">
                Filtrar Data Por
              </label>
              <select
                value={dataTipo}
                onChange={(e) => setFinanceiroFilters({ dataTipo: e.target.value as DataTipoTituloFilter })}
                className="w-full bg-white dark:bg-[#00244D] text-xs text-[#2E3644] dark:text-white px-3 py-2 rounded-xl border border-[#002B5B]/15 dark:border-white/15 outline-none focus:border-[#002B5B] dark:focus:border-[#427D9D] transition-all h-[38px]"
              >
                <option value="qualquer">Vencimento ou Pagamento</option>
                <option value="vencimento">Apenas Data de Vencimento</option>
                <option value="pagamento">Apenas Data de Pagamento</option>
              </select>
            </div>

            {/* Data Inicial */}
            <div className="md:col-span-2">
              <DatePicker
                label="Data Inicial"
                value={dataInicio}
                onChange={(val) => setFinanceiroFilters({ dataInicio: val })}
                placeholder="DD/MM/AAAA"
              />
            </div>

            {/* Data Final */}
            <div className="md:col-span-2">
              <DatePicker
                label="Data Final"
                value={dataFim}
                onChange={(val) => setFinanceiroFilters({ dataFim: val })}
                placeholder="DD/MM/AAAA"
              />
            </div>
          </div>

          {/* Atalhos Rápidos e Resumo */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#002B5B]/8 dark:border-white/10 text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[#5E6878] dark:text-[#9BBEC8] font-medium mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-[#427D9D] dark:text-sky-300" /> Atalhos:
              </span>
              <button
                type="button"
                onClick={handlePresetHoje}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                  dataInicio === formatYMD(new Date()) && dataFim === formatYMD(new Date())
                    ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white'
                    : 'bg-[#EDF1F6] dark:bg-white/10 hover:bg-[#002B5B]/10 dark:hover:bg-white/20 text-[#002B5B] dark:text-white'
                }`}
              >
                Hoje
              </button>
              <button
                type="button"
                onClick={handlePreset7Dias}
                className="px-2.5 py-1 rounded-lg bg-[#EDF1F6] dark:bg-white/10 hover:bg-[#002B5B]/10 dark:hover:bg-white/20 text-[#002B5B] dark:text-white font-medium transition-colors"
              >
                Últimos 7 dias
              </button>
              <button
                type="button"
                onClick={handlePresetEsteMes}
                className="px-2.5 py-1 rounded-lg bg-[#EDF1F6] dark:bg-white/10 hover:bg-[#002B5B]/10 dark:hover:bg-white/20 text-[#002B5B] dark:text-white font-medium transition-colors"
              >
                Este Mês
              </button>
              <button
                type="button"
                onClick={handlePresetProximos30Dias}
                className="px-2.5 py-1 rounded-lg bg-[#EDF1F6] dark:bg-white/10 hover:bg-[#002B5B]/10 dark:hover:bg-white/20 text-[#002B5B] dark:text-white font-medium transition-colors"
              >
                Próximos 30 dias
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="px-2.5 py-1 rounded-lg text-[#C63B3B] dark:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20 font-semibold flex items-center gap-1 transition-colors"
                >
                  <X className="w-3.5 h-3.5" /> Limpar Filtros
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabela de Títulos Financeiros */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] dark:bg-white/5 text-[#002B5B] dark:text-white border-b border-[#002B5B]/10 dark:border-white/10 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4 w-28">Tipo / ID</th>
                <th className="py-3.5 px-4">Descrição</th>
                <th className="py-3.5 px-4">Favorecido / Contato</th>
                <th className="py-3.5 px-4">Categoria</th>
                <th className="py-3.5 px-4">Vencimento</th>
                <th className="py-3.5 px-4">Valor (R$)</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#002B5B]/6 dark:divide-white/5 bg-white dark:bg-[#00244D]">
              {isLoadingTitulos ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#5E6878] dark:text-slate-400">
                    Carregando títulos financeiros...
                  </td>
                </tr>
              ) : filteredTitulos.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#5E6878] dark:text-slate-400">
                    {hasActiveFilters
                      ? 'Nenhum lançamento financeiro encontrado para os filtros selecionados.'
                      : 'Nenhum lançamento financeiro cadastrado ainda. Clique em "Novo Lançamento".'}
                  </td>
                </tr>
              ) : (
                paginatedTitulos.map((titulo) => {
                  const pessoa = titulo.pessoa_id ? pessoasMap.get(titulo.pessoa_id) : null;
                  const pessoaNome = pessoa?.nome || titulo.pessoa_nome || 'Não vinculado';
                  const categoria = categoriasMap.get(titulo.categoria_id);
                  const categoriaNome = categoria?.nome || titulo.categoria_nome || 'Geral';
                  const vencido = isVencido(titulo);
                  const isReceita = titulo.tipo === 'receita';

                  return (
                    <tr key={titulo.id} className="hover:bg-[#F4F7FA] dark:hover:bg-white/5 transition-colors">
                      {/* Tipo / ID */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`p-1 rounded-md font-bold text-xs ${
                              isReceita
                                ? 'bg-[#E4F4EC] dark:bg-emerald-500/20 text-[#2F9E6D] dark:text-emerald-300'
                                : 'bg-[#FBE6E6] dark:bg-rose-500/20 text-[#C63B3B] dark:text-rose-400'
                            }`}
                            title={isReceita ? 'Conta a Receber (Receita)' : 'Conta a Pagar (Despesa)'}
                          >
                            {isReceita ? (
                              <ArrowDownLeft className="w-3.5 h-3.5" />
                            ) : (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            )}
                          </span>
                          <span className="font-mono font-bold text-xs text-[#002B5B]/80 dark:text-[#9BBEC8]">
                            #{titulo.id}
                          </span>
                        </div>
                      </td>

                      {/* Descrição */}
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-[#002B5B] dark:text-white block">{titulo.descricao}</span>
                        {titulo.observacoes && (
                          <span className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8] truncate max-w-xs block">
                            {titulo.observacoes}
                          </span>
                        )}
                      </td>

                      {/* Favorecido / Contato */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-xs">
                          <User className="w-3.5 h-3.5 text-[#5E6878] dark:text-[#9BBEC8] shrink-0" />
                          <span className="text-[#2E3644] dark:text-slate-200 font-medium">{pessoaNome}</span>
                        </div>
                      </td>

                      {/* Categoria */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                          <Layers className="w-3.5 h-3.5 text-[#427D9D] dark:text-sky-300 shrink-0" />
                          <span>{categoriaNome}</span>
                        </div>
                      </td>

                      {/* Vencimento */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-semibold text-[#002B5B] dark:text-white mono">
                            {titulo.data_vencimento
                              ? new Date(`${titulo.data_vencimento}T00:00:00`).toLocaleDateString('pt-BR')
                              : '-'}
                          </span>
                          {vencido ? (
                            <span className="text-[10px] text-[#C63B3B] dark:text-rose-400 font-bold flex items-center gap-0.5 mt-0.5">
                              <AlertTriangle className="w-3 h-3" /> Vencido
                            </span>
                          ) : titulo.data_pagamento ? (
                            <span className="text-[10px] text-[#2F9E6D] dark:text-emerald-400">
                              Pago em {new Date(`${titulo.data_pagamento}T00:00:00`).toLocaleDateString('pt-BR')}
                            </span>
                          ) : null}
                        </div>
                      </td>

                      {/* Valor */}
                      <td className="py-3.5 px-4 num-tabular font-extrabold text-sm">
                        <span className={isReceita ? 'text-[#2F9E6D] dark:text-emerald-400' : 'text-[#C63B3B] dark:text-rose-400'}>
                          {isReceita ? '+ ' : '- '}R$ {formatMoney(titulo.valor)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {titulo.status === 'pago' ? (
                          <Badge variant="success">Quitado</Badge>
                        ) : vencido ? (
                          <Badge variant="danger">Vencido</Badge>
                        ) : titulo.status === 'pendente' ? (
                          <Badge variant="warning">Em Aberto</Badge>
                        ) : (
                          <Badge variant="neutral">Cancelado</Badge>
                        )}
                      </td>

                      {/* Ações */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {titulo.status === 'pendente' && (
                            <button
                              type="button"
                              onClick={() => handleLiquidar(titulo.id)}
                              title={isReceita ? 'Marcar como Recebido' : 'Marcar como Pago'}
                              className="p-1.5 text-[#2F9E6D] dark:text-emerald-400 hover:bg-[#E4F4EC] dark:hover:bg-emerald-500/20 rounded-lg transition-colors"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}

                          {titulo.status !== 'cancelado' && titulo.status !== 'pago' && (
                            <button
                              type="button"
                              onClick={() => handleCancelar(titulo.id)}
                              title="Cancelar Lançamento"
                              className="p-1.5 text-[#5E6878] dark:text-[#9BBEC8] hover:bg-[#EDF1F6] dark:hover:bg-white/10 rounded-lg transition-colors"
                            >
                              <MinusCircle className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(titulo.id)}
                            title="Excluir Registro"
                            className="p-1.5 text-[#C63B3B] dark:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20 rounded-lg transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={setItemsPerPage}
          totalItems={filteredTitulos.length}
          itemName="lançamentos"
        />
      </div>

      {/* Modal Novo Lançamento (Conta a Pagar / Receber) */}
      <NovoTituloModal
        isOpen={isNovoTituloOpen}
        onClose={() => setIsNovoTituloOpen(false)}
        tipoInicial={novoTituloTipo}
      />

      {/* Modal Configurações Financeiras (Formas de Pagamento & Categorias) */}
      <ConfiguracoesFinanceirasModal
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
      />
    </div>
  );
};
