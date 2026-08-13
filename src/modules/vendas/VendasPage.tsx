import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { vendaService } from '../../services/vendaService';
import { Venda } from '../../types/venda';
import { formatMoney, toNumber } from '../../utils/formatters';
import { NovaVendaModal } from './NovaVendaModal';
import { DetalhesVendaModal } from './DetalhesVendaModal';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ShoppingCart, Plus, RefreshCw, FileText } from 'lucide-react';

export const VendasPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isNovaVendaOpen, setIsNovaVendaOpen] = useState(false);
  const [selectedVenda, setSelectedVenda] = useState<Venda | null>(null);
  const [isDetalhesOpen, setIsDetalhesOpen] = useState(false);

  const { data: vendas = [], isLoading, refetch } = useQuery({
    queryKey: ['vendas'],
    queryFn: () => vendaService.listar(),
  });

  const handleOpenDetalhes = (venda: Venda) => {
    setSelectedVenda(venda);
    setIsDetalhesOpen(true);
  };

  const statusBadges = {
    concluida: <Badge variant="success">Concluída</Badge>,
    prospecto: <Badge variant="warning">Em Aberto</Badge>,
    cancelada: <Badge variant="danger">Cancelada</Badge>,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#002B5B] tracking-tight flex items-center gap-2">
            <ShoppingCart className="w-7 h-7 text-[#002B5B]" />
            Emissão & Histórico de Vendas (PDV)
          </h1>
          <p className="text-sm text-[#5E6878] mt-1">
            Consulte transações comerciais, acople pagamentos e emita novas vendas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="md" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsNovaVendaOpen(true)}
          >
            Emitir Nova Venda
          </Button>
        </div>
      </div>

      {/* Tabela de Vendas */}
      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#EDF1F6] text-[#002B5B] border-b border-[#002B5B]/10 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Nº Venda</th>
                <th className="py-3.5 px-4">Data</th>
                <th className="py-3.5 px-4">Bruto</th>
                <th className="py-3.5 px-4">Desconto</th>
                <th className="py-3.5 px-4">Valor Líquido</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#002B5B]/8 bg-white">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5E6878]">
                    Carregando vendas...
                  </td>
                </tr>
              ) : vendas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5E6878]">
                    Nenhuma venda realizada ainda. Clique em "Emitir Nova Venda".
                  </td>
                </tr>
              ) : (
                vendas.map((venda) => (
                  <tr key={venda.id} className="hover:bg-[#F4F7FA] transition-colors">
                    <td className="py-3.5 px-4 font-bold text-[#002B5B] mono">
                      #{venda.numero_venda || venda.id}
                    </td>
                    <td className="py-3.5 px-4 text-[#5E6878] text-xs">
                      {new Date(venda.data_venda).toLocaleString('pt-BR')}
                    </td>
                    <td className="py-3.5 px-4 num-tabular text-[#5E6878]">
                      R$ {formatMoney(venda.valor_sem_desconto)}
                    </td>
                    <td className="py-3.5 px-4 num-tabular text-[#427D9D] font-medium">
                      {toNumber(venda.percentual_desconto)}%
                    </td>
                    <td className="py-3.5 px-4 num-tabular font-extrabold text-[#002B5B]">
                      R$ {formatMoney(venda.valor_liquido)}
                    </td>
                    <td className="py-3.5 px-4">{statusBadges[venda.status] || <Badge>{venda.status}</Badge>}</td>
                    <td className="py-3.5 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<FileText className="w-3.5 h-3.5" />}
                        onClick={() => handleOpenDetalhes(venda)}
                      >
                        Detalhes
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Nova Venda PDV */}
      <NovaVendaModal
        isOpen={isNovaVendaOpen}
        onClose={() => setIsNovaVendaOpen(false)}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['vendas'] })}
      />

      {/* Modal Detalhes da Venda Completo */}
      <DetalhesVendaModal
        isOpen={isDetalhesOpen}
        onClose={() => setIsDetalhesOpen(false)}
        venda={selectedVenda}
      />
    </div>
  );
};
