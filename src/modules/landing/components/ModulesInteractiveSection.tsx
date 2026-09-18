import React, { useState } from 'react';
import { 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Package, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  Search,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  Receipt,
  FileText,
  Calendar,
  Layers,
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  Settings
} from 'lucide-react';

export const ModulesInteractiveSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'estoque' | 'vendas' | 'financeiro' | 'pessoas'>('estoque');

  return (
    <section 
      id="modulos" 
      className="py-20 sm:py-28 bg-white dark:bg-[#001C3E] text-[#002B5B] dark:text-white transition-colors duration-300 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* SECTION HEADER */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#002B5B]/5 dark:bg-white/10 text-[#002B5B] dark:text-[#9BBEC8] text-xs font-black uppercase tracking-widest border border-[#002B5B]/10 dark:border-white/10">
            <Layers className="w-3.5 h-3.5 text-[#00C2FF]" />
            Módulos da Operação IntelliData
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#002B5B] dark:text-white">
            Telas e dados reais do sistema, <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00C2FF] to-[#427D9D]">
              desenhados para o dia a dia da sua empresa.
            </span>
          </h2>

          <p className="text-base sm:text-lg text-[#5E6878] dark:text-slate-300 font-normal leading-relaxed">
            Navegue pelos 4 pilares operacionais abaixo e confira a interface real que a sua equipe utilizará:
          </p>
        </div>

        {/* COMPONENTE DE ALTERNO (TAB SWITCHER) */}
        <div className="flex justify-center">
          <div className="p-1.5 rounded-2xl bg-[#F4F7FA] dark:bg-[#001528] border border-[#002B5B]/10 dark:border-white/10 flex flex-wrap gap-2 shadow-inner">
            
            {/* Aba 1: Estoque */}
            <button
              type="button"
              onClick={() => setActiveTab('estoque')}
              className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all cursor-pointer ${
                activeTab === 'estoque'
                  ? 'bg-white dark:bg-[#00244D] text-[#002B5B] dark:text-white shadow-md border border-[#002B5B]/10 dark:border-white/15 scale-102'
                  : 'text-[#5E6878] dark:text-slate-400 hover:text-[#002B5B] dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5'
              }`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                activeTab === 'estoque' ? 'bg-gradient-to-tr from-amber-500 to-orange-600 text-white' : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300'
              }`}>
                <Package className="w-4 h-4" />
              </div>
              <span>Produtos &amp; Estoque</span>
            </button>

            {/* Aba 2: Vendas */}
            <button
              type="button"
              onClick={() => setActiveTab('vendas')}
              className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all cursor-pointer ${
                activeTab === 'vendas'
                  ? 'bg-white dark:bg-[#00244D] text-[#002B5B] dark:text-white shadow-md border border-[#002B5B]/10 dark:border-white/15 scale-102'
                  : 'text-[#5E6878] dark:text-slate-400 hover:text-[#002B5B] dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5'
              }`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                activeTab === 'vendas' ? 'bg-gradient-to-tr from-sky-500 to-blue-600 text-white' : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300'
              }`}>
                <ShoppingCart className="w-4 h-4" />
              </div>
              <span>Vendas (PDV)</span>
            </button>

            {/* Aba 3: Financeiro */}
            <button
              type="button"
              onClick={() => setActiveTab('financeiro')}
              className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all cursor-pointer ${
                activeTab === 'financeiro'
                  ? 'bg-white dark:bg-[#00244D] text-[#002B5B] dark:text-white shadow-md border border-[#002B5B]/10 dark:border-white/15 scale-102'
                  : 'text-[#5E6878] dark:text-slate-400 hover:text-[#002B5B] dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5'
              }`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                activeTab === 'financeiro' ? 'bg-gradient-to-tr from-emerald-500 to-teal-600 text-white' : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300'
              }`}>
                <DollarSign className="w-4 h-4" />
              </div>
              <span>Financeiro &amp; Títulos</span>
            </button>

            {/* Aba 4: Pessoas */}
            <button
              type="button"
              onClick={() => setActiveTab('pessoas')}
              className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all cursor-pointer ${
                activeTab === 'pessoas'
                  ? 'bg-white dark:bg-[#00244D] text-[#002B5B] dark:text-white shadow-md border border-[#002B5B]/10 dark:border-white/15 scale-102'
                  : 'text-[#5E6878] dark:text-slate-400 hover:text-[#002B5B] dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5'
              }`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                activeTab === 'pessoas' ? 'bg-gradient-to-tr from-indigo-500 to-purple-600 text-white' : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300'
              }`}>
                <Users className="w-4 h-4" />
              </div>
              <span>Pessoas &amp; Clientes</span>
            </button>

          </div>
        </div>

        {/* CONTAINER DO MÓDULO SELECIONADO */}
        <div className="p-6 sm:p-10 rounded-3xl bg-[#F4F7FA] dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/10 shadow-xl transition-all duration-300">
          
          {/* ========================================================
              TAB 1: PRODUTOS & ESTOQUE (ProdutosPage Real)
              ======================================================== */}
          {activeTab === 'estoque' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Esquerda: Explicação */}
              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-3">
                  <span className="text-[11px] font-extrabold uppercase px-3 py-1 rounded-full text-amber-600 bg-amber-500/10 border border-amber-500/20">
                    Controle &amp; Reposição de Estoque
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-[#002B5B] dark:text-white tracking-tight">
                    Gestão de Produtos &amp; Movimentação de Estoque
                  </h3>
                  <p className="text-sm text-[#5E6878] dark:text-slate-300 leading-relaxed">
                    Acompanhamento rigoroso de saldo atual, estoque mínimo e código de barras. O sistema dispara alertas automáticos de <strong>Estoque Crítico</strong> sempre que um item atinge o nível de reposição.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium">
                      <strong>Cadastro Completo:</strong> Nome, SKU, Código de Barras (EAN-13), Preço de Custo e Preço de Venda.
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium">
                      <strong>Estoque Crítico com Ícone de Atenção:</strong> Indicação visual instantânea para compras prioritárias.
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium">
                      <strong>Movimentação de Entrada e Saída:</strong> Histórico de motivos (compras, ajustes, perdas, devoluções).
                    </span>
                  </div>
                </div>
              </div>

              {/* Direita: Tabela Real do ProdutosPage */}
              <div className="lg:col-span-7 bg-white dark:bg-[#001528] rounded-2xl border border-slate-200 dark:border-white/10 p-5 shadow-lg space-y-4">
                {/* Barra de Ações Real */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/10">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      readOnly
                      value="Notebook Dell"
                      className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-semibold text-[#002B5B] dark:text-white"
                      placeholder="Buscar por nome, SKU ou código de barras..."
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="px-3 py-2 rounded-xl bg-[#002B5B] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm">
                      <Plus className="w-3.5 h-3.5" />
                      <span>Novo Produto</span>
                    </button>
                    <button className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-[#002B5B] dark:text-white font-bold text-xs">
                      Movimentar
                    </button>
                  </div>
                </div>

                {/* Tabela Real de Produtos */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-white/10 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                        <th className="pb-2">Produto</th>
                        <th className="pb-2">Cód. Barras</th>
                        <th className="pb-2">Custo</th>
                        <th className="pb-2">Venda</th>
                        <th className="pb-2">Estoque / Mín</th>
                        <th className="pb-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-medium">
                      <tr>
                        <td className="py-2.5">
                          <div className="font-bold text-[#002B5B] dark:text-white">Notebook Dell Inspiron 15</div>
                          <div className="text-[10px] text-slate-400 font-mono">SKU: DELL-INSP-15</div>
                        </td>
                        <td className="py-2.5 font-mono text-slate-500">7891234567890</td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">R$ 2.450,00</td>
                        <td className="py-2.5 font-bold text-emerald-600 dark:text-emerald-400">R$ 3.890,00</td>
                        <td className="py-2.5 font-bold text-[#002B5B] dark:text-white">14 un. <span className="text-[10px] text-slate-400 font-normal">(Mín: 5)</span></td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">Ativo</span>
                        </td>
                      </tr>
                      <tr className="bg-rose-500/5">
                        <td className="py-2.5">
                          <div className="font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-rose-500" /> Mouse Logitech M280
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">SKU: LOG-M280</div>
                        </td>
                        <td className="py-2.5 font-mono text-slate-500">7898765432109</td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">R$ 48,00</td>
                        <td className="py-2.5 font-bold text-emerald-600 dark:text-emerald-400">R$ 89,90</td>
                        <td className="py-2.5 font-black text-rose-600">2 un. <span className="text-[10px] font-normal text-rose-400">(Mín: 10)</span></td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold text-[10px]">Estoque Crítico</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5">
                          <div className="font-bold text-[#002B5B] dark:text-white">Teclado Mecânico RGB</div>
                          <div className="text-[10px] text-slate-400 font-mono">SKU: KB-RED-K552</div>
                        </td>
                        <td className="py-2.5 font-mono text-slate-500">7896543210987</td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">R$ 115,00</td>
                        <td className="py-2.5 font-bold text-emerald-600 dark:text-emerald-400">R$ 219,00</td>
                        <td className="py-2.5 font-bold text-[#002B5B] dark:text-white">8 un. <span className="text-[10px] text-slate-400 font-normal">(Mín: 5)</span></td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">Ativo</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <span>Exibindo 3 de 200 produtos cadastrados</span>
                  <span className="text-[#00C2FF] font-bold">Módulo de Estoque Ativo</span>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              TAB 2: VENDAS & PDV (VendasPage Real)
              ======================================================== */}
          {activeTab === 'vendas' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Esquerda: Explicação */}
              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-3">
                  <span className="text-[11px] font-extrabold uppercase px-3 py-1 rounded-full text-sky-600 bg-sky-500/10 border border-sky-500/20">
                    Frente de Caixa &amp; Gestão de Pedidos
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-[#002B5B] dark:text-white tracking-tight">
                    Vendas no Balcão (PDV) com Múltiplos Pagamentos
                  </h3>
                  <p className="text-sm text-[#5E6878] dark:text-slate-300 leading-relaxed">
                    Agilidade total na finalização de vendas: suporte a PIX com QR Code dinâmico, cartões de crédito/débito e dinheiro, com impressão térmica imediata do comprovante.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium">
                      <strong>Venda Rápida:</strong> Associação a clientes cadastrados ou venda avulsa para Consumidor Final.
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium">
                      <strong>Recibo de Impressão Térmica:</strong> Detalhamento de itens, valores unitários e formas de pagamento.
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium">
                      <strong>Cancelamento &amp; Estorno Seguro:</strong> Devolução de itens ao estoque com total rastreabilidade.
                    </span>
                  </div>
                </div>
              </div>

              {/* Direita: Tabela Real do VendasPage & Recibo */}
              <div className="lg:col-span-7 bg-white dark:bg-[#001528] rounded-2xl border border-slate-200 dark:border-white/10 p-5 shadow-lg space-y-4">
                {/* Barra de Ações Real */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#002B5B] dark:text-white">Filtro:</span>
                    <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 font-medium">
                      Todas as Vendas
                    </span>
                  </div>
                  <button className="px-3 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nova Venda (PDV)</span>
                  </button>
                </div>

                {/* Tabela Real de Vendas */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-white/10 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                        <th className="pb-2">Venda #</th>
                        <th className="pb-2">Cliente</th>
                        <th className="pb-2">Data</th>
                        <th className="pb-2">Pagamento</th>
                        <th className="pb-2">Valor Líquido</th>
                        <th className="pb-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-medium">
                      <tr>
                        <td className="py-2.5 font-bold text-[#002B5B] dark:text-white">#1042</td>
                        <td className="py-2.5 font-bold">João Victor Faria</td>
                        <td className="py-2.5 text-slate-500">18/09/2026</td>
                        <td className="py-2.5 text-sky-600 dark:text-sky-400 font-bold">PIX Dinâmico</td>
                        <td className="py-2.5 font-black text-emerald-600 dark:text-emerald-400">R$ 789,90</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">Concluída</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-bold text-[#002B5B] dark:text-white">#1041</td>
                        <td className="py-2.5 text-slate-500">Consumidor Final</td>
                        <td className="py-2.5 text-slate-500">18/09/2026</td>
                        <td className="py-2.5 text-indigo-600 font-bold">Cartão Crédito 3x</td>
                        <td className="py-2.5 font-black text-emerald-600 dark:text-emerald-400">R$ 1.450,00</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">Concluída</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-bold text-[#002B5B] dark:text-white">#1040</td>
                        <td className="py-2.5 font-bold">Maria Fernanda Santos</td>
                        <td className="py-2.5 text-slate-500">17/09/2026</td>
                        <td className="py-2.5 text-slate-500 font-bold">Dinheiro</td>
                        <td className="py-2.5 font-bold text-slate-400 line-through">R$ 320,00</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold text-[10px]">Cancelada</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Recibo de Venda Térmico Visualizador */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-[#00C2FF]" />
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      Recibo Térmico de Venda #1042 gerado e pronto para impressão.
                    </span>
                  </div>
                  <span className="font-bold text-emerald-600">✓ Pago via PIX</span>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              TAB 3: FINANCEIRO & TÍTULOS (FinanceiroPage Real)
              ======================================================== */}
          {activeTab === 'financeiro' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Esquerda: Explicação */}
              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-3">
                  <span className="text-[11px] font-extrabold uppercase px-3 py-1 rounded-full text-emerald-600 bg-emerald-500/10 border border-emerald-500/20">
                    Contas a Pagar, Receber &amp; Liquidez
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-[#002B5B] dark:text-white tracking-tight">
                    Gestão Financeira &amp; Controle de Títulos
                  </h3>
                  <p className="text-sm text-[#5E6878] dark:text-slate-300 leading-relaxed">
                    Fluxo financeiro transparente com categorização de despesas e receitas, controle de vencimentos e baixa rápida de pagamentos.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium">
                      <strong>Contas a Pagar &amp; Receber:</strong> Gestão de títulos vinculados a fornecedores ou clientes.
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium">
                      <strong>Categorias &amp; Centros de Custos:</strong> Separação entre custos operacionais, vendas e infraestrutura.
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium">
                      <strong>Status em Tempo Real:</strong> Alerta imediato de títulos <code>Vencidos</code>, <code>Pendentes</code> e <code>Pagos</code>.
                    </span>
                  </div>
                </div>
              </div>

              {/* Direita: Tabela Real do FinanceiroPage */}
              <div className="lg:col-span-7 bg-white dark:bg-[#001528] rounded-2xl border border-slate-200 dark:border-white/10 p-5 shadow-lg space-y-4">
                
                {/* 3 KPIs Reais do Topo do Financeiro */}
                <div className="grid grid-cols-3 gap-2 pb-2">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold block">A Receber</span>
                    <span className="text-sm font-black text-emerald-600">R$ 94.200,00</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-center">
                    <span className="text-[10px] text-rose-700 dark:text-rose-300 font-bold block">A Pagar</span>
                    <span className="text-sm font-black text-rose-600">R$ 61.500,00</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-center">
                    <span className="text-[10px] text-sky-700 dark:text-sky-300 font-bold block">Saldo Projetado</span>
                    <span className="text-sm font-black text-sky-600">R$ 32.700,00</span>
                  </div>
                </div>

                {/* Tabela Real de Títulos */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-white/10 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                        <th className="pb-2">Descrição</th>
                        <th className="pb-2">Pessoa / Parceiro</th>
                        <th className="pb-2">Categoria</th>
                        <th className="pb-2">Vencimento</th>
                        <th className="pb-2">Valor</th>
                        <th className="pb-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-medium">
                      <tr>
                        <td className="py-2.5 font-bold text-[#002B5B] dark:text-white">Recebimento Fatura #1042</td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">João Victor Faria</td>
                        <td className="py-2.5 text-slate-400 text-[10px]">Vendas</td>
                        <td className="py-2.5 text-slate-500">25/09/2026</td>
                        <td className="py-2.5 font-black text-emerald-600">R$ 789,90</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 font-bold text-[10px]">Pendente</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-bold text-[#002B5B] dark:text-white">Aluguel Galpão Operacional</td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">Imobiliária Central</td>
                        <td className="py-2.5 text-slate-400 text-[10px]">Infraestrutura</td>
                        <td className="py-2.5 text-slate-500">10/09/2026</td>
                        <td className="py-2.5 font-black text-slate-600 dark:text-slate-300">R$ 4.500,00</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-bold text-[10px]">Pago</span>
                        </td>
                      </tr>
                      <tr className="bg-rose-500/5">
                        <td className="py-2.5 font-bold text-rose-600">Fornecedor Dell Computadores</td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">Dell Brasil LTDA</td>
                        <td className="py-2.5 text-slate-400 text-[10px]">Fornecedores</td>
                        <td className="py-2.5 text-rose-500 font-bold">15/09/2026</td>
                        <td className="py-2.5 font-black text-rose-600">R$ 12.800,00</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-600 font-bold text-[10px]">Vencido</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <span>Conciliação financeira sincronizada</span>
                  <span className="text-emerald-500 font-bold">DRE Gerencial Atualizado</span>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              TAB 4: PESSOAS & CLIENTES (PessoasPage Real)
              ======================================================== */}
          {activeTab === 'pessoas' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Esquerda: Explicação */}
              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-3">
                  <span className="text-[11px] font-extrabold uppercase px-3 py-1 rounded-full text-indigo-600 bg-indigo-500/10 border border-indigo-500/20">
                    Clientes, Fornecedores &amp; Equipe
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-[#002B5B] dark:text-white tracking-tight">
                    Cadastro Unificado de Pessoas &amp; Permissões
                  </h3>
                  <p className="text-sm text-[#5E6878] dark:text-slate-300 leading-relaxed">
                    Base centralizada com CPF/CNPJ validados, canais de contato e atribuição de múltiplos papéis por cadastro (Cliente, Fornecedor ou Funcionário).
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium">
                      <strong>Múltiplos Papéis:</strong> Uma mesma pessoa física ou jurídica pode atuar como cliente e fornecedor.
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium">
                      <strong>Segurança de Dados:</strong> Controle de perfis operacionais e total conformidade com a LGPD.
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium">
                      <strong>Histórico Comercial Vinculado:</strong> Todas as compras e títulos financeiros centralizados na ficha do parceiro.
                    </span>
                  </div>
                </div>
              </div>

              {/* Direita: Tabela Real do PessoasPage */}
              <div className="lg:col-span-7 bg-white dark:bg-[#001528] rounded-2xl border border-slate-200 dark:border-white/10 p-5 shadow-lg space-y-4">
                {/* Barra de Ações Real */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
                  <div className="relative flex-1 max-w-xs">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      readOnly
                      value="João Victor"
                      className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-semibold text-[#002B5B] dark:text-white"
                      placeholder="Buscar por nome, CPF/CNPJ..."
                    />
                  </div>
                  <button className="px-3 py-2 rounded-xl bg-[#002B5B] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nova Pessoa</span>
                  </button>
                </div>

                {/* Tabela Real de Pessoas */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-white/10 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                        <th className="pb-2">Nome</th>
                        <th className="pb-2">CPF / CNPJ</th>
                        <th className="pb-2">E-mail</th>
                        <th className="pb-2">Telefone</th>
                        <th className="pb-2">Papéis</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-medium">
                      <tr>
                        <td className="py-2.5 font-bold text-[#002B5B] dark:text-white">João Victor Faria</td>
                        <td className="py-2.5 font-mono text-slate-500">123.456.789-00</td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">joao@empresa.com</td>
                        <td className="py-2.5 text-slate-500">(11) 98765-4321</td>
                        <td className="py-2.5 flex items-center gap-1">
                          <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold text-[10px]">Cliente</span>
                          <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold text-[10px]">Funcionário</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-bold text-[#002B5B] dark:text-white">Dell Computadores Brasil</td>
                        <td className="py-2.5 font-mono text-slate-500">72.381.189/0001-25</td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">vendas@dell.com</td>
                        <td className="py-2.5 text-slate-500">(11) 4004-0100</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-bold text-[10px]">Fornecedor</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-bold text-[#002B5B] dark:text-white">Mariana Costa Consultoria</td>
                        <td className="py-2.5 font-mono text-slate-500">45.981.233/0001-90</td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">contato@costa.adv.br</td>
                        <td className="py-2.5 text-slate-500">(21) 3211-8800</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 font-bold text-[10px]">Cliente</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <span>Base de contatos unificada</span>
                  <span className="text-sky-500 font-bold">100% em conformidade com LGPD</span>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </section>
  );
};
