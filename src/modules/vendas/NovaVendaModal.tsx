import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { SearchableSelect, SearchableSelectOption } from '../../components/ui/SearchableSelect';
import { Button } from '../../components/ui/Button';
import { produtoService } from '../../services/produtoService';
import { useDebounce } from '../../hooks/useDebounce';
import { centavosDoDesconto, centavosDoItem, paraCentavos } from '../../utils/centavos';
import { pessoaService } from '../../services/pessoaService';
import { financeiroService } from '../../services/financeiroService';
import { vendaService } from '../../services/vendaService';
import { Venda, VendaPayload, ItemVendaPayload, PagamentoVendaPayload } from '../../types/venda';
import { Produto } from '../../types/produto';
import { formatMoney, toNumber } from '../../utils/formatters';
import { FormErrorAlert } from '../../components/ui/FormErrorAlert';
import { toast } from '../../store/useToastStore';
import { parseApiError } from '../../utils/apiError';
import { ShoppingCart, Plus, Trash2, DollarSign } from 'lucide-react';

interface NovaVendaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  vendaParaEditar?: Venda | null;
}

type ItemNoCarrinho = ItemVendaPayload & {
  produto_nome?: string;
  saldo_disponivel?: number;
};

export const NovaVendaModal: React.FC<NovaVendaModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  vendaParaEditar,
}) => {
  const queryClient = useQueryClient();
  const [clienteId, setClienteId] = useState<number | null>(null);
  const [descontoPerc, setDescontoPerc] = useState<number | ''>('');
  const [descontoTipo, setDescontoTipo] = useState<'percentual' | 'valor'>('percentual');
  const [descontoValor, setDescontoValor] = useState<number | ''>('');
  const [observacoes, setObservacoes] = useState('');
  // O carrinho guarda nome e saldo do produto: a lista do seletor muda a cada
  // busca no servidor, e sem isso as linhas já adicionadas perderiam o nome.
  const [itens, setItens] = useState<ItemNoCarrinho[]>([]);
  const [pagamentos, setPagamentos] = useState<PagamentoVendaPayload[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form selection state for new item
  const [selectedProdId, setSelectedProdId] = useState<number | ''>('');
  // Guarda o produto inteiro: ele pode sair da lista quando a busca muda.
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(null);
  const [itemQtd, setItemQtd] = useState<number | ''>(1);
  const [itemPreco, setItemPreco] = useState<number | ''>('');

  // Form selection state for new payment
  const [selectedFormaId, setSelectedFormaId] = useState<number | ''>('');
  const [pagamentoValor, setPagamentoValor] = useState<number | ''>('');
  // Enquanto o operador não digitar um valor próprio, o campo acompanha o que
  // falta receber (inclusive quando itens ou desconto mudam).
  const [pagamentoEditado, setPagamentoEditado] = useState(false);
  const [valorRecebidoDinheiro, setValorRecebidoDinheiro] = useState<number | ''>('');

  // Efeito para carregar dados ao editar ou limpar ao criar
  useEffect(() => {
    if (!isOpen) return;

    if (vendaParaEditar) {
      setClienteId(vendaParaEditar.cliente_id || null);
      setDescontoTipo(vendaParaEditar.desconto_tipo === 'valor' ? 'valor' : 'percentual');
      setDescontoPerc(toNumber(vendaParaEditar.percentual_desconto) || '');
      setDescontoValor(toNumber(vendaParaEditar.desconto_valor) || '');
      setObservacoes(vendaParaEditar.observacoes || '');
      setErrorMsg(null);
      setSelectedProdId('');
      setItemQtd(1);
      setItemPreco('');
      setSelectedFormaId('');
      setPagamentoValor('');
      setValorRecebidoDinheiro('');
      setPagamentoEditado(false);

      Promise.all([
        vendaService.obterItens(vendaParaEditar.id),
        vendaService.obterPagamentos(vendaParaEditar.id),
      ])
        .then(([itensRes, pagamentosRes]) => {
          setItens(
            itensRes.map((i) => ({
              produto_id: i.produto_id,
              quantidade: toNumber(i.quantidade),
              preco_unitario: toNumber(i.preco_unitario),
              produto_nome: i.produto_nome,
            }))
          );
          setPagamentos(
            pagamentosRes.map((p) => ({
              forma_pagamento_id: p.forma_pagamento_id,
              valor: toNumber(p.valor),
            }))
          );
        })
        .catch((err) => {
          console.error('Erro ao carregar dados da venda para edição', err);
          setErrorMsg('Não foi possível carregar os dados completos desta venda.');
        });
    } else {
      setClienteId(null);
      setDescontoTipo('percentual');
      setDescontoPerc('');
      setDescontoValor('');
      setObservacoes('');
      setItens([]);
      setPagamentos([]);
      setErrorMsg(null);
      setSelectedProdId('');
      setItemQtd(1);
      setItemPreco('');
      setSelectedFormaId('');
      setPagamentoValor('');
      setValorRecebidoDinheiro('');
      setPagamentoEditado(false);
    }
  }, [isOpen, vendaParaEditar]);

  // Catálogo e carteira são grandes demais para caber numa lista só: o que o
  // operador digita no seletor vira busca no servidor.
  const [buscaProduto, setBuscaProduto] = useState('');
  const [buscaCliente, setBuscaCliente] = useState('');
  const buscaProdutoServidor = useDebounce(buscaProduto);
  const buscaClienteServidor = useDebounce(buscaCliente);

  const { data: produtos = [], isFetching: buscandoProdutos } = useQuery({
    queryKey: ['produtos', 'seletor', buscaProdutoServidor],
    queryFn: () => produtoService.listar({ busca: buscaProdutoServidor.trim() || undefined, limit: 50 }),
    enabled: isOpen,
    placeholderData: keepPreviousData,
  });

  const { data: clientes = [], isFetching: buscandoClientes } = useQuery({
    queryKey: ['pessoas', 'clientes', buscaClienteServidor],
    queryFn: () =>
      pessoaService.listar({ tipo: 'cliente', busca: buscaClienteServidor.trim() || undefined, limit: 50 }),
    enabled: isOpen,
    placeholderData: keepPreviousData,
  });

  const { data: formasPagamento = [] } = useQuery({
    queryKey: ['formasPagamento'],
    queryFn: () => financeiroService.listarFormasPagamento(),
    enabled: isOpen,
  });

  // Opções estruturadas para o Combobox com layout rico e bloqueio de sem estoque
  const produtoOptions: SearchableSelectOption[] = useMemo(() => {
    return produtos.map((p) => {
      const saldo = toNumber(p.saldo_atual ?? p.estoque_atual ?? 0);
      const minEstoque = toNumber(p.estoque_minimo ?? 0);
      const isSemEstoque = saldo <= 0;
      const isCritico = !isSemEstoque && saldo <= minEstoque;

      return {
        value: p.id,
        label: p.nome,
        subLabel: p.sku,
        badge: isSemEstoque ? 'Sem Estoque (0)' : `Estoque: ${saldo} ${p.unidade_medida || 'un'}`,
        badgeVariant: isSemEstoque ? 'danger' : isCritico ? 'warning' : 'success',
        extra: `R$ ${formatMoney(p.preco_venda)}`,
        disabled: isSemEstoque,
      };
    });
  }, [produtos]);

  const clienteOptions: SearchableSelectOption[] = useMemo(() => {
    const opcoes = clientes.map((c) => ({
      value: c.id,
      label: c.nome,
      subLabel: c.cpf_cnpj || undefined,
      extra: c.email || undefined,
    }));

    // Em edição, o cliente da venda pode não estar na página atual da busca —
    // sem esta entrada o campo apareceria vazio como se não tivesse cliente.
    if (clienteId && !opcoes.some((o) => o.value === clienteId)) {
      opcoes.unshift({
        value: clienteId,
        label: vendaParaEditar?.cliente_nome || `Cliente #${clienteId}`,
        subLabel: undefined,
        extra: undefined,
      });
    }
    return opcoes;
  }, [clientes, clienteId, vendaParaEditar]);

  // Produto selecionado no formulário de adição
  const selectedProdutoObj = produtoSelecionado;

  const selectedProdutoSaldo = useMemo(() => {
    if (!selectedProdutoObj) return 0;
    return toNumber(selectedProdutoObj.saldo_atual ?? selectedProdutoObj.estoque_atual ?? 0);
  }, [selectedProdutoObj]);

  // (o reset ao abrir é feito no efeito acima, que também trata a edição —
  // um segundo efeito duplicado limpava o cliente e o desconto da venda editada)

  const selectedFormaObj = useMemo(() => {
    return formasPagamento.find((f) => f.id === selectedFormaId);
  }, [formasPagamento, selectedFormaId]);

  const isDinheiro = useMemo(() => {
    return (selectedFormaObj?.nome || '').toLowerCase().includes('dinheiro');
  }, [selectedFormaObj]);

  const trocoCalculado = useMemo(() => {
    if (!isDinheiro || valorRecebidoDinheiro === '' || Number(valorRecebidoDinheiro) <= 0) return 0;
    const pagVal = Number(pagamentoValor) || 0;
    const diff = Number(valorRecebidoDinheiro) - pagVal;
    return diff > 0 ? diff : 0;
  }, [isDinheiro, valorRecebidoDinheiro, pagamentoValor]);

  // When a product is selected in item input, update price default
  const handleSelectProduto = (prodIdNum: number | '') => {
    setErrorMsg(null);
    if (!prodIdNum) {
      setSelectedProdId('');
      setProdutoSelecionado(null);
      setItemPreco('');
      return;
    }
    const p = produtos.find((item) => item.id === prodIdNum);
    if (p) {
      const saldo = toNumber(p.saldo_atual ?? p.estoque_atual ?? 0);
      if (saldo <= 0) {
        setErrorMsg(`O produto "${p.nome}" está sem estoque disponível e não pode ser vendido.`);
        setSelectedProdId('');
        setProdutoSelecionado(null);
        setItemPreco('');
        return;
      }
      setSelectedProdId(prodIdNum);
      setProdutoSelecionado(p);
      const precoVenda = toNumber(p.preco_venda);
      setItemPreco(precoVenda > 0 ? precoVenda : '');
    }
  };

  // Add Item to sale com validação estrita de estoque
  const handleAddItem = () => {
    if (!selectedProdId) return;
    setErrorMsg(null);

    const prod = produtoSelecionado;
    if (!prod) return;

    const saldo = toNumber(prod.saldo_atual ?? prod.estoque_atual ?? 0);
    if (saldo <= 0) {
      setErrorMsg(`O produto "${prod.nome}" está sem estoque disponível.`);
      return;
    }

    const qtdNum = Number(itemQtd) || 0;
    if (qtdNum <= 0) {
      setErrorMsg('A quantidade deve ser maior que zero.');
      return;
    }

    if (Number(itemPreco) <= 0) {
      setErrorMsg('Informe um preço unitário maior que zero.');
      return;
    }

    const existingIndex = itens.findIndex((i) => i.produto_id === selectedProdId);
    const currentQtdInCart = existingIndex >= 0 ? itens[existingIndex].quantidade : 0;
    const totalDesiredQtd = currentQtdInCart + qtdNum;

    if (totalDesiredQtd > saldo) {
      setErrorMsg(
        `Quantidade indisponível em estoque para "${prod.nome}". Saldo atual: ${saldo} ${prod.unidade_medida || 'un'}. Solicitado no pedido: ${totalDesiredQtd}.`
      );
      return;
    }

    if (existingIndex >= 0) {
      // Mantém uma linha só por produto, adotando o preço informado agora.
      const updated = itens.map((item, i) =>
        i === existingIndex
          ? { ...item, quantidade: totalDesiredQtd, preco_unitario: Number(itemPreco) || item.preco_unitario }
          : item
      );
      setItens(updated);
    } else {
      setItens([
        ...itens,
        {
          produto_id: Number(selectedProdId),
          quantidade: qtdNum,
          preco_unitario: Number(itemPreco) || 0,
          produto_nome: prod.nome,
          saldo_disponivel: saldo,
        },
      ]);
    }
    setSelectedProdId('');
    setProdutoSelecionado(null);
    setItemQtd(1);
    setItemPreco('');
  };

  const handleRemoveItem = (index: number) => {
    setItens(itens.filter((_, i) => i !== index));
  };

  // Add Payment
  const handleAddPagamento = () => {
    const val = Number(pagamentoValor) || 0;
    if (!selectedFormaId || val <= 0) return;
    setErrorMsg(null);

    if (itens.length === 0) {
      setErrorMsg('Adicione os produtos antes de lançar o pagamento.');
      return;
    }

    // O valor lançado é o que o cliente deve, não o que ele entregou em mãos —
    // dinheiro a mais aparece como troco, sem virar pagamento.
    if (paraCentavos(val) > restanteCentavos) {
      setErrorMsg(
        `O valor lançado (R$ ${formatMoney(val)}) passa do que falta receber (R$ ${formatMoney(saldoRestante)}). ` +
          'Ajuste o valor ou o desconto da venda.'
      );
      return;
    }

    setPagamentos([
      ...pagamentos,
      {
        forma_pagamento_id: Number(selectedFormaId),
        valor: val,
      },
    ]);
    setSelectedFormaId('');
    setValorRecebidoDinheiro('');
    setPagamentoEditado(false); // o efeito preenche com o que ainda falta
  };

  const handleRemovePagamento = (index: number) => {
    setPagamentos(pagamentos.filter((_, i) => i !== index));
  };

  // Calculations
  // Contas em centavos inteiros, com as mesmas regras do backend: a tela mostra
  // exatamente o que será gravado, e o backend confere os pagamentos ao centavo.
  const subtotalCentavos = itens.reduce(
    (acc, item) => acc + centavosDoItem(item.quantidade, item.preco_unitario),
    0
  );
  const descontoCentavos = centavosDoDesconto(
    subtotalCentavos,
    descontoTipo,
    Number(descontoPerc) || 0,
    Number(descontoValor) || 0
  );
  const totalCentavos = subtotalCentavos - descontoCentavos;
  const pagoCentavos = pagamentos.reduce((acc, pag) => acc + paraCentavos(pag.valor), 0);
  const restanteCentavos = Math.max(0, totalCentavos - pagoCentavos);

  // Em reais, só para exibir.
  const subtotalItens = subtotalCentavos / 100;
  const valorDesconto = descontoCentavos / 100;
  const valorLiquido = totalCentavos / 100;
  const totalPago = pagoCentavos / 100;
  const saldoRestante = restanteCentavos / 100;

  // Sugere automaticamente o valor que falta lançar
  useEffect(() => {
    if (pagamentoEditado) return;
    setPagamentoValor(restanteCentavos > 0 ? restanteCentavos / 100 : '');
  }, [restanteCentavos, pagamentoEditado]);

  const createVendaMutation = useMutation({
    mutationFn: (payload: VendaPayload) => vendaService.criar(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendas'] });
      queryClient.invalidateQueries({ queryKey: ['produtos'] });
      queryClient.invalidateQueries({ queryKey: ['movimentacoes'] });
      queryClient.invalidateQueries({ queryKey: ['titulos'] });
      toast.success('Venda registrada com sucesso!');
      onSuccess();
      onClose();
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(err, 'Erro ao processar venda.');
      setErrorMsg(parsed.message);
    },
  });

  const updateVendaMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<VendaPayload> }) =>
      vendaService.atualizar(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendas'] });
      queryClient.invalidateQueries({ queryKey: ['produtos'] });
      queryClient.invalidateQueries({ queryKey: ['movimentacoes'] });
      queryClient.invalidateQueries({ queryKey: ['titulos'] });
      toast.success('Venda atualizada com sucesso!');
      onSuccess();
      onClose();
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(err, 'Erro ao atualizar venda.');
      setErrorMsg(parsed.message);
    },
  });

  const validarEstoqueItens = (): boolean => {
    for (const item of itens) {
      // Item carregado de uma venda em edição não traz saldo: o backend valida
      // o estoque de novo na hora de salvar e devolve o motivo.
      if (item.saldo_disponivel === undefined) continue;

      const nome = item.produto_nome || `#${item.produto_id}`;
      if (item.saldo_disponivel <= 0) {
        setErrorMsg(`O produto "${nome}" está sem estoque disponível.`);
        return false;
      }
      if (item.quantidade > item.saldo_disponivel) {
        setErrorMsg(
          `A quantidade de "${nome}" (${item.quantidade}) excede o saldo em estoque (${item.saldo_disponivel}).`
        );
        return false;
      }
    }
    return true;
  };

  const handleSalvarEmAberto = async () => {
    setErrorMsg(null);
    if (itens.length === 0) {
      setErrorMsg('Adicione pelo menos um item para salvar a venda em aberto.');
      return;
    }

    if (!validarEstoqueItens()) return;

    const payload: VendaPayload = {
      cliente_id: clienteId ? Number(clienteId) : null,
      desconto_tipo: descontoTipo,
      desconto_valor: descontoTipo === 'valor' ? Number(descontoValor) || 0 : 0,
      percentual_desconto: descontoTipo === 'percentual' ? Number(descontoPerc) || 0 : 0,
      status: 'prospecto',
      observacoes,
      itens: itens.map(({ produto_id, quantidade, preco_unitario }) => ({
        produto_id,
        quantidade,
        preco_unitario,
      })),
      pagamentos,
    };

    try {
      if (vendaParaEditar) {
        await updateVendaMutation.mutateAsync({ id: vendaParaEditar.id, payload });
      } else {
        await createVendaMutation.mutateAsync(payload);
      }
    } catch (err: unknown) {
      const parsed = parseApiError(err, 'Erro ao salvar venda em aberto.');
      setErrorMsg(parsed.message);
    }
  };

  const handleFinalizarVenda = async () => {
    setErrorMsg(null);
    if (itens.length === 0) {
      setErrorMsg('Adicione pelo menos um item à venda.');
      return;
    }
    // Venda com desconto total (R$ 0,00) conclui sem pagamento, como no backend.
    if (pagamentos.length === 0 && totalCentavos > 0) {
      setErrorMsg('Adicione pelo menos uma forma de pagamento para concluir a venda.');
      return;
    }
    if (pagoCentavos !== totalCentavos) {
      setErrorMsg(
        `Os pagamentos somam R$ ${formatMoney(totalPago)}, mas o total da venda é R$ ${formatMoney(valorLiquido)}. ` +
          'Para concluir, a soma precisa ser igual ao total.'
      );
      return;
    }

    if (!validarEstoqueItens()) return;

    const payload: VendaPayload = {
      cliente_id: clienteId ? Number(clienteId) : null,
      desconto_tipo: descontoTipo,
      desconto_valor: descontoTipo === 'valor' ? Number(descontoValor) || 0 : 0,
      percentual_desconto: descontoTipo === 'percentual' ? Number(descontoPerc) || 0 : 0,
      status: 'concluida',
      observacoes,
      itens: itens.map(({ produto_id, quantidade, preco_unitario }) => ({
        produto_id,
        quantidade,
        preco_unitario,
      })),
      pagamentos,
    };

    try {
      if (vendaParaEditar) {
        await updateVendaMutation.mutateAsync({ id: vendaParaEditar.id, payload });
      } else {
        await createVendaMutation.mutateAsync(payload);
      }
    } catch (err: unknown) {
      const parsed = parseApiError(err, 'Erro ao concluir venda.');
      setErrorMsg(parsed.message);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={vendaParaEditar ? `Editar Orçamento / Venda #${vendaParaEditar.numero_venda || vendaParaEditar.id}` : 'Nova Venda'}
      description={
        vendaParaEditar
          ? 'Adicione novos produtos, altere quantidades e configure as formas de pagamento para salvar ou finalizar a venda.'
          : 'Adicione os produtos, defina eventuais descontos e registre as formas de pagamento do cliente.'
      }
      maxWidth="4xl"
    >
      <div className="space-y-6">
        {/* Erros do topo (produto/pagamento) — o resumo repete o aviso junto dos
            botões, para o usuário enxergar de onde estiver na tela. */}
        <FormErrorAlert error={errorMsg} onDismiss={() => setErrorMsg(null)} />

        {/* Cliente */}
        <SearchableSelect
          label="Cliente "
          placeholder="Consumidor Final (ou pesquise o cliente cadastrado)..."
          value={clienteId || ''}
          onChange={(val) => setClienteId(val ? Number(val) : null)}
          options={clienteOptions}
          clearable={true}
          emptyMessage="Nenhum cliente localizado."
          onSearchChange={setBuscaCliente}
          loading={buscandoClientes}
        />

        {/* Adicionar Produto Area */}
        <div className="bg-[#F4F7FA] dark:bg-[#001C3E] p-4 rounded-xl border border-[#002B5B]/10 dark:border-white/15 space-y-3 transition-colors">
          <span className="text-xs font-bold uppercase tracking-wider text-[#002B5B] dark:text-white flex items-center gap-1.5">
            <ShoppingCart className="w-4 h-4 text-[#427D9D] dark:text-sky-300" /> Adicionar Produto ao Pedido
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-6">
              <SearchableSelect
                label="Selecione o Produto *"
                placeholder="Pesquise por Nome, SKU ou Preço..."
                value={selectedProdId}
                onChange={(val) => handleSelectProduto(val ? Number(val) : '')}
                options={produtoOptions}
                emptyMessage="Nenhum produto coincide com a pesquisa."
                onSearchChange={setBuscaProduto}
                loading={buscandoProdutos}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label={`Qtd ${selectedProdutoObj ? `(Máx: ${selectedProdutoSaldo})` : ''}`}
                type="number"
                min="1"
                max={selectedProdutoSaldo > 0 ? selectedProdutoSaldo : undefined}
                placeholder="1"
                value={itemQtd}
                onChange={(e) => setItemQtd(e.target.value === '' ? '' : Number(e.target.value))}
                disabled={!selectedProdId || selectedProdutoSaldo <= 0}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Preço Unit. (R$)"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={itemPreco}
                onChange={(e) => setItemPreco(e.target.value === '' ? '' : Number(e.target.value))}
                disabled={!selectedProdId || selectedProdutoSaldo <= 0}
              />
            </div>
            <div className="sm:col-span-2">
              <Button
                type="button"
                variant="secondary"
                size="md"
                className="w-full"
                onClick={handleAddItem}
                disabled={!selectedProdId || selectedProdutoSaldo <= 0 || !itemQtd || Number(itemQtd) <= 0}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Incluir
              </Button>
            </div>
          </div>
        </div>

        {/* Tabela de Itens */}
        <div className="border border-[#002B5B]/10 dark:border-white/15 rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EDF1F6] dark:bg-white/10 text-[#002B5B] dark:text-white font-bold">
              <tr>
                <th className="p-3">Produto</th>
                <th className="p-3">Qtd</th>
                <th className="p-3">Preço Unit.</th>
                <th className="p-3">Total</th>
                <th className="p-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#002B5B]/8 dark:divide-white/10 bg-white dark:bg-[#00244D]">
              {itens.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-[#5E6878] dark:text-slate-400">
                    Nenhum produto adicionado ao carrinho.
                  </td>
                </tr>
              ) : (
                itens.map((item, idx) => {
                  const nomeDoItem = item.produto_nome || `Produto #${item.produto_id}`;
                  const totalItem = centavosDoItem(item.quantidade, item.preco_unitario) / 100;

                  return (
                    <tr key={idx} className="hover:bg-[#F4F7FA] dark:hover:bg-white/5 transition-colors">
                      <td className="p-3 font-semibold text-[#002B5B] dark:text-white">
                        {nomeDoItem}
                      </td>
                      <td className="p-3 font-medium text-[#2E3644] dark:text-slate-200">{item.quantidade}</td>
                      <td className="p-3 num-tabular text-[#5E6878] dark:text-slate-300">R$ {formatMoney(item.preco_unitario)}</td>
                      <td className="p-3 num-tabular font-bold text-[#002B5B] dark:text-white">
                        R$ {formatMoney(totalItem)}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleRemoveItem(idx)}
                          className="text-[#C63B3B] dark:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20 p-1 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Observações da venda */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8]">
            Observações da venda (opcional)
          </label>
          <textarea
            rows={2}
            placeholder="Ex: entrega agendada para sexta, pedido do cliente por telefone..."
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            className="w-full bg-white dark:bg-[#001C3E] text-[#2E3644] dark:text-white placeholder:text-[#8B95A3] dark:placeholder:text-[#9BBEC8]/50 text-sm rounded-xl border border-[#002B5B]/14 dark:border-white/15 px-3.5 py-2.5 outline-none transition-all focus:border-[#002B5B] dark:focus:border-[#427D9D] focus:ring-2 focus:ring-[#002B5B]/10 dark:focus:ring-[#427D9D]/20 resize-y"
          />
        </div>

        {/* Area Pagamentos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Adicionar Pagamento */}
          <div className="bg-[#F4F7FA] dark:bg-[#001C3E] p-4 rounded-xl border border-[#002B5B]/10 dark:border-white/15 space-y-3 transition-colors">
            <span className="text-xs font-bold uppercase tracking-wider text-[#002B5B] dark:text-white flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-[#2F9E6D] dark:text-emerald-400" /> Forma de Pagamento
            </span>

            <div className="space-y-3">
              <Select
                label="Selecione a Forma"
                value={selectedFormaId}
                onChange={(e) => {
                  setSelectedFormaId(Number(e.target.value));
                  setValorRecebidoDinheiro('');
                }}
                options={[
                  { label: '-- Selecione a Forma --', value: '' },
                  ...formasPagamento.map((f) => ({ label: f.nome, value: f.id })),
                ]}
              />

              {/* Calculadora de Troco quando seleciona Dinheiro */}
              {isDinheiro && (
                <div className="p-3 bg-[#E4F4EC] dark:bg-emerald-950/30 border border-[#2F9E6D]/30 rounded-xl space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#1E6B47] dark:text-emerald-300">
                      Calculadora de Troco :
                    </span>
                    {trocoCalculado > 0 && (
                      <span className="font-extrabold text-sm text-[#1E6B47] dark:text-emerald-300">
                        Troco: R$ {formatMoney(trocoCalculado)}
                      </span>
                    )}
                  </div>
                  <Input
                    placeholder="Valor entregue pelo cliente (Ex: 50.00)"
                    type="number"
                    step="0.01"
                    value={valorRecebidoDinheiro}
                    onChange={(e) => {
                      const val = e.target.value === '' ? '' : Number(e.target.value);
                      setValorRecebidoDinheiro(val);
                    }}
                  />
                  {trocoCalculado > 0 && (
                    <p className="text-[11px] text-[#1E6B47] dark:text-emerald-400">
                      O valor do pagamento a ser lançado será <strong>R$ {formatMoney(pagamentoValor || 0)}</strong>.
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-end gap-2">
                <Input
                  label="Valor a Lançar (R$)"
                  type="number"
                  step="0.01"
                  placeholder={saldoRestante > 0 ? formatMoney(saldoRestante) : '0.00'}
                  value={pagamentoValor}
                  onChange={(e) => {
                    setPagamentoEditado(true);
                    setPagamentoValor(e.target.value === '' ? '' : Number(e.target.value));
                  }}
                />
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={handleAddPagamento}
                  disabled={!selectedFormaId || !pagamentoValor || Number(pagamentoValor) <= 0}
                >
                  Adicionar
                </Button>
              </div>
            </div>

            {/* Listagem de Pagamentos */}
            <div className="mt-3 space-y-1.5">
              {pagamentos.map((pag, idx) => {
                const forma = formasPagamento.find((f) => f.id === pag.forma_pagamento_id);
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between bg-white dark:bg-[#00244D] p-2.5 rounded-xl border border-[#002B5B]/8 dark:border-white/10 text-xs shadow-xs"
                  >
                    <span className="font-semibold text-[#002B5B] dark:text-white">
                      {forma?.nome || `Forma #${pag.forma_pagamento_id}`}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#2F9E6D] dark:text-emerald-400 num-tabular">
                        R$ {formatMoney(pag.valor)}
                      </span>
                      <button
                        onClick={() => handleRemovePagamento(idx)}
                        className="text-[#C63B3B] dark:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20 p-1.5 rounded-lg transition-colors"
                        title="Remover pagamento"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Resumo de Totais */}
          <div className="bg-[#002B5B] dark:bg-[#001C3E] text-white p-5 rounded-2xl flex flex-col justify-between shadow-md border dark:border-white/15">
            <h4 className="text-xs uppercase tracking-widest font-bold text-[#9BBEC8]">
              Resumo Financeiro da Venda
            </h4>

            <div className="space-y-2 py-4 border-y border-white/10 text-xs">
              <div className="flex justify-between text-white/80">
                <span>Subtotal Itens:</span>
                <span className="font-semibold num-tabular">R$ {formatMoney(subtotalItens)}</span>
              </div>
              {/* Desconto no fechamento: só faz sentido depois que há itens */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-white/80">Desconto:</span>
                <div className="flex items-center gap-2">
                  {/* Alternador % / R$ */}
                  <div className="flex rounded-lg overflow-hidden border border-white/25">
                    {(['percentual', 'valor'] as const).map((tipo) => (
                      <button
                        key={tipo}
                        type="button"
                        disabled={itens.length === 0}
                        onClick={() => setDescontoTipo(tipo)}
                        className={`px-2.5 py-1 text-xs font-bold transition-colors disabled:opacity-40 ${
                          descontoTipo === tipo ? 'bg-white text-[#002B5B]' : 'text-white/80 hover:bg-white/10'
                        }`}
                      >
                        {tipo === 'percentual' ? '%' : 'R$'}
                      </button>
                    ))}
                  </div>

                  {descontoTipo === 'percentual' ? (
                    <input
                      aria-label="Desconto em percentual"
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      placeholder="0"
                      value={descontoPerc}
                      disabled={itens.length === 0}
                      onChange={(e) => {
                        if (e.target.value === '') return setDescontoPerc('');
                        // Acima de 100% o desconto zeraria a venda; trava em 0–100.
                        setDescontoPerc(Math.min(100, Math.max(0, Number(e.target.value))));
                      }}
                      className="w-20 text-right bg-white/10 border border-white/25 rounded-lg px-2 py-1 text-white num-tabular outline-none focus:border-white/60 disabled:opacity-40 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  ) : (
                    <input
                      aria-label="Desconto em reais"
                      type="number"
                      min="0"
                      max={subtotalItens}
                      step="0.01"
                      placeholder="0,00"
                      value={descontoValor}
                      disabled={itens.length === 0}
                      onChange={(e) => {
                        if (e.target.value === '') return setDescontoValor('');
                        // O desconto não pode passar do total dos itens.
                        setDescontoValor(Math.min(subtotalItens, Math.max(0, Number(e.target.value))));
                      }}
                      className="w-24 text-right bg-white/10 border border-white/25 rounded-lg px-2 py-1 text-white num-tabular outline-none focus:border-white/60 disabled:opacity-40 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  )}

                  <span className="font-semibold text-[#9BBEC8] num-tabular w-24 text-right">
                    {descontoTipo === 'percentual'
                      ? `- R$ ${formatMoney(valorDesconto)}`
                      : `${subtotalItens > 0 ? ((valorDesconto / subtotalItens) * 100).toFixed(2) : '0.00'}%`}
                  </span>
                </div>
              </div>

              <div className="flex justify-between text-base font-extrabold text-white pt-1">
                <span>Valor Líquido:</span>
                <span className="num-tabular">R$ {formatMoney(valorLiquido)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#2F9E6D] dark:text-emerald-400 font-bold pt-1">
                <span>Total Lançado:</span>
                <span className="num-tabular">R$ {formatMoney(totalPago)}</span>
              </div>
              {itens.length > 0 && (
                <div className="flex justify-between text-xs font-bold text-[#FCD34D]">
                  <span>{totalPago > valorLiquido ? 'Lançado a mais:' : 'Falta lançar:'}</span>
                  <span className="num-tabular">
                    R$ {formatMoney(Math.abs(valorLiquido - totalPago))}
                  </span>
                </div>
              )}
            </div>

            {/* Alerta de erro contextual acima dos botões de ação */}
            <FormErrorAlert
              error={errorMsg}
              onDismiss={() => setErrorMsg(null)}
              className="mt-2 bg-rose-500/20 border-rose-400/40 text-white dark:text-white"
            />

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3">
              <Button type="button" variant="ghost" className="text-white hover:bg-white/10" onClick={onClose}>
                Cancelar
              </Button>
              <Button
                type="button"
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                isLoading={createVendaMutation.isPending || updateVendaMutation.isPending}
                onClick={handleSalvarEmAberto}
              >
                {vendaParaEditar ? 'Salvar Alterações (Em Aberto)' : 'Salvar em Aberto (Orçamento)'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                isLoading={createVendaMutation.isPending || updateVendaMutation.isPending}
                onClick={handleFinalizarVenda}
              >
                {vendaParaEditar ? 'Concluir & Finalizar Venda' : 'Concluir & Emitir Venda'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
