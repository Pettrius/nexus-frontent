import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { SearchableSelect, SearchableSelectOption } from '../../components/ui/SearchableSelect';
import { DatePicker } from '../../components/ui/DatePicker';
import { financeiroService } from '../../services/financeiroService';
import { pessoaService } from '../../services/pessoaService';
import { useDebounce } from '../../hooks/useDebounce';
import { TituloFinanceiro, TituloFinanceiroPayload } from '../../types/financeiro';
import { FormErrorAlert } from '../../components/ui/FormErrorAlert';
import { toast } from '../../store/useToastStore';
import { parseApiError } from '../../utils/apiError';
import { DollarSign, ArrowDownLeft, ArrowUpRight, ShoppingCart } from 'lucide-react';

interface NovoTituloModalProps {
  isOpen: boolean;
  onClose: () => void;
  tipoInicial?: 'receita' | 'despesa';
  tituloParaEditar?: TituloFinanceiro | null;
}

export const NovoTituloModal: React.FC<NovoTituloModalProps> = ({
  isOpen,
  onClose,
  tipoInicial = 'despesa',
  tituloParaEditar = null,
}) => {
  const queryClient = useQueryClient();
  const [tipo, setTipo] = useState<'receita' | 'despesa'>(tipoInicial);
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState<number | ''>('');
  const [categoriaId, setCategoriaId] = useState<number | ''>('');
  const [pessoaId, setPessoaId] = useState<number | null>(null);
  const [dataVencimento, setDataVencimento] = useState('');
  const [formaPagamentoId, setFormaPagamentoId] = useState<number | ''>('');
  const [observacoes, setObservacoes] = useState('');
  const [statusInicial, setStatusInicial] = useState<'pendente' | 'pago'>('pendente');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Queries
  const { data: categorias = [] } = useQuery({
    queryKey: ['categoriasFinanceiras'],
    queryFn: () => financeiroService.listarCategorias(),
    enabled: isOpen,
  });

  // A carteira não cabe numa lista só: o que o usuário digita vira busca no servidor.
  const [buscaPessoa, setBuscaPessoa] = useState('');
  const buscaPessoaServidor = useDebounce(buscaPessoa);

  const { data: pessoas = [], isFetching: buscandoPessoas } = useQuery({
    queryKey: ['pessoas', 'seletor', buscaPessoaServidor],
    queryFn: () => pessoaService.listar({ busca: buscaPessoaServidor.trim() || undefined, limit: 50 }),
    enabled: isOpen,
    placeholderData: keepPreviousData,
  });

  const { data: formas = [] } = useQuery({
    queryKey: ['formasPagamento'],
    queryFn: () => financeiroService.listarFormasPagamento(),
    enabled: isOpen,
  });

  // Categorias filtradas pelo tipo selecionado
  const filteredCategorias = useMemo(() => {
    return categorias.filter((c) => c.tipo === tipo);
  }, [categorias, tipo]);

  // Opções para SearchableSelect de Pessoas
  const pessoaOptions: SearchableSelectOption[] = useMemo(() => {
    const opcoes: SearchableSelectOption[] = pessoas.map((p) => ({
      value: p.id,
      label: p.nome,
      subLabel: p.cpf_cnpj || undefined,
      badge: p.is_fornecedor ? 'Fornecedor' : p.is_cliente ? 'Cliente' : 'Contato',
      badgeVariant: p.is_fornecedor ? 'warning' : p.is_cliente ? 'info' : 'default',
    }));

    // Em edição, o contato do título pode não estar na página atual da busca —
    // sem esta entrada o campo apareceria vazio como se não tivesse vínculo.
    if (pessoaId && !opcoes.some((o) => o.value === pessoaId)) {
      opcoes.unshift({
        value: pessoaId,
        label: tituloParaEditar?.pessoa_nome || `Contato #${pessoaId}`,
      });
    }
    return opcoes;
  }, [pessoas, pessoaId, tituloParaEditar]);

  // Reset form when modal opens or tituloParaEditar changes
  useEffect(() => {
    if (isOpen) {
      if (tituloParaEditar) {
        setTipo(tituloParaEditar.tipo);
        setDescricao(tituloParaEditar.descricao || '');
        setValor(
          tituloParaEditar.valor !== undefined && tituloParaEditar.valor !== null && tituloParaEditar.valor !== ''
            ? Number(tituloParaEditar.valor)
            : ''
        );
        setCategoriaId(tituloParaEditar.categoria_id ? Number(tituloParaEditar.categoria_id) : '');
        setPessoaId(tituloParaEditar.pessoa_id ? Number(tituloParaEditar.pessoa_id) : null);
        setDataVencimento(
          tituloParaEditar.data_vencimento
            ? tituloParaEditar.data_vencimento.slice(0, 10)
            : new Date().toISOString().slice(0, 10)
        );
        setFormaPagamentoId(tituloParaEditar.forma_pagamento_id ? Number(tituloParaEditar.forma_pagamento_id) : '');
        setObservacoes(tituloParaEditar.observacoes || '');
        setStatusInicial(tituloParaEditar.status === 'pago' ? 'pago' : 'pendente');
      } else {
        setTipo(tipoInicial);
        setDescricao('');
        setValor('');
        setCategoriaId('');
        setPessoaId(null);
        setDataVencimento(new Date().toISOString().slice(0, 10));
        setFormaPagamentoId('');
        setObservacoes('');
        setStatusInicial('pendente');
      }
      setErrorMsg(null);
    }
  }, [isOpen, tipoInicial, tituloParaEditar]);

  const isEditing = Boolean(tituloParaEditar);
  // Título nascido de uma venda: valor, vencimento e forma vêm de lá e são
  // recalculados a cada edição da venda. O backend recusa alterá-los aqui.
  const origemVenda = Boolean(tituloParaEditar?.venda_id);

  // Mutation para criar título
  const createMutation = useMutation({
    mutationFn: (payload: TituloFinanceiroPayload) => financeiroService.criarTitulo(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['titulos'] });
      toast.success('Lançamento financeiro registrado com sucesso!');
      onClose();
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(err, 'Erro ao registrar título financeiro.');
      setErrorMsg(parsed.message);
    },
  });

  // Mutation para atualizar título
  const updateMutation = useMutation({
    mutationFn: (payload: Partial<TituloFinanceiroPayload>) =>
      financeiroService.atualizarTitulo(tituloParaEditar!.id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['titulos'] });
      toast.success('Lançamento financeiro atualizado com sucesso!');
      onClose();
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(err, 'Erro ao atualizar título financeiro.');
      setErrorMsg(parsed.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!descricao.trim()) {
      setErrorMsg('Informe a descrição do lançamento.');
      return;
    }
    if (!valor || Number(valor) <= 0) {
      setErrorMsg('Informe um valor válido maior que zero.');
      return;
    }
    if (!dataVencimento) {
      setErrorMsg('Informe a data de vencimento.');
      return;
    }
    if (!categoriaId) {
      setErrorMsg('Selecione uma categoria financeira.');
      return;
    }

    const payload: TituloFinanceiroPayload = {
      tipo,
      descricao: descricao.trim(),
      valor: Number(valor),
      categoria_id: Number(categoriaId),
      data_vencimento: dataVencimento,
      pessoa_id: pessoaId ? Number(pessoaId) : null,
      forma_pagamento_id: formaPagamentoId ? Number(formaPagamentoId) : null,
      observacoes: observacoes.trim() || undefined,
      status: statusInicial,
      data_pagamento: statusInicial === 'pago' ? dataVencimento : null,
    };

    if (isEditing) {
      updateMutation.mutate(payload);
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isEditing
          ? `Editar Lançamento: ${tipo === 'despesa' ? 'Conta a Pagar' : 'Conta a Receber'}`
          : tipo === 'despesa'
          ? 'Novo Título: Conta a Pagar'
          : 'Novo Título: Conta a Receber'
      }
      description={
        isEditing
          ? 'Altere os valores, categoria, vencimento e favorecido do lançamento financeiro.'
          : 'Registre um compromisso financeiro com vencimento, categoria e favorecido.'
      }
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormErrorAlert error={errorMsg} onDismiss={() => setErrorMsg(null)} />

        {origemVenda && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-[#ECF3F6] dark:bg-sky-500/15 border border-[#427D9D]/30 text-[#002B5B] dark:text-sky-200">
            <ShoppingCart className="w-4 h-4 mt-0.5 shrink-0" />
            <div className="text-[11px] leading-relaxed">
              <span className="font-bold block">
                Título gerado pela venda #{tituloParaEditar?.venda_id}.
              </span>
              Valor, vencimento e forma de pagamento são definidos na venda. Aqui você pode dar
              baixa, classificar em outra categoria e anotar observações.
            </div>
          </div>
        )}

        {/* Tipo de Lançamento (Despesa / Receita) */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={origemVenda}
            onClick={() => {
              setTipo('despesa');
              setCategoriaId('');
            }}
            className={`p-3 rounded-xl border font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
              tipo === 'despesa'
                ? 'bg-[#FBE6E6] dark:bg-rose-500/20 border-[#C63B3B] text-[#C63B3B] dark:text-rose-400 shadow-sm'
                : 'border-[#002B5B]/14 dark:border-white/15 text-[#5E6878] dark:text-[#9BBEC8] hover:bg-[#F4F7FA] dark:hover:bg-white/10'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
            Conta a Pagar (Despesa)
          </button>

          <button
            type="button"
            disabled={origemVenda}
            onClick={() => {
              setTipo('receita');
              setCategoriaId('');
            }}
            className={`p-3 rounded-xl border font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
              tipo === 'receita'
                ? 'bg-[#E4F4EC] dark:bg-emerald-500/20 border-[#2F9E6D] text-[#2F9E6D] dark:text-emerald-300 shadow-sm'
                : 'border-[#002B5B]/14 dark:border-white/15 text-[#5E6878] dark:text-[#9BBEC8] hover:bg-[#F4F7FA] dark:hover:bg-white/10'
            }`}
          >
            <ArrowDownLeft className="w-4 h-4" />
            Conta a Receber (Receita)
          </button>
        </div>

        {/* Descrição & Valor */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <Input
              label="Descrição do Título *"
              placeholder={tipo === 'despesa' ? 'Ex: Fornecedor de Insumos, Aluguel...' : 'Ex: Venda de Serviços, Consultoria...'}
              required
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>

          <div>
            <Input
              label="Valor (R$) *"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              required
              value={valor}
              onChange={(e) => setValor(e.target.value === '' ? '' : Number(e.target.value))}
              disabled={origemVenda}
              title={origemVenda ? 'Definido pela venda de origem.' : undefined}
              leftIcon={<DollarSign className="w-4 h-4 text-[#427D9D] dark:text-sky-300" />}
            />
          </div>
        </div>

        {/* Categoria Financeira & Data de Vencimento */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Categoria / Centro de Custo *"
            value={categoriaId}
            onChange={(e) => setCategoriaId(e.target.value === '' ? '' : Number(e.target.value))}
            options={[
              { label: '-- Selecione a Categoria --', value: '' },
              ...filteredCategorias.map((c) => ({ label: c.nome, value: c.id })),
            ]}
          />

          <DatePicker
            label="Data de Vencimento *"
            value={dataVencimento}
            onChange={(val) => setDataVencimento(val)}
            placeholder="DD/MM/AAAA"
            disabled={origemVenda}
          />
        </div>

        {/* Favorecido / Cliente / Fornecedor */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <SearchableSelect
            label={tipo === 'despesa' ? 'Fornecedor / Favorecido ' : 'Cliente / Pagador '}
            placeholder="Selecione ou busque o contato..."
            value={pessoaId || ''}
            onChange={(val) => setPessoaId(val ? Number(val) : null)}
            options={pessoaOptions}
            clearable={true}
            emptyMessage="Nenhum contato encontrado."
            disabled={origemVenda}
            onSearchChange={setBuscaPessoa}
            loading={buscandoPessoas}
          />

          <Select
            label="Forma de Pagamento "
            value={formaPagamentoId}
            disabled={origemVenda}
            title={origemVenda ? 'Definida pela venda de origem.' : undefined}
            onChange={(e) => setFormaPagamentoId(e.target.value === '' ? '' : Number(e.target.value))}
            options={[
              { label: '-- Não especificado --', value: '' },
              ...formas.map((f) => ({ label: f.nome, value: f.id })),
            ]}
          />
        </div>

        {/* Status Inicial */}
        <div className="p-3 bg-[#F4F7FA] dark:bg-[#001C3E] rounded-xl border border-[#002B5B]/8 dark:border-white/10 flex items-center justify-between flex-wrap gap-2 transition-colors">
          <div>
            <span className="text-xs font-bold text-[#002B5B] dark:text-white block">Status Inicial do Lançamento:</span>
            <span className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8]">
              {statusInicial === 'pago'
                ? 'Será lançado diretamente como liquidado / quitado hoje.'
                : 'Ficará registrado em aberto aguardando vencimento/pagamento.'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStatusInicial('pendente')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                statusInicial === 'pendente'
                  ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-sm'
                  : 'bg-white dark:bg-[#00244D] text-[#5E6878] dark:text-[#9BBEC8] border border-[#002B5B]/10 dark:border-white/15 hover:bg-[#EDF1F6] dark:hover:bg-white/10'
              }`}
            >
              Em Aberto (Pendente)
            </button>
            <button
              type="button"
              onClick={() => setStatusInicial('pago')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                statusInicial === 'pago'
                  ? 'bg-[#2F9E6D] dark:bg-emerald-600 text-white shadow-sm'
                  : 'bg-white dark:bg-[#00244D] text-[#5E6878] dark:text-[#9BBEC8] border border-[#002B5B]/10 dark:border-white/15 hover:bg-[#EDF1F6] dark:hover:bg-white/10'
              }`}
            >
              Já Quitado (Pago)
            </button>
          </div>
        </div>

        {/* Observações */}
        <Input
          label="Observações / Detalhes Adicionais"
          placeholder="Ex: Nota fiscal Nº 4589, parcela 1 de 3..."
          value={observacoes}
          onChange={(e) => setObservacoes(e.target.value)}
        />

        {/* Alerta contextual acima dos botões de ação */}
        <FormErrorAlert error={errorMsg} onDismiss={() => setErrorMsg(null)} />

        {/* Ações */}
        <div className="flex justify-end gap-2 pt-3 border-t border-[#002B5B]/10 dark:border-white/10">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={createMutation.isPending || updateMutation.isPending}
          >
            {isEditing
              ? 'Salvar Alterações'
              : tipo === 'despesa'
              ? 'Salvar Conta a Pagar'
              : 'Salvar Conta a Receber'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
