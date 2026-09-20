import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { vendaService } from '../../services/vendaService';
import { pessoaService } from '../../services/pessoaService';
import { Venda } from '../../types/venda';
import { formatMoney, toNumber } from '../../utils/formatters';
import { NovaVendaModal } from './NovaVendaModal';
import { DetalhesVendaModal } from './DetalhesVendaModal';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { DatePicker } from '../../components/ui/DatePicker';
import { Pagination } from '../../components/ui/Pagination';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { toast } from '../../store/useToastStore';
import { parseApiError } from '../../utils/apiError';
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
import {
  ShoppingCart,
  Plus,
  RefreshCw,
  Eye,
  Ban,
  Search,
  User,
  Filter,
  X,
  Pencil,
} from 'lucide-react';
import { useFilterStore, formatYMD } from '../../store/useFilterStore';
import { usePermissao, SEM_PERMISSAO } from '../../hooks/usePermissao';
import { P } from '../../types/permissao';

export const VendasPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { pode, propsAcao } = usePermissao();
  
  // Filtros Globais Persistidos
  const {
    vendas: { searchTerm, dataInicio, dataFim },
    setVendasFilters,
    resetVendasFilters,
  } = useFilterStore();

  // Modais
  const [isNovaVendaOpen, setIsNovaVendaOpen] = useState(false);
  const [vendaParaEditar, setVendaParaEditar] = useState<Venda | null>(null);
  const [selectedVendaDetalhes, setSelectedVendaDetalhes] = useState<Venda | null>(null);

  const handleOpenNovaVenda = () => {
    setVendaParaEditar(null);
    setIsNovaVendaOpen(true);
  };

  const handleOpenEditarVenda = (venda: Venda) => {
    setVendaParaEditar(venda);
    setIsNovaVendaOpen(true);
  };

  // Mutação para cancelar venda
  const [vendaToCancel, setVendaToCancel] = useState<Venda | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const cancelarMutation = useMutation({
    mutationFn: (id: number) => vendaService.atualizarStatus(id, 'cancelada'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendas'] });
      queryClient.invalidateQueries({ queryKey: ['produtos'] });
      queryClient.invalidateQueries({ queryKey: ['movimentacoes'] });
      queryClient.invalidateQueries({ queryKey: ['titulos'] });
      toast.success('Venda cancelada com sucesso!');
      setVendaToCancel(null);
      setCancelError(null);
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(
        err,
        'Não foi possível cancelar esta venda. Tente novamente mais tarde.'
      );
      setCancelError(parsed.message);
    },
  });

  const handleOpenCancelar = (venda: Venda) => {
    setCancelError(null);
    setVendaToCancel(venda);
  };

  const handleConfirmCancelar = () => {
    if (vendaToCancel) {
      cancelarMutation.mutate(vendaToCancel.id);
    }
  };
  const [isDetalhesOpen, setIsDetalhesOpen] = useState(false);

  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { data: vendas = [], isLoading, refetch } = useQuery({
    queryKey: ['vendas'],
    queryFn: () => vendaService.listar({ limit: 200 }),
  });

  const { data: pessoas = [] } = useQuery({
    queryKey: ['pessoas'],
    queryFn: () => pessoaService.listar(),
  });

  const pessoasMap = useMemo(() => {
    return new Map(pessoas.map((p) => [p.id, p]));
  }, [pessoas]);

  const getClienteNome = (venda: Venda): string => {
    if (venda.cliente_nome) return venda.cliente_nome;
    if (venda.cliente_id && pessoasMap.has(venda.cliente_id)) {
      return pessoasMap.get(venda.cliente_id)!.nome;
    }
    return 'Consumidor Final';
  };

  const handleOpenDetalhes = (venda: Venda) => {
    setSelectedVendaDetalhes(venda);
    setIsDetalhesOpen(true);
  };

  const handlePresetHoje = () => {
    const today = formatYMD(new Date());
    setVendasFilters({ dataInicio: today, dataFim: today });
  };

  const handlePreset7Dias = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 6);
    setVendasFilters({ dataInicio: formatYMD(start), dataFim: formatYMD(end) });
  };

  const handlePresetEsteMes = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setVendasFilters({ dataInicio: formatYMD(start), dataFim: formatYMD(end) });
  };

  const handleClearFilters = () => {
    resetVendasFilters();
  };

  const hasActiveFilters = Boolean(searchTerm || dataInicio || dataFim);

  const filteredVendas = useMemo(() => {
    return vendas.filter((venda) => {
      // Filtro de texto / busca por cliente e número
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase().trim();
        const clienteNome = getClienteNome(venda).toLowerCase();
        const numVenda = (venda.numero_venda || venda.id).toString();
        const status = (venda.status || '').toLowerCase();
        const obs = (venda.observacoes || '').toLowerCase();

        const matches =
          clienteNome.includes(term) ||
          numVenda.includes(term) ||
          status.includes(term) ||
          obs.includes(term);

        if (!matches) return false;
      }

      // Filtro por Data
      if (dataInicio || dataFim) {
        const vendaDate = new Date(venda.data_venda);
        if (dataInicio) {
          const [startY, startM, startD] = dataInicio.split('-').map(Number);
          const startDate = new Date(startY, startM - 1, startD, 0, 0, 0, 0);
          if (vendaDate < startDate) return false;
        }
        if (dataFim) {
          const [endY, endM, endD] = dataFim.split('-').map(Number);
          const endDate = new Date(endY, endM - 1, endD, 23, 59, 59, 999);
          if (vendaDate > endDate) return false;
        }
      }

      return true;
    });
  }, [vendas, searchTerm, dataInicio, dataFim, pessoasMap]);

  // Reseta para a página 1 ao alterar filtros ou busca
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, dataInicio, dataFim, itemsPerPage]);

  const totalPages = Math.ceil(filteredVendas.length / itemsPerPage) || 1;
  const paginatedVendas = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredVendas.slice(start, start + itemsPerPage);
  }, [filteredVendas, currentPage, itemsPerPage]);

  const statusBadges = {
    concluida: <Badge variant="success">Concluída</Badge>,
    prospecto: <Badge variant="warning">Em Aberto</Badge>,
    cancelada: <Badge variant="danger">Cancelada</Badge>,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#002B5B] dark:text-white tracking-tight flex items-center gap-2">
            <ShoppingCart className="w-7 h-7 text-[#002B5B] dark:text-white" />
            Vendas e Pedidos (Frente de Caixa)
          </h1>
          <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] mt-1">
            Consulte o histórico de vendas, filtre por datas e emita novos pedidos com controle de estoque e caixa.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="md" onClick={() => refetch()} title="Atualizar listagem">
            <RefreshCw className="w-4 h-4" />
          </Button>
          <span title={pode(P.VENDAS_CRIAR) ? undefined : SEM_PERMISSAO}>
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={handleOpenNovaVenda}
              disabled={!pode(P.VENDAS_CRIAR)}
            >
              Iniciar Venda
            </Button>
          </span>
        </div>
      </div>

      {/* Container Unificado de Filtros e Tabela de Vendas */}
      <TableContainer>
        {/* Barra de Filtros e Busca */}
        <div className="p-4 sm:p-5 border-b border-[#002B5B]/8 dark:border-white/10 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            {/* Campo de Busca */}
            <div className="md:col-span-6">
              <Input
                label="Buscar Vendas"
                placeholder="Buscar por nome do cliente, nº da venda (#123)..."
                leftIcon={<Search className="w-4 h-4" />}
                value={searchTerm}
                onChange={(e) => setVendasFilters({ searchTerm: e.target.value })}
              />
            </div>

            {/* Filtro Data Inicial */}
            <div className="md:col-span-3">
              <DatePicker
                label="Data Inicial"
                value={dataInicio}
                onChange={(val) => setVendasFilters({ dataInicio: val })}
                placeholder="DD/MM/AAAA"
              />
            </div>

            {/* Filtro Data Final */}
            <div className="md:col-span-3">
              <DatePicker
                label="Data Final"
                value={dataFim}
                onChange={(val) => setVendasFilters({ dataFim: val })}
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

        {/* Tabela de Vendas */}
        <Table>
          <TableHeader>
            <TableHead>Nº Venda</TableHead>
            <TableHead>Data / Hora</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Bruto</TableHead>
            <TableHead>Desconto</TableHead>
            <TableHead>Valor Líquido</TableHead>
            <TableHead>Status</TableHead>
            <TableHead align="right">Ações</TableHead>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableLoading colSpan={8} message="Carregando vendas..." />
            ) : filteredVendas.length === 0 ? (
              <TableEmpty
                colSpan={8}
                message={
                  hasActiveFilters
                    ? 'Nenhuma venda encontrada para os filtros e busca informados.'
                    : 'Nenhuma venda realizada ainda. Clique em "Iniciar Venda".'
                }
              />
            ) : (
              paginatedVendas.map((venda) => {
                const clienteNome = getClienteNome(venda);
                const isConsumidorFinal = clienteNome === 'Consumidor Final';

                return (
                  <TableRow key={venda.id}>
                    <TableCell className="font-bold text-[#002B5B] dark:text-white mono">
                      #{venda.numero_venda || venda.id}
                    </TableCell>
                    <TableCell className="text-[#5E6878] dark:text-[#9BBEC8] text-xs">
                      {new Date(venda.data_venda).toLocaleString('pt-BR')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                            isConsumidorFinal
                              ? 'bg-[#EDF1F6] dark:bg-white/10 text-[#5E6878] dark:text-[#9BBEC8]'
                              : 'bg-[#E9EDF2] dark:bg-white/15 text-[#002B5B] dark:text-white'
                          }`}
                        >
                          {isConsumidorFinal ? (
                            <User className="w-3.5 h-3.5" />
                          ) : (
                            clienteNome.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-[#002B5B] dark:text-white leading-tight">
                            {clienteNome}
                          </span>
                          <span className="text-[11px] text-[#8B95A3] dark:text-[#9BBEC8]/60">
                            {isConsumidorFinal ? 'Sem cadastro' : `ID #${venda.cliente_id || '-'}`}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="num-tabular text-[#5E6878] dark:text-slate-300">
                      R$ {formatMoney(venda.valor_sem_desconto)}
                    </TableCell>
                    <TableCell className="num-tabular text-[#427D9D] dark:text-sky-300 font-medium">
                      {toNumber(venda.percentual_desconto)}%
                    </TableCell>
                    <TableCell className="num-tabular font-extrabold text-[#002B5B] dark:text-white">
                      R$ {formatMoney(venda.valor_liquido)}
                    </TableCell>
                    <TableCell>
                      {statusBadges[venda.status] || <Badge>{venda.status}</Badge>}
                    </TableCell>
                    <TableCell align="right">
                      <TableActions>
                        <TableActionButton
                          variant="info"
                          title="Ver Detalhes da Venda"
                          icon={<Eye className="w-4 h-4" />}
                          onClick={() => handleOpenDetalhes(venda)}
                        />
                        {venda.status === 'prospecto' && (
                          <TableActionButton
                            variant="edit"
                            icon={<Pencil className="w-4 h-4" />}
                            onClick={() => handleOpenEditarVenda(venda)}
                            {...propsAcao(P.VENDAS_EDITAR, 'Editar Orçamento / Venda em Aberto')}
                          />
                        )}
                        {venda.status !== 'cancelada' && (
                          <TableActionButton
                            variant="warning"
                            icon={<Ban className="w-4 h-4" />}
                            onClick={() => handleOpenCancelar(venda)}
                            {...propsAcao(P.VENDAS_CANCELAR, 'Cancelar Venda')}
                          />
                        )}
                      </TableActions>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        {/* Rodapé com Paginação */}
        {filteredVendas.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredVendas.length}
            itemsPerPage={itemsPerPage}
            onPageChange={(p) => setCurrentPage(p)}
            onItemsPerPageChange={(limit) => {
              setItemsPerPage(limit);
              setCurrentPage(1);
            }}
            itemsPerPageOptions={[10, 25, 50, 100]}
            itemName="vendas"
          />
        )}
      </TableContainer>

      {/* Modal Nova Venda / Editar Venda PDV */}
      <NovaVendaModal
        isOpen={isNovaVendaOpen}
        onClose={() => {
          setIsNovaVendaOpen(false);
          setVendaParaEditar(null);
        }}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['vendas'] });
          queryClient.invalidateQueries({ queryKey: ['produtos'] });
          queryClient.invalidateQueries({ queryKey: ['movimentacoes'] });
          queryClient.invalidateQueries({ queryKey: ['titulos'] });
        }}
        vendaParaEditar={vendaParaEditar}
      />

      {/* Modal Detalhes da Venda Completo */}
      <DetalhesVendaModal
        isOpen={isDetalhesOpen}
        onClose={() => setIsDetalhesOpen(false)}
        venda={selectedVendaDetalhes}
        onEditarVenda={handleOpenEditarVenda}
      />

      {/* Modal de Confirmação de Cancelamento de Venda */}
      <ConfirmModal
        isOpen={!!vendaToCancel}
        onClose={() => {
          if (!cancelarMutation.isPending) {
            setVendaToCancel(null);
            setCancelError(null);
          }
        }}
        onConfirm={handleConfirmCancelar}
        title="Cancelar Venda"
        description="Tem certeza que deseja cancelar esta venda? O status será alterado para cancelada e os itens retornarão ao estoque."
        itemName={vendaToCancel ? `Venda #${vendaToCancel.id} - ${vendaToCancel.cliente_nome || 'Cliente não identificado'}` : undefined}
        itemDetails={
          vendaToCancel ? (
            <div className="space-y-0.5 mt-0.5">
              <p>
                <span className="font-semibold text-[#002B5B] dark:text-white">Total Líquido:</span>{' '}
                R$ {formatMoney(vendaToCancel.valor_liquido)}
              </p>
              <p>
                <span className="font-semibold text-[#002B5B] dark:text-white">Status Atual:</span>{' '}
                <span className="capitalize">{vendaToCancel.status}</span>
              </p>
            </div>
          ) : undefined
        }
        confirmText="Confirmar Cancelamento"
        cancelText="Voltar"
        variant="warning"
        isLoading={cancelarMutation.isPending}
        error={cancelError}
      />
    </div>
  );
};

