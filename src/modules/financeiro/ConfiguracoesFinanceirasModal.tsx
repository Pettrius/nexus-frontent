import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Badge } from '../../components/ui/Badge';
import { financeiroService } from '../../services/financeiroService';
import {
  CategoriaFinanceira,
  CategoriaFinanceiraPayload,
  FormaPagamento,
  FormaPagamentoPayload,
} from '../../types/financeiro';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { toNumber, formatMoney } from '../../utils/formatters';
import { FormErrorAlert } from '../../components/ui/FormErrorAlert';
import { toast } from '../../store/useToastStore';
import { parseApiError } from '../../utils/apiError';
import {
  CreditCard,
  Layers,
  Plus,
  Pencil,
  Trash2,
  Percent,
  Calendar,
} from 'lucide-react';

interface ConfiguracoesFinanceirasModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConfiguracoesFinanceirasModal: React.FC<ConfiguracoesFinanceirasModalProps> = ({
  isOpen,
  onClose,
}) => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'formas' | 'categorias'>('formas');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Item em exclusão (confirmação) — a API recusa remover o que já está em uso
  const [itemParaExcluir, setItemParaExcluir] = useState<
    { tipo: 'forma' | 'categoria'; id: number; nome: string } | null
  >(null);
  const [erroExclusao, setErroExclusao] = useState<string | null>(null);

  // Form states - Forma de Pagamento (null = cadastrando, id = editando)
  const [formaEditandoId, setFormaEditandoId] = useState<number | null>(null);
  const [isAddingForma, setIsAddingForma] = useState(false);
  const [formaData, setFormaData] = useState<FormaPagamentoPayload>({
    nome: '',
    taxa_percentual: 0,
    taxa_fixa: 0,
    dias_recebimento: 0,
    numero_parcelas: 1,
    intervalo_dias: 30,
  });

  // Form states - Categoria Financeira (null = cadastrando, id = editando)
  const [categoriaEditandoId, setCategoriaEditandoId] = useState<number | null>(null);
  const [isAddingCategoria, setIsAddingCategoria] = useState(false);
  const [categoriaData, setCategoriaData] = useState<CategoriaFinanceiraPayload>({
    nome: '',
    tipo: 'despesa',
    descricao: '',
    custo_mercadoria: false,
  });

  // Queries
  const { data: formas = [], isLoading: isLoadingFormas } = useQuery({
    queryKey: ['formasPagamento'],
    queryFn: () => financeiroService.listarFormasPagamento(),
    enabled: isOpen,
  });

  const { data: categorias = [], isLoading: isLoadingCategorias } = useQuery({
    queryKey: ['categoriasFinanceiras'],
    queryFn: () => financeiroService.listarCategorias(),
    enabled: isOpen,
  });

  // Mutations
  const createFormaMutation = useMutation({
    mutationFn: (payload: FormaPagamentoPayload) => financeiroService.criarFormaPagamento(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formasPagamento'] });
      fecharFormaForm();
      toast.success('Forma de pagamento cadastrada com sucesso!');
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(err, 'Erro ao cadastrar forma de pagamento.');
      setErrorMsg(parsed.message);
    },
  });

  const createCategoriaMutation = useMutation({
    mutationFn: (payload: CategoriaFinanceiraPayload) => financeiroService.criarCategoria(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categoriasFinanceiras'] });
      fecharCategoriaForm();
      toast.success('Categoria financeira cadastrada com sucesso!');
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(err, 'Erro ao cadastrar categoria.');
      setErrorMsg(parsed.message);
    },
  });

  const updateFormaMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<FormaPagamentoPayload> }) =>
      financeiroService.atualizarFormaPagamento(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formasPagamento'] });
      fecharFormaForm();
      toast.success('Forma de pagamento atualizada!');
    },
    onError: (err: unknown) => setErrorMsg(parseApiError(err, 'Erro ao atualizar forma de pagamento.').message),
  });

  const updateCategoriaMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<CategoriaFinanceiraPayload> }) =>
      financeiroService.atualizarCategoria(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categoriasFinanceiras'] });
      fecharCategoriaForm();
      toast.success('Categoria atualizada!');
    },
    onError: (err: unknown) => setErrorMsg(parseApiError(err, 'Erro ao atualizar categoria.').message),
  });

  const excluirMutation = useMutation({
    mutationFn: ({ tipo, id }: { tipo: 'forma' | 'categoria'; id: number }) =>
      tipo === 'forma'
        ? financeiroService.deletarFormaPagamento(id)
        : financeiroService.deletarCategoria(id),
    onSuccess: (_data, variaveis) => {
      queryClient.invalidateQueries({
        queryKey: [variaveis.tipo === 'forma' ? 'formasPagamento' : 'categoriasFinanceiras'],
      });
      setItemParaExcluir(null);
      setErroExclusao(null);
      toast.success(variaveis.tipo === 'forma' ? 'Forma de pagamento excluída.' : 'Categoria excluída.');
    },
    onError: (err: unknown) => {
      setErroExclusao(
        parseApiError(
          err,
          'Não foi possível excluir. Verifique se o item já está sendo usado em lançamentos ou vendas.'
        ).message
      );
    },
  });

  function fecharFormaForm() {
    setIsAddingForma(false);
    setFormaEditandoId(null);
    setFormaData({ nome: '', taxa_percentual: 0, taxa_fixa: 0, dias_recebimento: 0, numero_parcelas: 1, intervalo_dias: 30 });
    setErrorMsg(null);
  }

  function fecharCategoriaForm() {
    setIsAddingCategoria(false);
    setCategoriaEditandoId(null);
    setCategoriaData({ nome: '', tipo: 'despesa', descricao: '', custo_mercadoria: false });
    setErrorMsg(null);
  }

  const abrirEdicaoForma = (f: FormaPagamento) => {
    setFormaData({
      nome: f.nome,
      taxa_percentual: toNumber(f.taxa_percentual),
      taxa_fixa: toNumber(f.taxa_fixa),
      dias_recebimento: toNumber(f.dias_recebimento),
      numero_parcelas: toNumber(f.numero_parcelas) || 1,
      intervalo_dias: toNumber(f.intervalo_dias) || 30,
    });
    setFormaEditandoId(f.id);
    setIsAddingForma(true);
    setErrorMsg(null);
  };

  const abrirEdicaoCategoria = (c: CategoriaFinanceira) => {
    setCategoriaData({
      nome: c.nome,
      tipo: c.tipo,
      descricao: c.descricao || '',
      custo_mercadoria: c.custo_mercadoria,
    });
    setCategoriaEditandoId(c.id);
    setIsAddingCategoria(true);
    setErrorMsg(null);
  };

  const handleSaveForma = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formaData.nome.trim()) return;
    const payload = {
      ...formaData,
      taxa_percentual: Number(formaData.taxa_percentual),
      taxa_fixa: Number(formaData.taxa_fixa),
      dias_recebimento: Number(formaData.dias_recebimento),
      numero_parcelas: Number(formaData.numero_parcelas) || 1,
      intervalo_dias: Number(formaData.intervalo_dias) || 30,
    };
    if (formaEditandoId !== null) {
      updateFormaMutation.mutate({ id: formaEditandoId, payload });
    } else {
      createFormaMutation.mutate(payload);
    }
  };

  const handleSaveCategoria = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoriaData.nome.trim()) return;
    if (categoriaEditandoId !== null) {
      updateCategoriaMutation.mutate({ id: categoriaEditandoId, payload: categoriaData });
    } else {
      createCategoriaMutation.mutate(categoriaData);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Configurações Financeiras"
      description="Gerencie formas de pagamento, taxas operacionais e plano de contas / categorias."
      maxWidth="2xl"
    >
      <div className="space-y-5">
        <FormErrorAlert error={errorMsg} onDismiss={() => setErrorMsg(null)} />

        {/* Abas de Navegação */}
        <div className="flex border-b border-[#002B5B]/10 dark:border-white/10 gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab('formas');
              setErrorMsg(null);
            }}
            className={`pb-3 px-3 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'formas'
                ? 'border-[#002B5B] dark:border-[#427D9D] text-[#002B5B] dark:text-white'
                : 'border-transparent text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            Formas de Pagamento & Taxas ({formas.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('categorias');
              setErrorMsg(null);
            }}
            className={`pb-3 px-3 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'categorias'
                ? 'border-[#002B5B] dark:border-[#427D9D] text-[#002B5B] dark:text-white'
                : 'border-transparent text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            Categorias & Centros de Custo ({categorias.length})
          </button>
        </div>

        {/* ABA 1: FORMAS DE PAGAMENTO */}
        {activeTab === 'formas' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                Cadastre os meios de pagamento aceitos e defina suas taxas e prazos de compensação.
              </p>
              {!isAddingForma && (
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => setIsAddingForma(true)}
                >
                  Nova Forma
                </Button>
              )}
            </div>

            {/* Formulário Inline para Nova Forma */}
            {isAddingForma && (
              <form onSubmit={handleSaveForma} className="p-4 bg-[#F4F7FA] dark:bg-[#001C3E] rounded-2xl border border-[#002B5B]/10 dark:border-white/15 space-y-3 animate-in fade-in duration-150 transition-colors">
                <span className="text-xs font-bold uppercase tracking-wider text-[#002B5B] dark:text-white block">
                  {formaEditandoId !== null ? 'Editar Forma de Pagamento' : 'Cadastrar Forma de Pagamento'}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Nome da Forma *"
                    placeholder="Ex: Cartão de Crédito 1x, PIX, Boleto..."
                    required
                    value={formaData.nome}
                    onChange={(e) => setFormaData({ ...formaData, nome: e.target.value })}
                  />

                  <Input
                    label="Taxa Operacional (%)"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={formaData.taxa_percentual === 0 ? '' : formaData.taxa_percentual}
                    onChange={(e) => setFormaData({ ...formaData, taxa_percentual: e.target.value === '' ? 0 : Number(e.target.value) })}
                    leftIcon={<Percent className="w-3.5 h-3.5" />}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Taxa Fixa por Transação (R$)"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={formaData.taxa_fixa === 0 ? '' : formaData.taxa_fixa}
                    onChange={(e) => setFormaData({ ...formaData, taxa_fixa: e.target.value === '' ? 0 : Number(e.target.value) })}
                  />

                  <Input
                    label="Prazo de Compensação (Dias)"
                    type="number"
                    min="0"
                    placeholder="Ex: 0 para PIX, 30 para Crédito"
                    value={formaData.dias_recebimento === 0 ? '' : formaData.dias_recebimento}
                    onChange={(e) => setFormaData({ ...formaData, dias_recebimento: e.target.value === '' ? 0 : Number(e.target.value) })}
                    leftIcon={<Calendar className="w-3.5 h-3.5" />}
                    helperText="Prazo até a 1ª parcela"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Número de Parcelas"
                    type="number"
                    min="1"
                    max="36"
                    placeholder="1"
                    value={formaData.numero_parcelas}
                    onChange={(e) =>
                      setFormaData({ ...formaData, numero_parcelas: e.target.value === '' ? 1 : Number(e.target.value) })
                    }
                    helperText="Em quantas vezes a operadora repassa"
                  />

                  <Input
                    label="Intervalo entre Parcelas (Dias)"
                    type="number"
                    min="1"
                    max="365"
                    placeholder="30"
                    value={formaData.intervalo_dias}
                    onChange={(e) =>
                      setFormaData({ ...formaData, intervalo_dias: e.target.value === '' ? 30 : Number(e.target.value) })
                    }
                    disabled={Number(formaData.numero_parcelas) <= 1}
                    helperText={Number(formaData.numero_parcelas) <= 1 ? 'Só se aplica a parcelamentos' : 'Ex: 30 para mensal'}
                  />
                </div>

                {Number(formaData.numero_parcelas) > 1 && (
                  <p className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8] bg-[#EDF1F6] dark:bg-white/5 rounded-lg px-3 py-2">
                    Uma venda de R$ 100,00 nesta forma gera {Number(formaData.numero_parcelas)} títulos de{' '}
                    R$ {(100 / Number(formaData.numero_parcelas)).toFixed(2).replace('.', ',')}, vencendo a cada{' '}
                    {Number(formaData.intervalo_dias)} dias a partir de D+{Number(formaData.dias_recebimento)}.
                  </p>
                )}

                <FormErrorAlert error={errorMsg} onDismiss={() => setErrorMsg(null)} />

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="ghost" size="sm" onClick={fecharFormaForm}>
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    isLoading={createFormaMutation.isPending || updateFormaMutation.isPending}
                  >
                    {formaEditandoId !== null ? 'Salvar Alterações' : 'Salvar Forma'}
                  </Button>
                </div>
              </form>
            )}

            {/* Listagem de Formas */}
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {isLoadingFormas ? (
                <div className="p-8 text-center text-xs text-[#5E6878] dark:text-slate-400">Carregando formas de pagamento...</div>
              ) : formas.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#5E6878] dark:text-slate-400 italic">
                  Nenhuma forma de pagamento cadastrada. Clique em "Nova Forma" acima.
                </div>
              ) : (
                formas.map((f) => (
                  <div
                    key={f.id}
                    className="p-3 bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 hover:border-[#002B5B]/20 dark:hover:border-white/30 flex items-center justify-between text-xs transition-colors shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-[#EDF1F6] dark:bg-white/10 text-[#002B5B] dark:text-white">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-[#002B5B] dark:text-white block text-sm">{f.nome}</span>
                        <div className="flex items-center gap-3 text-[11px] text-[#5E6878] dark:text-[#9BBEC8] mt-0.5">
                          <span>Taxa: <strong className="text-[#002B5B] dark:text-white">{toNumber(f.taxa_percentual)}%</strong></span>
                          {toNumber(f.taxa_fixa) > 0 && (
                            <span>Taxa Fixa: <strong className="text-[#002B5B] dark:text-white">R$ {formatMoney(f.taxa_fixa)}</strong></span>
                          )}
                          <span>Compensação: <strong className="text-[#002B5B] dark:text-white">{f.dias_recebimento} dias</strong></span>
                          {toNumber(f.numero_parcelas) > 1 && (
                            <span>
                              Parcelas:{' '}
                              <strong className="text-[#002B5B] dark:text-white">
                                {toNumber(f.numero_parcelas)}x a cada {toNumber(f.intervalo_dias)} dias
                              </strong>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {<Badge variant="info">
                        {toNumber(f.numero_parcelas) > 1
                          ? `${toNumber(f.numero_parcelas)}x · D+${f.dias_recebimento}`
                          : f.dias_recebimento === 0
                          ? 'Imediato (D+0)'
                          : `D+${f.dias_recebimento}`}
                      </Badge>}
                      <button
                        type="button"
                        title="Editar"
                        onClick={() => abrirEdicaoForma(f)}
                        className="p-1.5 rounded-lg text-[#002B5B] dark:text-white hover:bg-[#002B5B]/5 dark:hover:bg-white/10 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Excluir"
                        onClick={() => {
                          setErroExclusao(null);
                          setItemParaExcluir({ tipo: 'forma', id: f.id, nome: f.nome });
                        }}
                        className="p-1.5 rounded-lg text-[#C63B3B] dark:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ABA 2: CATEGORIAS FINANCEIRAS */}
        {activeTab === 'categorias' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                Plano de contas para classificar receitas de vendas e despesas operacionais.
              </p>
              {!isAddingCategoria && (
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => setIsAddingCategoria(true)}
                >
                  Nova Categoria
                </Button>
              )}
            </div>

            {/* Formulário Inline para Nova Categoria */}
            {isAddingCategoria && (
              <form onSubmit={handleSaveCategoria} className="p-4 bg-[#F4F7FA] dark:bg-[#001C3E] rounded-2xl border border-[#002B5B]/10 dark:border-white/15 space-y-3 animate-in fade-in duration-150 transition-colors">
                <span className="text-xs font-bold uppercase tracking-wider text-[#002B5B] dark:text-white block">
                  {categoriaEditandoId !== null ? 'Editar Categoria / Centro de Custo' : 'Cadastrar Categoria / Centro de Custo'}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <Input
                      label="Nome da Categoria *"
                      placeholder="Ex: Fornecedores, Aluguel, Vendas Balcão..."
                      required
                      value={categoriaData.nome}
                      onChange={(e) => setCategoriaData({ ...categoriaData, nome: e.target.value })}
                    />
                  </div>

                  <Select
                    label="Tipo *"
                    value={categoriaData.tipo}
                    onChange={(e) => {
                      const tipo = e.target.value as 'receita' | 'despesa';
                      setCategoriaData({
                        ...categoriaData,
                        tipo,
                        custo_mercadoria: tipo === 'despesa' && categoriaData.custo_mercadoria,
                      });
                    }}
                    options={[
                      { label: 'Despesa (Saída)', value: 'despesa' },
                      { label: 'Receita (Entrada)', value: 'receita' },
                    ]}
                  />
                </div>

                <Input
                  label="Descrição / Observação"
                  placeholder="Informações adicionais sobre o centro de custo"
                  value={categoriaData.descricao || ''}
                  onChange={(e) => setCategoriaData({ ...categoriaData, descricao: e.target.value })}
                />

                {categoriaData.tipo === 'despesa' && (
                  <label className="flex items-start gap-2.5 p-3 rounded-xl border border-[#002B5B]/10 dark:border-white/15 bg-white dark:bg-[#00244D] cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-0.5 w-4 h-4 accent-[#002B5B]"
                      checked={categoriaData.custo_mercadoria}
                      onChange={(e) => setCategoriaData({ ...categoriaData, custo_mercadoria: e.target.checked })}
                    />
                    <span className="text-xs text-[#2E3644] dark:text-slate-200">
                      <strong className="block text-[#002B5B] dark:text-white">Compra de mercadoria para revenda</strong>
                      O custo do que é vendido já aparece no CMV do dashboard. Marque aqui para que estas
                      compras não sejam descontadas do lucro uma segunda vez como despesa.
                    </span>
                  </label>
                )}

                <FormErrorAlert error={errorMsg} onDismiss={() => setErrorMsg(null)} />

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="ghost" size="sm" onClick={fecharCategoriaForm}>
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    isLoading={createCategoriaMutation.isPending || updateCategoriaMutation.isPending}
                  >
                    {categoriaEditandoId !== null ? 'Salvar Alterações' : 'Salvar Categoria'}
                  </Button>
                </div>
              </form>
            )}

            {/* Listagem de Categorias */}
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {isLoadingCategorias ? (
                <div className="p-8 text-center text-xs text-[#5E6878] dark:text-slate-400">Carregando categorias...</div>
              ) : categorias.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#5E6878] dark:text-slate-400 italic">
                  Nenhuma categoria cadastrada. Clique em "Nova Categoria" acima.
                </div>
              ) : (
                categorias.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 hover:border-[#002B5B]/20 dark:hover:border-white/30 flex items-center justify-between text-xs transition-colors shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${c.tipo === 'receita' ? 'bg-[#E4F4EC] dark:bg-emerald-500/20 text-[#2F9E6D] dark:text-emerald-300' : 'bg-[#FBE6E6] dark:bg-rose-500/20 text-[#C63B3B] dark:text-rose-400'}`}>
                        <Layers className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-[#002B5B] dark:text-white block text-sm">{c.nome}</span>
                        {c.descricao && <span className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8]">{c.descricao}</span>}
                        {c.custo_mercadoria && (
                          <span className="text-[11px] font-semibold text-[#427D9D] dark:text-sky-300 block">
                            Compra de mercadoria · entra no CMV
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {<Badge variant={c.tipo === 'receita' ? 'success' : 'danger'}>
                        {c.tipo === 'receita' ? 'Receita (Entrada)' : 'Despesa (Saída)'}
                      </Badge>}
                      <button
                        type="button"
                        title="Editar"
                        onClick={() => abrirEdicaoCategoria(c)}
                        className="p-1.5 rounded-lg text-[#002B5B] dark:text-white hover:bg-[#002B5B]/5 dark:hover:bg-white/10 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Excluir"
                        onClick={() => {
                          setErroExclusao(null);
                          setItemParaExcluir({ tipo: 'categoria', id: c.id, nome: c.nome });
                        }}
                        className="p-1.5 rounded-lg text-[#C63B3B] dark:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-[#002B5B]/10 dark:border-white/10">
          <Button variant="ghost" size="md" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!itemParaExcluir}
        onClose={() => {
          if (!excluirMutation.isPending) {
            setItemParaExcluir(null);
            setErroExclusao(null);
          }
        }}
        onConfirm={() => {
          if (itemParaExcluir) {
            excluirMutation.mutate({ tipo: itemParaExcluir.tipo, id: itemParaExcluir.id });
          }
        }}
        variant="danger"
        title={itemParaExcluir?.tipo === 'forma' ? 'Excluir forma de pagamento' : 'Excluir categoria'}
        description={
          itemParaExcluir?.tipo === 'forma'
            ? 'Formas já usadas em vendas ou lançamentos não podem ser excluídas. Nesse caso, crie uma nova forma em vez de remover esta.'
            : 'Categorias já usadas em lançamentos não podem ser excluídas.'
        }
        itemName={itemParaExcluir?.nome}
        confirmText="Excluir"
        isLoading={excluirMutation.isPending}
        error={erroExclusao}
      />
    </Modal>
  );
};
