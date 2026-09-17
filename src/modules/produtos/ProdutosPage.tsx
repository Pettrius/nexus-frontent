import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { produtoService } from '../../services/produtoService';
import { Produto, ProdutoPayload } from '../../types/produto';
import { formatMoney, toNumber } from '../../utils/formatters';
import { ProdutoFormModal } from './ProdutoFormModal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  AlertTriangle,
  ArrowDownUp,
  RefreshCw,
} from 'lucide-react';

export const ProdutosPage: React.FC = () => {
  const queryClient = useQueryClient();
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

  // Queries
  const { data: produtos = [], isLoading, refetch } = useQuery({
    queryKey: ['produtos'],
    queryFn: () => produtoService.listar({ limit: 200 }),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (payload: ProdutoPayload) => produtoService.criar(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['produtos'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ProdutoPayload }) =>
      produtoService.atualizar(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['produtos'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => produtoService.deletar(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['produtos'] }),
  });

  const movMutation = useMutation({
    mutationFn: produtoService.registrarMovimentacao,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produtos'] });
      setIsMovModalOpen(false);
      setMovMotivo('');
    },
  });

  const filteredProdutos = produtos.filter(
    (p) =>
      p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.codigo_barras && p.codigo_barras.includes(searchTerm))
  );

  // Reseta página ao buscar ou mudar tamanho da página
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const totalPages = Math.ceil(filteredProdutos.length / itemsPerPage) || 1;
  const paginatedProdutos = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProdutos.slice(start, start + itemsPerPage);
  }, [filteredProdutos, currentPage, itemsPerPage]);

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

  const handleDelete = async (id: number) => {
    if (confirm('Tem certeza que deseja excluir este produto do catálogo?')) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const handleOpenMov = (produto: Produto) => {
    setMovProduto(produto);
    setMovQtd(1);
    setMovTipo('entrada');
    setIsMovModalOpen(true);
  };

  const handleSaveMovimentacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!movProduto) return;
    await movMutation.mutateAsync({
      produto_id: movProduto.id,
      tipo_movimentacao: movTipo,
      quantidade: Number(movQtd) || 1,
      preco_unitario: movTipo === 'entrada' ? toNumber(movProduto.preco_custo) : toNumber(movProduto.preco_venda),
      motivo: movMotivo || (movTipo === 'entrada' ? 'Ajuste manual de estoque' : 'Saída manual'),
    });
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
          <Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />} onClick={handleOpenCreate}>
            Novo Produto
          </Button>
        </div>
      </div>

      {/* Container Unificado de Catálogo & Estoque */}
      <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 overflow-hidden shadow-xs transition-colors">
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
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] dark:bg-white/5 text-[#002B5B] dark:text-white border-b border-[#002B5B]/10 dark:border-white/10 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4 w-16">ID</th>
                <th className="py-3.5 px-4">SKU / Produto</th>
                <th className="py-3.5 px-4">Preço Custo</th>
                <th className="py-3.5 px-4">Preço Venda</th>
                <th className="py-3.5 px-4">Estoque Atual</th>
                <th className="py-3.5 px-4">Status Estoque</th>
                <th className="py-3.5 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#002B5B]/6 dark:divide-white/5 bg-white dark:bg-[#00244D]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5E6878] dark:text-slate-400">
                    Carregando produtos...
                  </td>
                </tr>
              ) : filteredProdutos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5E6878] dark:text-slate-400">
                    {searchTerm ? 'Nenhum produto localizado para esta busca.' : 'Nenhum produto cadastrado ainda.'}
                  </td>
                </tr>
              ) : (
                paginatedProdutos.map((produto) => {
                  const saldo = toNumber(produto.saldo_atual ?? produto.estoque_atual ?? 0);
                  const minEstoque = toNumber(produto.estoque_minimo ?? 0);
                  const isCritico = saldo <= minEstoque;

                  return (
                    <tr key={produto.id} className="hover:bg-[#F8FAFC] dark:hover:bg-white/5 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#002B5B]/70 dark:text-[#9BBEC8] text-xs">
                        #{produto.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-[#002B5B] dark:text-white">{produto.nome}</span>
                          <span className="text-xs text-[#5E6878] dark:text-[#9BBEC8] mono">{produto.sku}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 num-tabular font-medium text-[#5E6878] dark:text-slate-300">
                        R$ {formatMoney(produto.preco_custo)}
                      </td>
                      <td className="py-3.5 px-4 num-tabular font-bold text-[#002B5B] dark:text-white">
                        R$ {formatMoney(produto.preco_venda)}
                      </td>
                      <td className="py-3.5 px-4 num-tabular font-semibold text-[#2E3644] dark:text-slate-100">
                        {saldo} {produto.unidade_medida}
                      </td>
                      <td className="py-3.5 px-4">
                        {isCritico ? (
                          <Badge variant="danger" className="gap-1">
                            <AlertTriangle className="w-3 h-3" /> Mínimo: {minEstoque}
                          </Badge>
                        ) : (
                          <Badge variant="success">Normal ({saldo})</Badge>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenMov(produto)}
                            title="Movimentar Estoque"
                            className="p-1.5 text-[#427D9D] dark:text-sky-300 hover:bg-[#ECF3F6] dark:hover:bg-white/10 rounded-lg transition-colors"
                          >
                            <ArrowDownUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(produto)}
                            title="Editar Produto"
                            className="p-1.5 text-[#002B5B] dark:text-white hover:bg-[#002B5B]/5 dark:hover:bg-white/10 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(produto.id)}
                            title="Excluir Produto"
                            className="p-1.5 text-[#C63B3B] dark:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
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

        {/* Rodapé com Paginação */}
        {filteredProdutos.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredProdutos.length}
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
      </div>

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
    </div>
  );
};
