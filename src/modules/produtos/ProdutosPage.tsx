import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { produtoService } from '../../services/produtoService';
import { recorte } from '../../services/paginacao';
import { useDebounce } from '../../hooks/useDebounce';
import { Produto, ProdutoPayload } from '../../types/produto';
import { formatMoney, toNumber } from '../../utils/formatters';
import { ProdutoFormModal } from './ProdutoFormModal';
import { HistoricoMovimentacoesModal } from './HistoricoMovimentacoesModal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Pagination } from '../../components/ui/Pagination';
import { FormErrorAlert } from '../../components/ui/FormErrorAlert';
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
  Package,
  Plus,
  Search,
  Pencil,
  Trash2,
  AlertTriangle,
  ArrowDownUp,
  RefreshCw,
  History,
} from 'lucide-react';
import { usePermissao, SEM_PERMISSAO } from '../../hooks/usePermissao';
import { P } from '../../types/permissao';

export const ProdutosPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { pode, propsAcao } = usePermissao();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduto, setSelectedProduto] = useState<Produto | null>(null);

  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Movimentação modal
  const [isMovModalOpen, setIsMovModalOpen] = useState(false);
  const [movProduto, setMovProduto] = useState<Produto | null>(null);
  const [movTipo, setMovTipo] = useState<'entrada' | 'saida'>('entrada');
  const [movQtd, setMovQtd] = useState<number | ''>(1);
  const [movMotivo, setMovMotivo] = useState('');

  // Histórico modal
  const [isHistoricoOpen, setIsHistoricoOpen] = useState(false);
  const [historicoProduto, setHistoricoProduto] = useState<Produto | null>(null);

  // A busca vai ao servidor: sem o atraso, cada tecla viraria uma requisição.
  const buscaServidor = useDebounce(searchTerm);

  // Queries — a página e o filtro são resolvidos no banco, não no navegador.
  const { data: pagina, isLoading, refetch } = useQuery({
    queryKey: ['produtos', { currentPage, itemsPerPage, busca: buscaServidor }],
    queryFn: () =>
      produtoService.listarPagina({
        ...recorte(currentPage, itemsPerPage),
        busca: buscaServidor.trim() || undefined,
      }),
    placeholderData: keepPreviousData,  // a tabela não pisca ao trocar de página
  });

  const produtos = pagina?.itens ?? [];
  const totalProdutos = pagina?.total ?? 0;

  // Mutations
  const createMutation = useMutation({
    mutationFn: (payload: ProdutoPayload) => produtoService.criar(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produtos'] });
      toast.success('Produto cadastrado com sucesso!');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ProdutoPayload }) =>
      produtoService.atualizar(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produtos'] });
      toast.success('Produto atualizado com sucesso!');
    },
  });

  const [produtoToDelete, setProdutoToDelete] = useState<Produto | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const deleteMutation = useMutation({
    // O motivo aparece dentro do modal de exclusão: sem isto o toast global repetiria a frase.
    meta: { suppressGlobalToast: true },
    mutationFn: (id: number) => produtoService.deletar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produtos'] });
      toast.success('Produto excluído com sucesso!');
      setProdutoToDelete(null);
      setDeleteError(null);
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(err, 'Não foi possível excluir o produto.');
      setDeleteError(parsed.message);
    },
  });

  const [movError, setMovError] = useState<string | null>(null);

  const movMutation = useMutation({
    mutationFn: produtoService.registrarMovimentacao,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produtos'] });
      queryClient.invalidateQueries({ queryKey: ['movimentacoes'] });
      toast.success('Movimentação de estoque registrada com sucesso!');
      setIsMovModalOpen(false);
      setMovMotivo('');
      setMovError(null);
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(err, 'Erro ao registrar movimentação de estoque.');
      setMovError(parsed.message);
    },
  });

  // Buscar volta para a primeira página: a página 5 do filtro antigo não existe.
  useEffect(() => {
    setCurrentPage(1);
  }, [buscaServidor, itemsPerPage]);

  const totalPages = Math.ceil(totalProdutos / itemsPerPage) || 1;

  const handleSaveProduto = async (payload: ProdutoPayload) => {
    if (selectedProduto) {
      await updateMutation.mutateAsync({ id: selectedProduto.id, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
  };

  const handleOpenEdit = (produto: Produto) => {
    setSelectedProduto(produto);
    setIsModalOpen(true);
  };

  const handleOpenCreate = () => {
    setSelectedProduto(null);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (produto: Produto) => {
    setDeleteError(null);
    setProdutoToDelete(produto);
  };

  const handleConfirmDelete = () => {
    if (produtoToDelete) {
      deleteMutation.mutate(produtoToDelete.id);
    }
  };

  const handleOpenMov = (produto: Produto) => {
    setMovProduto(produto);
    setMovQtd(1);
    setMovTipo('entrada');
    setMovError(null);
    setIsMovModalOpen(true);
  };

  const handleOpenHistorico = (produto: Produto) => {
    setHistoricoProduto(produto);
    setIsHistoricoOpen(true);
  };

  const handleSaveMovimentacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!movProduto) return;
    setMovError(null);
    try {
      await movMutation.mutateAsync({
        produto_id: movProduto.id,
        tipo_movimentacao: movTipo,
        quantidade: Number(movQtd) || 1,
        preco_unitario: movTipo === 'entrada' ? toNumber(movProduto.preco_custo) : toNumber(movProduto.preco_venda),
        motivo: movMotivo || (movTipo === 'entrada' ? 'Ajuste manual de estoque' : 'Saída manual'),
      });
    } catch (err: unknown) {
      const parsed = parseApiError(err, 'Erro ao registrar movimentação de estoque.');
      setMovError(parsed.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#002B5B] dark:text-white tracking-tight flex items-center gap-2">
            <Package className="w-7 h-7 text-[#002B5B] dark:text-white" />
            Catálogo de Produtos & Estoque
          </h1>
          <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] mt-1">
            Gerencie precificação, inventário e movimentações em tempo real.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="md" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4" />
          </Button>
          <span title={pode(P.PRODUTOS_CRIAR) ? undefined : SEM_PERMISSAO}>
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={handleOpenCreate}
              disabled={!pode(P.PRODUTOS_CRIAR)}
            >
              Novo Produto
            </Button>
          </span>
        </div>
      </div>

      {/* Container Unificado de Catálogo & Estoque */}
      <TableContainer>
        {/* Barra de Busca */}
        <div className="p-4 sm:p-5 border-b border-[#002B5B]/8 dark:border-white/10">
          <Input
            placeholder="Buscar produto por Nome, SKU ou Código de Barras..."
            leftIcon={<Search className="w-4 h-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Tabela de Produtos */}
        <Table>
          <TableHeader>
            <TableHead className="w-16">ID</TableHead>
            <TableHead>SKU / Produto</TableHead>
            <TableHead>Preço Custo</TableHead>
            <TableHead>Preço Venda</TableHead>
            <TableHead>Estoque Atual</TableHead>
            <TableHead>Status Estoque</TableHead>
            <TableHead align="right">Ações</TableHead>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableLoading colSpan={7} message="Carregando produtos..." />
            ) : produtos.length === 0 ? (
              <TableEmpty
                colSpan={7}
                message={searchTerm ? 'Nenhum produto localizado para esta busca.' : 'Nenhum produto cadastrado ainda.'}
              />
            ) : (
              produtos.map((produto) => {
                const saldo = toNumber(produto.saldo_atual ?? produto.estoque_atual ?? 0);
                const minEstoque = toNumber(produto.estoque_minimo ?? 0);
                const isCritico = saldo <= minEstoque;

                return (
                  <TableRow key={produto.id}>
                    <TableCell className="font-mono font-bold text-[#002B5B]/70 dark:text-[#9BBEC8] text-xs">
                      #{produto.id}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold text-[#002B5B] dark:text-white">{produto.nome}</span>
                        <span className="text-xs text-[#5E6878] dark:text-[#9BBEC8] mono">{produto.sku}</span>
                      </div>
                    </TableCell>
                    <TableCell className="num-tabular font-medium text-[#5E6878] dark:text-slate-300">
                      R$ {formatMoney(produto.preco_custo)}
                    </TableCell>
                    <TableCell className="num-tabular font-bold text-[#002B5B] dark:text-white">
                      R$ {formatMoney(produto.preco_venda)}
                    </TableCell>
                    <TableCell className="num-tabular font-semibold text-[#2E3644] dark:text-slate-100">
                      {saldo} {produto.unidade_medida}
                    </TableCell>
                    <TableCell>
                      {isCritico ? (
                        <Badge variant="danger" className="gap-1">
                          <AlertTriangle className="w-3 h-3" /> Mínimo: {minEstoque}
                        </Badge>
                      ) : (
                        <Badge variant="success">Normal ({saldo})</Badge>
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <TableActions>
                        <TableActionButton
                          variant="info"
                          title="Histórico de Movimentações"
                          icon={<History className="w-4 h-4" />}
                          onClick={() => handleOpenHistorico(produto)}
                        />
                        <TableActionButton
                          variant="custom"
                          icon={<ArrowDownUp className="w-4 h-4" />}
                          onClick={() => handleOpenMov(produto)}
                          {...propsAcao(P.ESTOQUE_MOVIMENTAR, 'Movimentar Estoque')}
                        />
                        <TableActionButton
                          variant="edit"
                          icon={<Pencil className="w-4 h-4" />}
                          onClick={() => handleOpenEdit(produto)}
                          {...propsAcao(P.PRODUTOS_EDITAR, 'Editar Produto')}
                        />
                        <TableActionButton
                          variant="delete"
                          icon={<Trash2 className="w-4 h-4" />}
                          onClick={() => handleOpenDelete(produto)}
                          {...propsAcao(P.PRODUTOS_EXCLUIR, 'Excluir Produto')}
                        />
                      </TableActions>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        {/* Rodapé com Paginação */}
        {totalProdutos > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalProdutos}
            itemsPerPage={itemsPerPage}
            onPageChange={(p) => setCurrentPage(p)}
            onItemsPerPageChange={(limit) => {
              setItemsPerPage(limit);
              setCurrentPage(1);
            }}
            itemsPerPageOptions={[10, 25, 50, 100]}
            itemName="produtos"
          />
        )}
      </TableContainer>

      {/* Modal Form Criar/Editar */}
      <ProdutoFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveProduto}
        produtoInicial={selectedProduto}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      {/* Modal Movimentação de Estoque */}
      <Modal
        isOpen={isMovModalOpen}
        onClose={() => setIsMovModalOpen(false)}
        title={`Movimentar Estoque: ${movProduto?.nome}`}
        description="Registre entradas (compra) ou saídas manuais diretamente no inventário."
      >
        <form onSubmit={handleSaveMovimentacao} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMovTipo('entrada')}
              className={`p-3 rounded-xl border text-center font-bold text-sm transition-all ${
                movTipo === 'entrada'
                  ? 'bg-[#E4F4EC] dark:bg-emerald-500/20 border-[#2F9E6D] text-[#2F9E6D] dark:text-emerald-300'
                  : 'border-[#002B5B]/14 dark:border-white/20 text-[#5E6878] dark:text-[#9BBEC8]'
              }`}
            >
              + Entrada (Compra)
            </button>
            <button
              type="button"
              onClick={() => setMovTipo('saida')}
              className={`p-3 rounded-xl border text-center font-bold text-sm transition-all ${
                movTipo === 'saida'
                  ? 'bg-[#FBE6E6] dark:bg-rose-500/20 border-[#C63B3B] text-[#C63B3B] dark:text-rose-400'
                  : 'border-[#002B5B]/14 dark:border-white/20 text-[#5E6878] dark:text-[#9BBEC8]'
              }`}
            >
              - Saída (Ajuste)
            </button>
          </div>

          <Input
            label="Quantidade *"
            type="number"
            min="1"
            placeholder="1"
            value={movQtd}
            onChange={(e) => setMovQtd(e.target.value === '' ? '' : Number(e.target.value))}
            required
          />

          <Input
            label="Motivo / Observação"
            placeholder="Ex: Compra de lote reposição ou avaria"
            value={movMotivo}
            onChange={(e) => setMovMotivo(e.target.value)}
          />

          <FormErrorAlert error={movError} onDismiss={() => setMovError(null)} />

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="ghost" onClick={() => setIsMovModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" isLoading={movMutation.isPending}>
              Registrar Movimentação
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação de Exclusão de Produto */}
      <ConfirmModal
        isOpen={!!produtoToDelete}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setProdutoToDelete(null);
            setDeleteError(null);
          }
        }}
        onConfirm={handleConfirmDelete}
        title="Excluir Produto"
        description="Tem certeza que deseja excluir este produto do catálogo? O item será removido permanentemente do sistema."
        itemName={produtoToDelete?.nome}
        itemDetails={
          produtoToDelete ? (
            <div className="space-y-0.5 mt-0.5">
              <p>
                <span className="font-semibold text-[#002B5B] dark:text-white">SKU:</span>{' '}
                {produtoToDelete.sku}
              </p>
              <p>
                <span className="font-semibold text-[#002B5B] dark:text-white">Preço de Venda:</span>{' '}
                R$ {formatMoney(produtoToDelete.preco_venda)}
              </p>
              <p>
                <span className="font-semibold text-[#002B5B] dark:text-white">Estoque Atual:</span>{' '}
                {produtoToDelete.saldo_atual ?? produtoToDelete.estoque_atual ?? 0} {produtoToDelete.unidade_medida}
              </p>
            </div>
          ) : undefined
        }
        confirmText="Excluir Produto"
        cancelText="Cancelar"
        variant="danger"
        isLoading={deleteMutation.isPending}
        error={deleteError}
      />

      {/* Modal de Histórico de Movimentações */}
      <HistoricoMovimentacoesModal
        isOpen={isHistoricoOpen}
        onClose={() => setIsHistoricoOpen(false)}
        produto={historicoProduto}
        onNovaMovimentacao={(prod) => handleOpenMov(prod)}
      />
    </div>
  );
};
