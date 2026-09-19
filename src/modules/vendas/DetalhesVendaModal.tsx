import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Venda } from '../../types/venda';
import { vendaService } from '../../services/vendaService';
import { produtoService } from '../../services/produtoService';
import { pessoaService } from '../../services/pessoaService';
import { financeiroService } from '../../services/financeiroService';
import { formatMoney, toNumber } from '../../utils/formatters';
import { toast } from '../../store/useToastStore';
import {
  User,
  Package,
  CreditCard,
  Printer,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  FileText,
  Percent,
  Receipt,
  Phone,
  Mail,
  ShieldCheck,
  Pencil,
} from 'lucide-react';

interface DetalhesVendaModalProps {
  isOpen: boolean;
  onClose: () => void;
  venda: Venda | null;
  onEditarVenda?: (venda: Venda) => void;
}

export const DetalhesVendaModal: React.FC<DetalhesVendaModalProps> = ({
  isOpen,
  onClose,
  venda,
  onEditarVenda,
}) => {
  const queryClient = useQueryClient();
  const [isConfirmingCancel, setIsConfirmingCancel] = React.useState(false);

  React.useEffect(() => {
    if (!isOpen) setIsConfirmingCancel(false);
  }, [isOpen]);

  // Queries para carregar itens, pagamentos e dados auxiliares
  const { data: itens = [], isLoading: isLoadingItens } = useQuery({
    queryKey: ['vendaItens', venda?.id],
    queryFn: () => (venda ? vendaService.obterItens(venda.id) : Promise.resolve([])),
    enabled: isOpen && !!venda,
  });

  const { data: pagamentos = [], isLoading: isLoadingPagamentos } = useQuery({
    queryKey: ['vendaPagamentos', venda?.id],
    queryFn: () => (venda ? vendaService.obterPagamentos(venda.id) : Promise.resolve([])),
    enabled: isOpen && !!venda,
  });

  const { data: produtos = [] } = useQuery({
    queryKey: ['produtos'],
    queryFn: () => produtoService.listar(),
    enabled: isOpen,
  });

  const { data: pessoas = [] } = useQuery({
    queryKey: ['pessoas'],
    queryFn: () => pessoaService.listar(),
    enabled: isOpen,
  });

  const { data: formasPagamento = [] } = useQuery({
    queryKey: ['formasPagamento'],
    queryFn: () => financeiroService.listarFormasPagamento(),
    enabled: isOpen,
  });

  // Mutação para atualização de status
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'prospecto' | 'concluida' | 'cancelada' }) =>
      vendaService.atualizarStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendas'] });
      queryClient.invalidateQueries({ queryKey: ['produtos'] });
      queryClient.invalidateQueries({ queryKey: ['movimentacoes'] });
      queryClient.invalidateQueries({ queryKey: ['titulos'] });
      toast.success('Status da venda atualizado com sucesso!');
      onClose();
    },
  });

  if (!venda) return null;

  // Dados auxiliares vinculados
  const cliente = pessoas.find((p) => p.id === venda.cliente_id);
  const vendedor = pessoas.find((p) => p.id === venda.vendedor_id);

  // Cálculos consolidados
  const totalQuantidadeItens = itens.reduce((acc, item) => acc + toNumber(item.quantidade), 0);
  const valorBruto = toNumber(venda.valor_sem_desconto);
  const percDesconto = toNumber(venda.percentual_desconto);
  const valorDesconto = (valorBruto * percDesconto) / 100;
  const valorComDesconto = toNumber(venda.valor_com_desconto || (valorBruto - valorDesconto));
  const taxaPagamento = toNumber(venda.valor_taxa_pagamento);
  const valorLiquido = toNumber(venda.valor_liquido || valorComDesconto);
  const totalPago = pagamentos.reduce((acc, p) => acc + toNumber(p.valor), 0);

  const statusConfig = {
    concluida: {
      badge: <Badge variant="success">Venda Concluída</Badge>,
      bg: 'bg-[#E4F4EC]',
      border: 'border-[#2F9E6D]/30',
      text: 'text-[#2F9E6D]',
    },
    prospecto: {
      badge: <Badge variant="warning">Em Aberto / Orçamento</Badge>,
      bg: 'bg-[#FFF6E5]',
      border: 'border-[#D97706]/30',
      text: 'text-[#D97706]',
    },
    cancelada: {
      badge: <Badge variant="danger">Cancelada / Estornada</Badge>,
      bg: 'bg-[#FBE6E6]',
      border: 'border-[#C63B3B]/30',
      text: 'text-[#C63B3B]',
    },
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Detalhes da Venda #${venda.numero_venda || venda.id}`}
      description="Extrato completo de itens, pagamentos, cliente e resumo financeiro."
      maxWidth="4xl"
    >
      <div className="space-y-6 text-sm" id="printable-venda-recibo">
        {/* Banner Superior de Status e Protocolo */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#F4F7FA] dark:bg-[#001C3E] border border-[#002B5B]/10 dark:border-white/15 transition-colors">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white dark:bg-[#00244D] rounded-xl shadow-sm border border-[#002B5B]/10 dark:border-white/15 text-[#002B5B] dark:text-white">
              <Receipt className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-[#002B5B] dark:text-white text-lg mono">
                  Protocolo #{venda.numero_venda || venda.id}
                </span>
                {statusConfig[venda.status]?.badge || <Badge>{venda.status}</Badge>}
              </div>
              <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8] flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(venda.data_venda).toLocaleDateString('pt-BR', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
                <Clock className="w-3.5 h-3.5 ml-2" />
                {new Date(venda.data_venda).toLocaleTimeString('pt-BR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" leftIcon={<Printer className="w-4 h-4" />} onClick={handlePrint}>
              Imprimir Recibo
            </Button>
          </div>
        </div>

        {/* Card Identificação do Cliente e Vendedor */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Dados do Cliente */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15 shadow-sm space-y-2 transition-colors">
            <div className="flex items-center justify-between pb-2 border-b border-[#002B5B]/8 dark:border-white/10">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#427D9D] dark:text-sky-300" /> Cliente / Destinatário
              </span>
              <span className="text-[11px] font-mono text-[#5E6878] dark:text-[#9BBEC8] bg-[#EDF1F6] dark:bg-white/10 px-1.5 py-0.5 rounded">
                {cliente ? `ID #${cliente.id}` : 'Consumidor Final'}
              </span>
            </div>

            <div>
              <p className="font-bold text-[#002B5B] dark:text-white text-base">
                {cliente?.nome || venda.cliente_nome || 'Consumidor Final (Venda sem cadastro)'}
              </p>
              {cliente && (
                <div className="mt-1 space-y-0.5 text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                  {cliente.cpf_cnpj && (
                    <p className="mono font-medium">CPF/CNPJ: {cliente.cpf_cnpj}</p>
                  )}
                  {cliente.telefone && (
                    <p className="flex items-center gap-1">
                      <Phone className="w-3 h-3 text-[#427D9D] dark:text-sky-300" /> {cliente.telefone}
                    </p>
                  )}
                  {cliente.email && (
                    <p className="flex items-center gap-1">
                      <Mail className="w-3 h-3 text-[#427D9D] dark:text-sky-300" /> {cliente.email}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Dados da Operação & Observações */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15 shadow-sm space-y-2 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-[#002B5B]/8 dark:border-white/10">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2F9E6D] dark:text-emerald-400" /> Operador & Observações
                </span>
              </div>
              <div className="mt-2 text-xs space-y-1">
                <p className="text-[#5E6878] dark:text-slate-300">
                  Vendedor/Operador:{' '}
                  <strong className="text-[#002B5B] dark:text-white">
                    {vendedor?.nome || venda.vendedor_nome || 'Sistema / Caixa Central'}
                  </strong>
                </p>
                {venda.observacoes ? (
                  <div className="mt-2 p-2 bg-[#EDF1F6]/60 dark:bg-white/5 rounded-lg border border-[#002B5B]/8 dark:border-white/10 text-[#2E3644] dark:text-slate-200">
                    <span className="text-[11px] font-semibold text-[#5E6878] dark:text-[#9BBEC8] block mb-0.5">Observações:</span>
                    {venda.observacoes}
                  </div>
                ) : (
                  <p className="text-[#5E6878]/70 dark:text-[#9BBEC8]/60 italic mt-2">Nenhuma observação informada para esta venda.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabela de Itens da Venda */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#002B5B] dark:text-white flex items-center gap-1.5">
              <Package className="w-4 h-4 text-[#427D9D] dark:text-sky-300" /> Itens e Produtos Vendidos
            </h4>
            <span className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">
              {itens.length} {itens.length === 1 ? 'item' : 'itens'} ({totalQuantidadeItens} volumes)
            </span>
          </div>

          <div className="border border-[#002B5B]/10 dark:border-white/15 rounded-xl overflow-hidden shadow-sm bg-white dark:bg-[#00244D]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#EDF1F6] dark:bg-white/10 text-[#002B5B] dark:text-white font-bold uppercase tracking-wider border-b border-[#002B5B]/10 dark:border-white/10">
                  <th className="py-2.5 px-3">Produto / SKU</th>
                  <th className="py-2.5 px-3 text-center">Quantidade</th>
                  <th className="py-2.5 px-3 text-right">Preço Unitário</th>
                  <th className="py-2.5 px-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#002B5B]/8 dark:divide-white/10">
                {isLoadingItens ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[#5E6878] dark:text-slate-400">
                      Carregando itens da venda...
                    </td>
                  </tr>
                ) : itens.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[#5E6878] dark:text-slate-400">
                      Nenhum item registrado nesta venda.
                    </td>
                  </tr>
                ) : (
                  itens.map((item) => {
                    const prod = produtos.find((p) => p.id === item.produto_id);
                    const precoUnit = toNumber(item.preco_unitario);
                    const qtd = toNumber(item.quantidade);
                    const totalItem = toNumber(item.subtotal ?? qtd * precoUnit);

                    return (
                      <tr key={item.id} className="hover:bg-[#F4F7FA] dark:hover:bg-white/5 transition-colors">
                        <td className="py-2.5 px-3">
                          <div className="flex flex-col">
                            <span className="font-bold text-[#002B5B] dark:text-white">
                              {prod?.nome || item.produto_nome || `Produto #${item.produto_id}`}
                            </span>
                            {prod?.sku && (
                              <span className="text-[10px] text-[#5E6878] dark:text-[#9BBEC8] mono">{prod.sku}</span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-center font-semibold num-tabular text-[#2E3644] dark:text-slate-200">
                          {qtd} {prod?.unidade_medida || 'un'}
                        </td>
                        <td className="py-2.5 px-3 text-right num-tabular text-[#5E6878] dark:text-slate-300">
                          R$ {formatMoney(precoUnit)}
                        </td>
                        <td className="py-2.5 px-3 text-right num-tabular font-bold text-[#002B5B] dark:text-white">
                          R$ {formatMoney(totalItem)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Formas de Pagamento e Extrato Financeiro */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Seção Formas de Pagamento */}
          <div className="md:col-span-6 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#002B5B] dark:text-white flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-[#2F9E6D] dark:text-emerald-400" /> Formas de Pagamento Vinculadas
            </h4>

            <div className="border border-[#002B5B]/10 dark:border-white/15 rounded-xl overflow-hidden bg-white dark:bg-[#00244D] shadow-sm">
              {isLoadingPagamentos ? (
                <div className="p-4 text-center text-xs text-[#5E6878] dark:text-slate-400">Carregando pagamentos...</div>
              ) : pagamentos.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#5E6878] dark:text-slate-400 italic">
                  Nenhum pagamento detalhado registrado.
                </div>
              ) : (
                <div className="divide-y divide-[#002B5B]/8 dark:divide-white/10">
                  {pagamentos.map((pag, idx) => {
                    const forma = formasPagamento.find((f) => f.id === pag.forma_pagamento_id);
                    const valPago = toNumber(pag.valor);
                    const taxa = toNumber(pag.valor_taxa);
                    const liquido = toNumber(pag.valor_liquido || valPago - taxa);

                    return (
                      <div key={idx} className="p-3 flex items-center justify-between text-xs hover:bg-[#F4F7FA] dark:hover:bg-white/5 transition-colors">
                        <div className="space-y-0.5">
                          <span className="font-bold text-[#002B5B] dark:text-white block">
                            {forma?.nome || pag.forma_pagamento_nome || `Forma #${pag.forma_pagamento_id}`}
                          </span>
                          {taxa > 0 && (
                            <span className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8]">
                              Taxa: R$ {formatMoney(taxa)} (Líq: R$ {formatMoney(liquido)})
                            </span>
                          )}
                        </div>
                        <span className="font-extrabold text-[#2F9E6D] dark:text-emerald-400 num-tabular text-sm">
                          R$ {formatMoney(valPago)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Resumo Financeiro Completo */}
          <div className="md:col-span-6 bg-gradient-to-br from-[#002B5B] to-[#1A4270] dark:from-[#001C3E] dark:to-[#00244D] text-white p-4 sm:p-5 rounded-2xl shadow-md border dark:border-white/15 space-y-3">
            <h4 className="text-xs uppercase tracking-widest font-bold text-[#9BBEC8] flex items-center justify-between">
              <span>Extrato Consolidado</span>
              <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/90">
                100% Auditado
              </span>
            </h4>

            <div className="space-y-2 py-2 border-y border-white/10 text-xs">
              <div className="flex justify-between text-white/80">
                <span>Subtotal Bruto:</span>
                <span className="font-semibold num-tabular">R$ {formatMoney(valorBruto)}</span>
              </div>

              {percDesconto > 0 && (
                <div className="flex justify-between text-[#9BBEC8]">
                  <span>Desconto ({percDesconto}%):</span>
                  <span className="font-semibold num-tabular">- R$ {formatMoney(valorDesconto)}</span>
                </div>
              )}

              {taxaPagamento > 0 && (
                <div className="flex justify-between text-white/70 text-[11px]">
                  <span>Taxas Financeiras / Operadora:</span>
                  <span className="num-tabular">- R$ {formatMoney(taxaPagamento)}</span>
                </div>
              )}

              <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-white/10">
                <span>Valor Líquido da Venda:</span>
                <span className="num-tabular">R$ {formatMoney(valorLiquido)}</span>
              </div>

              <div className="flex justify-between text-xs font-semibold text-[#2F9E6D] dark:text-emerald-400 pt-1">
                <span>Total Recebido em Caixa:</span>
                <span className="num-tabular">R$ {formatMoney(totalPago || valorLiquido)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé e Ações */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#002B5B]/10 dark:border-white/10 no-print">
          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            {venda.status === 'prospecto' && onEditarVenda && !isConfirmingCancel && (
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Pencil className="w-4 h-4" />}
                onClick={() => {
                  onClose();
                  onEditarVenda(venda);
                }}
              >
                Editar Orçamento
              </Button>
            )}

            {venda.status !== 'concluida' && !isConfirmingCancel && (
              <Button
                size="sm"
                variant="primary"
                leftIcon={<CheckCircle className="w-4 h-4" />}
                isLoading={updateStatusMutation.isPending}
                onClick={() => updateStatusMutation.mutate({ id: venda.id, status: 'concluida' })}
              >
                Confirmar & Concluir Venda
              </Button>
            )}

            {isConfirmingCancel ? (
              <div className="flex items-center gap-2 p-1.5 bg-[#FBE6E6] dark:bg-rose-950/30 border border-[#C63B3B]/30 rounded-xl animate-in fade-in duration-150">
                <span className="text-xs font-semibold text-[#9E2A2B] dark:text-rose-300 pl-1">
                  Confirma o cancelamento? Os itens voltarão ao estoque.
                </span>
                <Button
                  size="sm"
                  variant="danger"
                  isLoading={updateStatusMutation.isPending}
                  onClick={() => {
                    updateStatusMutation.mutate({ id: venda.id, status: 'cancelada' });
                    setIsConfirmingCancel(false);
                  }}
                >
                  Sim, Cancelar
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsConfirmingCancel(false)}
                >
                  Voltar
                </Button>
              </div>
            ) : (
              venda.status !== 'cancelada' && (
                <Button
                  size="sm"
                  variant="danger"
                  leftIcon={<XCircle className="w-4 h-4" />}
                  isLoading={updateStatusMutation.isPending}
                  onClick={() => setIsConfirmingCancel(true)}
                >
                  Cancelar Venda (Estornar)
                </Button>
              )
            )}
          </div>

          <Button variant="ghost" size="md" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    </Modal>
  );
};
