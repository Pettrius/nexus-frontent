import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { financeiroService } from '../../services/financeiroService';
import { pessoaService } from '../../services/pessoaService';
import { TituloFinanceiro } from '../../types/financeiro';
import { formatMoney, toNumber } from '../../utils/formatters';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { DatePicker } from '../../components/ui/DatePicker';
import { Pagination } from '../../components/ui/Pagination';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { toast } from '../../store/useToastStore';
import {
  TableContainer,
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableLoading,
  TableEmpty,
  TableActions,
  TableActionButton,
} from '../../components/ui/Table';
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
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeft,
  Filter,
  X,
  User,
  Calendar,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  useFilterStore,
  TipoTituloFilter,
  DataTipoTituloFilter,
  formatYMD,
} from '../../store/useFilterStore';
import { usePermissao, SEM_PERMISSAO } from '../../hooks/usePermissao';
import { P } from '../../types/permissao';

export const FinanceiroPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { pode, propsAcao } = usePermissao();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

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
  const [tituloParaEditar, setTituloParaEditar] = useState<TituloFinanceiro | null>(null);
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  const handleOpenEdit = (titulo: TituloFinanceiro) => {
    setTituloParaEditar(titulo);
    setNovoTituloTipo(titulo.tipo);
    setIsNovoTituloOpen(true);
  };

  // Queries
  const { data: titulos = [], isLoading: isLoadingTitulos, refetch } = useQuery({
    queryKey: ['titulos'],
    queryFn: () => financeiroService.listarTitulos({ limit: 200 }),
  });

  // KPIs calculados no banco, sobre todos os títulos (a lista abaixo é paginada
  // e somar só o que está carregado daria totais errados).
  const { data: resumo } = useQuery({
    queryKey: ['titulos-resumo'],
    queryFn: financeiroService.obterResumo,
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['titulos'] });
      queryClient.invalidateQueries({ queryKey: ['titulos-resumo'] });
      toast.success('Título liquidado / baixado com sucesso!');
    },
  });

  const cancelarMutation = useMutation({
    mutationFn: (id: number) => financeiroService.cancelarTitulo(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['titulos'] });
      queryClient.invalidateQueries({ queryKey: ['titulos-resumo'] });
      toast.success('Título cancelado com sucesso!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => financeiroService.deletarTitulo(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['titulos'] });
      queryClient.invalidateQueries({ queryKey: ['titulos-resumo'] });
      toast.success('Título financeiro excluído com sucesso!');
    },
  });

  // KPIs Consolidados
  const kpis = {
    totalAReceber: toNumber(resumo?.total_a_receber ?? 0),
    countReceber: resumo?.quantidade_a_receber ?? 0,
    totalAPagar: toNumber(resumo?.total_a_pagar ?? 0),
    countPagar: resumo?.quantidade_a_pagar ?? 0,
    saldoPrevisto: toNumber(resumo?.saldo_previsto ?? 0),
    totalLiquidadoReceitas: toNumber(resumo?.total_recebido ?? 0),
    totalLiquidadoDespesas: toNumber(resumo?.total_pago ?? 0),
    totalLiquidadoLiquido: toNumber(resumo?.saldo_realizado ?? 0),
    quantidadeVencidos: resumo?.quantidade_vencidos ?? 0,
  };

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

  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    confirmText: string;
    variant: 'danger' | 'warning' | 'success' | 'primary' | 'info';
    itemName?: string;
    itemDetails?: React.ReactNode;
    onConfirm: () => Promise<unknown> | void;
  } | null>(null);

  const handleOpenNovoTitulo = (tipo: 'receita' | 'despesa') => {
    setNovoTituloTipo(tipo);
    setIsNovoTituloOpen(true);
  };

  const handleLiquidar = (titulo: TituloFinanceiro) => {
    const isReceita = titulo.tipo === 'receita';
    setConfirmAction({
      title: isReceita ? 'Confirmar Recebimento' : 'Confirmar Liquidação',
      description: `Deseja confirmar a liquidação deste título financeiro? O status passará para pago.`,
      confirmText: isReceita ? 'Confirmar Recebimento' : 'Quitar Parcela',
      variant: 'success',
      itemName: titulo.descricao,
      itemDetails: (
        <div className="space-y-0.5 mt-0.5">
          <p>
            <span className="font-semibold text-[#002B5B] dark:text-white">Valor:</span>{' '}
            R$ {formatMoney(titulo.valor)}
          </p>
          <p>
            <span className="font-semibold text-[#002B5B] dark:text-white">Tipo:</span>{' '}
            {isReceita ? 'Receita a receber' : 'Despesa a pagar'}
          </p>
        </div>
      ),
      onConfirm: async () => {
        await liquidarMutation.mutateAsync(titulo.id);
        setConfirmAction(null);
      },
    });
  };

  const handleCancelar = (titulo: TituloFinanceiro) => {
    setConfirmAction({
      title: 'Cancelar Lançamento Financeiro',
      description: 'Tem certeza que deseja cancelar este lançamento? O status será alterado para cancelado.',
      confirmText: 'Cancelar Título',
      variant: 'warning',
      itemName: titulo.descricao,
      itemDetails: (
        <div className="space-y-0.5 mt-0.5">
          <p>
            <span className="font-semibold text-[#002B5B] dark:text-white">Valor:</span>{' '}
            R$ {formatMoney(titulo.valor)}
          </p>
        </div>
      ),
      onConfirm: async () => {
        await cancelarMutation.mutateAsync(titulo.id);
        setConfirmAction(null);
      },
    });
  };

  const handleDelete = (titulo: TituloFinanceiro) => {
    setConfirmAction({
      title: 'Excluir Lançamento Financeiro',
      description: 'Tem certeza que deseja excluir permanentemente este lançamento? Esta ação não poderá ser desfeita.',
      confirmText: 'Excluir Registro',
      variant: 'danger',
      itemName: titulo.descricao,
      itemDetails: (
        <div className="space-y-0.5 mt-0.5">
          <p>
            <span className="font-semibold text-[#002B5B] dark:text-white">Valor:</span>{' '}
            R$ {formatMoney(titulo.valor)}
          </p>
        </div>
      ),
      onConfirm: async () => {
        await deleteMutation.mutateAsync(titulo.id);
        setConfirmAction(null);
      },
    });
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
          <Button variant="outline" size="md" onClick={() => {
              refetch();
              queryClient.invalidateQueries({ queryKey: ['titulos-resumo'] });
            }}
            title="Atualizar listagem">
            <RefreshCw className="w-4 h-4" />
          </Button>

          <span title={pode(P.FINANCEIRO_CONFIGURAR) ? undefined : SEM_PERMISSAO}>
            <Button
              variant="outline"
              size="md"
              leftIcon={<Settings className="w-4 h-4 text-[#427D9D] dark:text-sky-300" />}
              onClick={() => setIsConfigOpen(true)}
              disabled={!pode(P.FINANCEIRO_CONFIGURAR)}
            >
              Configurações
            </Button>
          </span>

          <span title={pode(P.FINANCEIRO_CRIAR) ? undefined : SEM_PERMISSAO}>
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => handleOpenNovoTitulo('despesa')}
              disabled={!pode(P.FINANCEIRO_CRIAR)}
            >
              Novo Lançamento
            </Button>
          </span>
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
      <TableContainer>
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
        <Table>
          <TableHeader>
            <TableHead className="w-28">Tipo / ID</TableHead>
            <TableHead>Descrição</TableHead>
            <TableHead>Favorecido / Contato</TableHead>
            <TableHead>Categoria</TableHead>
            <TableHead>Vencimento</TableHead>
            <TableHead>Valor (R$)</TableHead>
            <TableHead>Status</TableHead>
            <TableHead align="right">Ações</TableHead>
          </TableHeader>
          <TableBody>
            {isLoadingTitulos ? (
              <TableLoading colSpan={8} message="Carregando títulos financeiros..." />
            ) : filteredTitulos.length === 0 ? (
              <TableEmpty
                colSpan={8}
                message={
                  hasActiveFilters
                    ? 'Nenhum lançamento financeiro encontrado para os filtros selecionados.'
                    : 'Nenhum lançamento financeiro cadastrado ainda. Clique em "Novo Lançamento".'
                }
              />
            ) : (
              paginatedTitulos.map((titulo) => {
                const pessoa = titulo.pessoa_id ? pessoasMap.get(titulo.pessoa_id) : null;
                const pessoaNome = pessoa?.nome || titulo.pessoa_nome || 'Não vinculado';
                const categoria = categoriasMap.get(titulo.categoria_id);
                const categoriaNome = categoria?.nome || titulo.categoria_nome || 'Geral';
                const vencido = isVencido(titulo);
                const isReceita = titulo.tipo === 'receita';
                // Título de venda: valor e vencimento pertencem à venda, não ao financeiro.
                const origemVenda = Boolean(titulo.venda_id);

                return (
                  <TableRow key={titulo.id}>
                    {/* Tipo / ID */}
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isReceita ? 'bg-[#2F9E6D]' : 'bg-[#C63B3B]'
                          }`}
                        />
                        <span className="font-mono font-bold text-xs text-[#002B5B] dark:text-white">
                          #{titulo.id}
                        </span>
                        <Badge variant={isReceita ? 'success' : 'danger'} className="text-[10px] px-1.5 py-0">
                          {isReceita ? 'Rec' : 'Desp'}
                        </Badge>
                      </div>
                    </TableCell>

                    {/* Descrição */}
                    <TableCell>
                      <span className="font-bold text-[#002B5B] dark:text-white block">
                        {titulo.descricao}
                      </span>
                      {origemVenda && (
                        <Badge variant="info" className="text-[10px] px-1.5 py-0 mt-0.5">
                          Gerado pela venda
                        </Badge>
                      )}
                      {titulo.observacoes && (
                        <span className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8] line-clamp-1">
                          {titulo.observacoes}
                        </span>
                      )}
                    </TableCell>

                    {/* Favorecido / Contato */}
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                        <User className="w-3.5 h-3.5 shrink-0 text-[#002B5B]/50 dark:text-[#9BBEC8]" />
                        <span className="truncate max-w-[140px]">{pessoaNome}</span>
                      </div>
                    </TableCell>

                    {/* Categoria */}
                    <TableCell>
                      <span className="text-xs text-[#5E6878] dark:text-[#9BBEC8] bg-[#EDF1F6] dark:bg-white/10 px-2 py-0.5 rounded-md font-medium">
                        {categoriaNome}
                      </span>
                    </TableCell>

                    {/* Vencimento */}
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs">
                        <Calendar className="w-3.5 h-3.5 shrink-0 text-[#5E6878] dark:text-[#9BBEC8]" />
                        <span
                          className={`font-semibold ${
                            vencido
                              ? 'text-[#C63B3B] dark:text-rose-400 font-bold'
                              : 'text-[#2E3644] dark:text-slate-200'
                          }`}
                        >
                          {titulo.data_vencimento
                            ? new Date(titulo.data_vencimento + 'T12:00:00').toLocaleDateString('pt-BR')
                            : '-'}
                        </span>
                      </div>
                    </TableCell>

                    {/* Valor */}
                    <TableCell className="num-tabular font-extrabold text-xs text-[#002B5B] dark:text-white">
                      R$ {formatMoney(titulo.valor)}
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      {titulo.status === 'pago' ? (
                        <Badge variant="success">
                          {isReceita ? 'Recebido' : 'Liquidado'}
                        </Badge>
                      ) : vencido ? (
                        <Badge variant="danger">Vencido</Badge>
                      ) : titulo.status === 'pendente' ? (
                        <Badge variant="warning">Em Aberto</Badge>
                      ) : (
                        <Badge variant="neutral">Cancelado</Badge>
                      )}
                    </TableCell>

                    {/* Ações */}
                    <TableCell align="right">
                      <TableActions>
                        {titulo.status === 'pendente' && (
                          <TableActionButton
                            variant="success"
                            icon={<CheckCircle2 className="w-4 h-4" />}
                            onClick={() => handleLiquidar(titulo)}
                            {...propsAcao(
                              P.FINANCEIRO_EDITAR,
                              isReceita ? 'Quitar Parcela (Recebido)' : 'Quitar Parcela (Pago)'
                            )}
                          />
                        )}

                        {titulo.status === 'pendente' && (
                          <TableActionButton
                            variant="edit"
                            icon={<Pencil className="w-4 h-4" />}
                            onClick={() => handleOpenEdit(titulo)}
                            {...propsAcao(P.FINANCEIRO_EDITAR, 'Editar Lançamento')}
                          />
                        )}

                        {titulo.status !== 'cancelado' && titulo.status !== 'pago' && (
                          <TableActionButton
                            variant="warning"
                            icon={<MinusCircle className="w-4 h-4" />}
                            onClick={() => handleCancelar(titulo)}
                            {...propsAcao(P.FINANCEIRO_EDITAR, 'Cancelar Lançamento')}
                          />
                        )}

                        <TableActionButton
                          variant="delete"
                          icon={<Trash2 className="w-4 h-4" />}
                          onClick={() => handleDelete(titulo)}
                          {...(origemVenda
                            ? {
                                disabled: true,
                                title:
                                  'Gerado por uma venda: cancele ou edite a venda para remover este título.',
                              }
                            : propsAcao(P.FINANCEIRO_EXCLUIR, 'Excluir Registro'))}
                        />
                      </TableActions>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={setItemsPerPage}
          totalItems={filteredTitulos.length}
          itemName="lançamentos"
        />
      </TableContainer>

      {/* Modal Novo/Editar Lançamento (Conta a Pagar / Receber) */}
      <NovoTituloModal
        isOpen={isNovoTituloOpen}
        onClose={() => {
          setIsNovoTituloOpen(false);
          setTituloParaEditar(null);
        }}
        tipoInicial={novoTituloTipo}
        tituloParaEditar={tituloParaEditar}
      />

      {/* Modal Configurações Financeiras (Formas de Pagamento & Categorias) */}
      <ConfiguracoesFinanceirasModal
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
      />

      {/* Modal de Confirmação Financeira Reutilizável */}
      <ConfirmModal
        isOpen={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={confirmAction?.onConfirm || (() => {})}
        title={confirmAction?.title}
        description={confirmAction?.description}
        itemName={confirmAction?.itemName}
        itemDetails={confirmAction?.itemDetails}
        confirmText={confirmAction?.confirmText}
        variant={confirmAction?.variant}
        isLoading={liquidarMutation.isPending || cancelarMutation.isPending || deleteMutation.isPending}
      />
    </div>
  );
};
