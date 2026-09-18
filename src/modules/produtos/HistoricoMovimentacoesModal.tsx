import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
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
} from '../../components/ui/Table';
import { Produto } from '../../types/produto';
import { produtoService } from '../../services/produtoService';
import { formatDateTime, formatMoney, toNumber } from '../../utils/formatters';
import {
  History,
  ArrowDownRight,
  ArrowUpRight,
  Package,
  Hash,
  Layers,
  ArrowDownUp,
} from 'lucide-react';

interface HistoricoMovimentacoesModalProps {
  isOpen: boolean;
  onClose: () => void;
  produto: Produto | null;
  onNovaMovimentacao?: (produto: Produto) => void;
}

export const HistoricoMovimentacoesModal: React.FC<HistoricoMovimentacoesModalProps> = ({
  isOpen,
  onClose,
  produto,
  onNovaMovimentacao,
}) => {
  const { data: movimentacoes = [], isLoading } = useQuery({
    queryKey: ['movimentacoes', produto?.id],
    queryFn: () => produtoService.listarMovimentacoes(produto!.id, { limit: 100 }),
    enabled: Boolean(isOpen && produto?.id),
  });

  const { data: produtoAoVivo } = useQuery({
    queryKey: ['produto', produto?.id],
    queryFn: () => produtoService.obterPorId(produto!.id),
    enabled: Boolean(isOpen && produto?.id),
  });

  if (!produto) return null;

  const prod = produtoAoVivo || produto;
  const saldo = toNumber(prod.saldo_atual ?? prod.estoque_atual, 0);
  const minEstoque = toNumber(prod.estoque_minimo, 0);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Extrato de Movimentações de Estoque"
      description="Histórico de entradas manuais, compras, vendas e ajustes de inventário."
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {/* Card Resumo do Produto */}
        <div className="p-3.5 bg-[#EDF1F6]/70 dark:bg-white/5 rounded-xl border border-[#002B5B]/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-[#002B5B] dark:text-white text-sm truncate">
                {prod.nome}
              </span>
              <span className="font-mono text-xs text-[#5E6878] dark:text-[#9BBEC8] px-2 py-0.5 bg-white dark:bg-[#001C3E] rounded-md border border-[#002B5B]/10 dark:border-white/10">
                SKU: {prod.sku}
              </span>
            </div>
            <div className="text-xs text-[#5E6878] dark:text-[#9BBEC8] flex items-center gap-3">
              <span>Unidade: <strong className="text-[#002B5B] dark:text-white">{prod.unidade_medida}</strong></span>
              <span>Estoque Mínimo: <strong className="text-[#002B5B] dark:text-white">{minEstoque} {prod.unidade_medida}</strong></span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <span className="text-[11px] uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8] font-semibold block">
                Saldo Atual
              </span>
              <span className="text-base font-extrabold text-[#002B5B] dark:text-white font-mono">
                {saldo} {prod.unidade_medida}
              </span>
            </div>
            {onNovaMovimentacao && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<ArrowDownUp className="w-3.5 h-3.5" />}
                onClick={() => {
                  onClose();
                  onNovaMovimentacao(prod);
                }}
              >
                Movimentar
              </Button>
            )}
          </div>
        </div>

        {/* Tabela de Movimentações */}
        <TableContainer>
          <Table>
            <TableHeader>
              <TableHead>Data & Hora</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead align="right">Qtd Movimentada</TableHead>
              <TableHead align="right">Valor Unitário</TableHead>
              <TableHead>Motivo / Referência</TableHead>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableLoading colSpan={5} message="Carregando histórico de movimentações..." />
              ) : movimentacoes.length === 0 ? (
                <TableEmpty
                  colSpan={5}
                  message="Nenhuma movimentação de estoque registrada para este produto ainda."
                />
              ) : (
                movimentacoes.map((mov) => {
                  const isEntrada = mov.tipo_movimentacao === 'entrada';
                  const qtd = toNumber(mov.quantidade, 0);

                  return (
                    <TableRow key={mov.id}>
                      {/* Data / Hora */}
                      <TableCell className="text-xs text-[#5E6878] dark:text-[#9BBEC8] whitespace-nowrap">
                        {formatDateTime(mov.data_movimentacao)}
                      </TableCell>

                      {/* Tipo */}
                      <TableCell>
                        {isEntrada ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-[#E4F4EC] dark:bg-emerald-500/20 text-[#2F9E6D] dark:text-emerald-300 border border-[#2F9E6D]/20">
                            <ArrowDownRight className="w-3.5 h-3.5" />
                            Entrada
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-[#FBE6E6] dark:bg-rose-500/20 text-[#C63B3B] dark:text-rose-400 border border-[#C63B3B]/20">
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            Saída
                          </span>
                        )}
                      </TableCell>

                      {/* Quantidade */}
                      <TableCell align="right" className="font-mono font-bold text-xs whitespace-nowrap">
                        <span className={isEntrada ? 'text-[#2F9E6D] dark:text-emerald-400' : 'text-[#C63B3B] dark:text-rose-400'}>
                          {isEntrada ? `+${qtd}` : `-${qtd}`} {prod.unidade_medida}
                        </span>
                      </TableCell>

                      {/* Valor Unitário */}
                      <TableCell align="right" className="font-mono text-xs text-[#5E6878] dark:text-[#9BBEC8] whitespace-nowrap">
                        {mov.preco_unitario !== null && mov.preco_unitario !== undefined
                          ? `R$ ${formatMoney(mov.preco_unitario)}`
                          : '-'}
                      </TableCell>

                      {/* Motivo / Origem */}
                      <TableCell>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs text-[#002B5B] dark:text-white font-medium">
                            {mov.motivo || (isEntrada ? 'Entrada manual' : 'Saída manual')}
                          </span>
                          {mov.referencia_tipo && (
                            <Badge variant="neutral" className="text-[10px] uppercase font-mono px-1.5 py-0">
                              {mov.referencia_tipo}
                              {mov.referencia_id ? ` #${mov.referencia_id}` : ''}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Rodapé */}
        <div className="flex justify-end pt-2 border-t border-[#002B5B]/8 dark:border-white/10">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Fechar Extrato
          </Button>
        </div>
      </div>
    </Modal>
  );
};
