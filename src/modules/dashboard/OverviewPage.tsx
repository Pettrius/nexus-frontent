import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { vendaService } from '../../services/vendaService';
import { produtoService } from '../../services/produtoService';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { formatMoney, toNumber } from '../../utils/formatters';
import {
  DollarSign,
  ShoppingCart,
  Package,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const OverviewPage: React.FC = () => {
  const navigate = useNavigate();

  const { data: vendas = [] } = useQuery({
    queryKey: ['vendas'],
    queryFn: () => vendaService.listar(),
  });

  const { data: produtos = [] } = useQuery({
    queryKey: ['produtos'],
    queryFn: () => produtoService.listar(),
  });

  const totalFaturamento = vendas.reduce((acc, v) => acc + toNumber(v.valor_liquido), 0);
  const totalVendasConcluidas = vendas.filter((v) => v.status === 'concluida').length;
  const produtosCriticos = produtos.filter((p) => (toNumber(p.saldo_atual ?? p.estoque_atual) <= toNumber(p.estoque_minimo)));

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#002B5B] to-[#427D9D] text-white p-6 sm:p-8 rounded-3xl shadow-lg relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2 relative z-10">
          <Badge variant="info" className="bg-white/20 text-white border border-white/20 mb-1">
            Plataforma ERP Multi-Tenant Ativa
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Visão Geral das Operações Comercial & IA
          </h1>
          <p className="text-sm text-white/80 max-w-xl">
            Acompanhe o faturamento em tempo real, produtos com estoque crítico e obtenha previsões preditivas do assistente virtual.
          </p>
        </div>

        <Button
          variant="secondary"
          size="lg"
          className="bg-white text-[#002B5B] hover:bg-white/90 font-bold shrink-0 shadow-md"
          leftIcon={<Sparkles className="w-4 h-4 text-[#427D9D]" />}
          onClick={() => navigate('/ai')}
        >
          Consultar Assistente IA
        </Button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <Card padding="md" className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5E6878] uppercase tracking-wider">
              Faturamento Acumulado
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#E4F4EC] text-[#2F9E6D] flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-[#002B5B] num-tabular">
            R$ {formatMoney(totalFaturamento)}
          </p>
          <div className="flex items-center gap-1 text-xs text-[#2F9E6D] font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+12.4% este mês</span>
          </div>
        </Card>

        {/* KPI 2 */}
        <Card padding="md" className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5E6878] uppercase tracking-wider">
              Vendas Concluídas
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#ECF3F6] text-[#427D9D] flex items-center justify-center">
              <ShoppingCart className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-[#002B5B] num-tabular">
            {totalVendasConcluidas}
          </p>
          <span className="text-xs text-[#5E6878]">Total de transações emitidas</span>
        </Card>

        {/* KPI 3 */}
        <Card padding="md" className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5E6878] uppercase tracking-wider">
              Catálogo de Produtos
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#E9EDF2] text-[#002B5B] flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-[#002B5B] num-tabular">
            {produtos.length} SKUs
          </p>
          <span className="text-xs text-[#5E6878]">Itens cadastrados no sistema</span>
        </Card>

        {/* KPI 4 */}
        <Card padding="md" className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5E6878] uppercase tracking-wider">
              Estoque Crítico
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#FBE6E6] text-[#C63B3B] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-[#C63B3B] num-tabular">
            {produtosCriticos.length} Itens
          </p>
          <span className="text-xs text-[#C63B3B] font-medium">Requerem reposição imediata</span>
        </Card>
      </div>

      {/* Main Content Grid: Recent Sales & Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Ultimas Vendas */}
        <div className="lg:col-span-7">
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#002B5B]/8">
              <h3 className="font-bold text-[#002B5B] text-base">Últimas Transações de Venda</h3>
              <Button variant="ghost" size="sm" onClick={() => navigate('/vendas')} rightIcon={<ArrowUpRight className="w-3.5 h-3.5" />}>
                Ver Todas
              </Button>
            </div>

            <div className="space-y-2">
              {vendas.slice(0, 5).map((venda) => (
                <div
                  key={venda.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#F4F7FA] border border-[#002B5B]/5"
                >
                  <div className="flex flex-col">
                    <span className="font-bold text-[#002B5B] text-sm">
                      Venda #{venda.numero_venda || venda.id}
                    </span>
                    <span className="text-xs text-[#5E6878]">
                      {new Date(venda.data_venda).toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-[#002B5B] text-sm block num-tabular">
                      R$ {formatMoney(venda.valor_liquido)}
                    </span>
                    <Badge variant={venda.status === 'concluida' ? 'success' : 'warning'}>
                      {venda.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Alertas de Estoque Crítico */}
        <div className="lg:col-span-5">
          <Card padding="lg" className="space-y-4 border border-[#C63B3B]/20">
            <div className="flex items-center justify-between pb-3 border-b border-[#002B5B]/8">
              <h3 className="font-bold text-[#C63B3B] text-base flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[#C63B3B]" /> Alertas de Desabastecimento
              </h3>
              <Button variant="ghost" size="sm" onClick={() => navigate('/produtos')}>
                Ir ao Estoque
              </Button>
            </div>

            <div className="space-y-2">
              {produtosCriticos.length === 0 ? (
                <p className="text-xs text-[#5E6878] py-4 text-center">Nenhum alerta. Estoque saudável.</p>
              ) : (
                produtosCriticos.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-[#FBE6E6]/60 border border-[#C63B3B]/20 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#002B5B] block">{p.nome}</span>
                      <span className="text-[#5E6878] mono">{p.sku}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-[#C63B3B] block">
                        Saldo: {toNumber(p.saldo_atual ?? p.estoque_atual)} {p.unidade_medida}
                      </span>
                      <span className="text-[#5E6878]">Mín: {toNumber(p.estoque_minimo)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
