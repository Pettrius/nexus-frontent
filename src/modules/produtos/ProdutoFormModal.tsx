import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { FormErrorAlert } from '../../components/ui/FormErrorAlert';
import { Produto, ProdutoPayload, UNIDADES_MEDIDA } from '../../types/produto';
import { toNumber } from '../../utils/formatters';
import { parseApiError } from '../../utils/apiError';
import { Package, DollarSign, Barcode, Hash } from 'lucide-react';

const produtoSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  sku: z.string().min(2, 'SKU é obrigatório'),
  codigo_barras: z.string().optional(),
  descricao: z.string().optional(),
  unidade_medida: z.string().min(1, 'Selecione uma unidade de medida'),
  preco_custo: z.coerce.number().min(0, 'Preço de custo inválido'),
  preco_venda: z.coerce.number().min(0, 'Preço de venda inválido'),
  estoque_minimo: z.coerce.number().min(0, 'Estoque mínimo inválido'),
  fornecedor_id: z.coerce.number().nullable().optional(),
});

type ProdutoFormData = z.infer<typeof produtoSchema>;

interface ProdutoFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ProdutoPayload) => Promise<void>;
  produtoInicial?: Produto | null;
  isLoading?: boolean;
}

export const ProdutoFormModal: React.FC<ProdutoFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  produtoInicial,
  isLoading = false,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProdutoFormData>({
    resolver: zodResolver(produtoSchema),
    defaultValues: {
      nome: '',
      sku: '',
      codigo_barras: '',
      descricao: '',
      unidade_medida: 'UN',
      preco_custo: 0,
      preco_venda: 0,
      estoque_minimo: 5,
      fornecedor_id: null,
    },
  });

  useEffect(() => {
    if (produtoInicial) {
      reset({
        nome: produtoInicial.nome,
        sku: produtoInicial.sku,
        codigo_barras: produtoInicial.codigo_barras || '',
        descricao: produtoInicial.descricao || '',
        unidade_medida: (produtoInicial.unidade_medida || 'UN').toUpperCase(),
        preco_custo: toNumber(produtoInicial.preco_custo),
        preco_venda: toNumber(produtoInicial.preco_venda),
        estoque_minimo: toNumber(produtoInicial.estoque_minimo, 5),
        fornecedor_id: produtoInicial.fornecedor_id || null,
      });
    } else {
      reset({
        nome: '',
        sku: '',
        codigo_barras: '',
        descricao: '',
        unidade_medida: 'UN',
        preco_custo: 0,
        preco_venda: 0,
        estoque_minimo: 5,
        fornecedor_id: null,
      });
    }
  }, [produtoInicial, reset, isOpen]);

  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setSubmitError(null);
    }
  }, [isOpen]);

  const handleFormSubmit = async (data: ProdutoFormData) => {
    setSubmitError(null);
    try {
      await onSubmit({
        ...data,
        fornecedor_id: data.fornecedor_id ? Number(data.fornecedor_id) : null,
      });
      onClose();
    } catch (err: unknown) {
      const parsed = parseApiError(err, 'Erro ao salvar produto. Verifique os dados informados.');
      setSubmitError(parsed.message);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={produtoInicial ? `Editar Produto #${produtoInicial.id}` : 'Cadastrar Novo Produto'}
      description="Preencha os dados do item para manter seu estoque e preços atualizados."
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <FormErrorAlert error={submitError} onDismiss={() => setSubmitError(null)} />

        {produtoInicial && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EDF1F6] dark:bg-white/10 text-xs font-semibold text-[#002B5B] dark:text-white border border-[#002B5B]/10 dark:border-white/10">
              <Hash className="w-3.5 h-3.5 text-[#427D9D] dark:text-sky-400" />
              ID: <span className="font-mono font-bold">#{produtoInicial.id}</span>
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Nome do Produto *"
            placeholder="Ex: Mouse Sem Fio Logitech"
            leftIcon={<Package className="w-4 h-4" />}
            error={errors.nome?.message}
            {...register('nome')}
          />

          <Input
            label="SKU / Código Interno *"
            placeholder="Ex: SKU-LOGI-01"
            leftIcon={<Hash className="w-4 h-4" />}
            error={errors.sku?.message}
            {...register('sku')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Código de Barras"
            placeholder="789..."
            leftIcon={<Barcode className="w-4 h-4" />}
            error={errors.codigo_barras?.message}
            {...register('codigo_barras')}
          />

          <Select
            label="Unidade de Medida *"
            options={[...UNIDADES_MEDIDA]}
            error={errors.unidade_medida?.message}
            {...register('unidade_medida')}
          />

          <Input
            label="Estoque Mínimo *"
            type="number"
            step="1"
            error={errors.estoque_minimo?.message}
            {...register('estoque_minimo')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Preço de Custo (R$) *"
            type="number"
            step="0.01"
            leftIcon={<DollarSign className="w-4 h-4" />}
            error={errors.preco_custo?.message}
            {...register('preco_custo')}
          />

          <Input
            label="Preço de Venda (R$) *"
            type="number"
            step="0.01"
            leftIcon={<DollarSign className="w-4 h-4 text-[#2F9E6D] dark:text-emerald-400" />}
            error={errors.preco_venda?.message}
            {...register('preco_venda')}
          />
        </div>

        <Input
          label="Descrição Detalhada"
          placeholder="Especificações técnicas, modelo, garantia..."
          error={errors.descricao?.message}
          {...register('descricao')}
        />

        {/* Alerta de erro junto ao rodapé */}
        <FormErrorAlert error={submitError} onDismiss={() => setSubmitError(null)} />

        <div className="flex justify-end gap-3 pt-4 border-t border-[#002B5B]/8 dark:border-white/10">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>
            {produtoInicial ? 'Salvar Alterações' : 'Cadastrar Produto'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
