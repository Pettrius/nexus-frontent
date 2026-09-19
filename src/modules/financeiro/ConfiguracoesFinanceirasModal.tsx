import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Badge } from '../../components/ui/Badge';
import { financeiroService } from '../../services/financeiroService';
import { FormaPagamentoPayload, CategoriaFinanceiraPayload } from '../../types/financeiro';
import { toNumber, formatMoney } from '../../utils/formatters';
import { FormErrorAlert } from '../../components/ui/FormErrorAlert';
import { toast } from '../../store/useToastStore';
import { parseApiError } from '../../utils/apiError';
import {
  CreditCard,
  Layers,
  Plus,
  Trash2,
  Percent,
  Calendar,
  AlertCircle,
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

  // Form states - Forma de Pagamento
  const [isAddingForma, setIsAddingForma] = useState(false);
  const [formaData, setFormaData] = useState<FormaPagamentoPayload>({
    nome: '',
    taxa_percentual: 0,
    taxa_fixa: 0,
    dias_recebimento: 0,
  });

  // Form states - Categoria Financeira
  const [isAddingCategoria, setIsAddingCategoria] = useState(false);
  const [categoriaData, setCategoriaData] = useState<CategoriaFinanceiraPayload>({
    nome: '',
    tipo: 'despesa',
    descricao: '',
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
      setIsAddingForma(false);
      setFormaData({ nome: '', taxa_percentual: 0, taxa_fixa: 0, dias_recebimento: 0 });
      setErrorMsg(null);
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
      setIsAddingCategoria(false);
      setCategoriaData({ nome: '', tipo: 'despesa', descricao: '' });
      setErrorMsg(null);
      toast.success('Categoria financeira cadastrada com sucesso!');
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(err, 'Erro ao cadastrar categoria.');
      setErrorMsg(parsed.message);
    },
  });

  const handleSaveForma = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formaData.nome.trim()) return;
    createFormaMutation.mutate({
      ...formaData,
      taxa_percentual: Number(formaData.taxa_percentual),
      taxa_fixa: Number(formaData.taxa_fixa),
      dias_recebimento: Number(formaData.dias_recebimento),
    });
  };

  const handleSaveCategoria = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoriaData.nome.trim()) return;
    createCategoriaMutation.mutate(categoriaData);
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
                  Cadastrar Forma de Pagamento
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
                  />
                </div>

                <FormErrorAlert error={errorMsg} onDismiss={() => setErrorMsg(null)} />

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddingForma(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" variant="primary" size="sm" isLoading={createFormaMutation.isPending}>
                    Salvar Forma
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
                        </div>
                      </div>
                    </div>

                    <Badge variant="info">
                      {f.dias_recebimento === 0 ? 'Imediato (D+0)' : `D+${f.dias_recebimento}`}
                    </Badge>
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
                  Cadastrar Categoria / Centro de Custo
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
                    onChange={(e) => setCategoriaData({ ...categoriaData, tipo: e.target.value as 'receita' | 'despesa' })}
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

                <FormErrorAlert error={errorMsg} onDismiss={() => setErrorMsg(null)} />

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddingCategoria(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" variant="primary" size="sm" isLoading={createCategoriaMutation.isPending}>
                    Salvar Categoria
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
                      </div>
                    </div>

                    <Badge variant={c.tipo === 'receita' ? 'success' : 'danger'}>
                      {c.tipo === 'receita' ? 'Receita (Entrada)' : 'Despesa (Saída)'}
                    </Badge>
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
    </Modal>
  );
};
