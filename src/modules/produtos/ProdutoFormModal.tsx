import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Produto, ProdutoPayload } from '../../types/produto';
import { toNumber } from '../../utils/formatters';
import { Package, DollarSign, Barcode, Hash } from 'lucide-react';

const produtoSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  sku: z.string().min(2, 'SKU é obrigatório'),
  codigo_barras: z.string().optional(),
  descricao: z.string().optional(),
  unidade_medida: z.string().min(1, 'Unidade de medida obrigatória'),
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
      unidade_medida: 'un',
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
        unidade_medida: produtoInicial.unidade_medida || 'un',
        preco_custo: toNumber(produtoInicial.preco_custo),
        preco_venda: toNumber(produtoInicial.preco_venda),
        estoque_minimo: toNumber(produtoInicial.estoque_minimo, 5),
        fornecedor_id: produtoInicial.fornecedor_id || null,
      });
    } else {
      reset({
        nome: '',
        sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
        codigo_barras: '',
        descricao: '',
        unidade_medida: 'un',
        preco_custo: 0,
        preco_venda: 0,
        estoque_minimo: 5,
        fornecedor_id: null,
      });
    }
  }, [produtoInicial, reset, isOpen]);

  const handleFormSubmit = async (data: ProdutoFormData) => {
    await onSubmit({
      ...data,
      fornecedor_id: data.fornecedor_id ? Number(data.fornecedor_id) : null,
    });
    onClose();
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
        {produtoInicial && (
          <div className="flex items-center justify-between p-3 bg-[#EDF1F6]/70 dark:bg-white/5 rounded-xl border border-[#002B5B]/10 dark:border-white/10 text-xs">
            <span className="text-[#5E6878] dark:text-[#9BBEC8] font-medium flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-[#002B5B] dark:text-white" />
              Identificador Único do Produto (ID):
            </span>
            <span className="font-mono font-bold text-[#002B5B] dark:text-white px-2.5 py-0.5 bg-white dark:bg-[#001C3E] rounded-lg border border-[#002B5B]/15 dark:border-white/15 shadow-sm">
              #{produtoInicial.id}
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

          <Input
            label="Unidade de Medida *"
            placeholder="Ex: un, kg, cx"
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
