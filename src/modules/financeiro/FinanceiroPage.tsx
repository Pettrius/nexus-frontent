import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { financeiroService } from '../../services/financeiroService';
import { toNumber } from '../../utils/formatters';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { DollarSign, CreditCard, Layers } from 'lucide-react';

export const FinanceiroPage: React.FC = () => {
  const { data: formas = [] } = useQuery({
    queryKey: ['formasPagamento'],
    queryFn: () => financeiroService.listarFormasPagamento(),
  });

  const { data: categorias = [] } = useQuery({
    queryKey: ['categoriasFinanceiras'],
    queryFn: () => financeiroService.listarCategorias(),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#002B5B] tracking-tight flex items-center gap-2">
          <DollarSign className="w-7 h-7 text-[#002B5B]" />
          Módulo Financeiro
        </h1>
        <p className="text-sm text-[#5E6878] mt-1">
          Formas de pagamento ativas e plano de contas/categorias financeiras.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Formas de Pagamento */}
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#002B5B]/8">
            <CreditCard className="w-5 h-5 text-[#427D9D]" />
            <h3 className="font-bold text-[#002B5B] text-base">Formas de Pagamento</h3>
          </div>

          <div className="space-y-2">
            {formas.length === 0 ? (
              <p className="text-xs text-[#5E6878]">Nenhuma forma cadastrada.</p>
            ) : (
              formas.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between p-3 bg-[#F4F7FA] rounded-xl border border-[#002B5B]/5 text-xs"
                >
                  <span className="font-bold text-[#002B5B]">{f.nome}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[#5E6878]">Taxa: {toNumber(f.taxa_percentual)}%</span>
                    <Badge variant="info">{f.dias_recebimento} dias</Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Categorias Financeiras */}
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#002B5B]/8">
            <Layers className="w-5 h-5 text-[#2F9E6D]" />
            <h3 className="font-bold text-[#002B5B] text-base">Categorias & Centros de Custo</h3>
          </div>

          <div className="space-y-2">
            {categorias.length === 0 ? (
              <p className="text-xs text-[#5E6878]">Nenhuma categoria cadastrada.</p>
            ) : (
              categorias.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3 bg-[#F4F7FA] rounded-xl border border-[#002B5B]/5 text-xs"
                >
                  <div>
                    <span className="font-bold text-[#002B5B] block">{c.nome}</span>
                    {c.descricao && <span className="text-[#5E6878]">{c.descricao}</span>}
                  </div>
                  <Badge variant={c.tipo === 'receita' ? 'success' : 'danger'}>
                    {c.tipo}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
