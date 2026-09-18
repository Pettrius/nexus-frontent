import React, { useState } from 'react';
import { 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Package, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  CreditCard, 
  TrendingUp, 
  ShieldCheck, 
  Layers, 
  Calendar, 
  QrCode, 
  Printer, 
  FileText,
  AlertCircle
} from 'lucide-react';

export const ModulesInteractiveSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'financeiro' | 'vendas' | 'pessoas' | 'estoque'>('financeiro');
  const [subView, setSubView] = useState<'visao-geral' | 'telas-detalhes'>('visao-geral');

  const modulesData = {
    financeiro: {
      id: 'financeiro',
      name: 'Financeiro',
      icon: DollarSign,
      color: 'from-emerald-500 to-teal-600',
      tagColor: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      badge: 'DRE & Fluxo Contínuo',
      title: 'Gestão Financeira Completa & Conciliação Bancária',
      description: 'Tenha clareza milimétrica de todas as entradas, saídas e compromissos futuros. Elimine o retrabalho de conciliação bancária e antecipe necessidades de caixa com alertas preditivos.',
      highlights: [
        'Contas a Pagar e Receber com baixas parciais e juros automáticos',
        'DRE Gerencial em tempo real estruturado por centros de custos',
        'Conciliação bancária assistida por IA com leitura de extratos OFX/PDF',
        'Previsão de inadimplência baseada no histórico de pontualidade de clientes',
        'Geração de relatórios executivos em PDF prontos para diretoria',
      ],
      previewKpis: [
        { label: 'Saldo em Caixa Total', value: 'R$ 284.150,00', change: '+14.2%', isPositive: true },
        { label: 'A Receber (Próx. 7 dias)', value: 'R$ 68.400,00', change: '94% adimplente', isPositive: true },
        { label: 'A Pagar (Próx. 7 dias)', value: 'R$ 32.180,00', change: 'Agendado', isPositive: true },
      ],
      mockupItems: [
        { doc: 'NF-e #4891', desc: 'Recebimento de Mercadorias Alpha', valor: 'R$ 14.890,00', status: 'Liquidado', tag: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
        { doc: 'FAT #1029', desc: 'Serviços de Logística e Frete', valor: 'R$ 3.450,00', status: 'Agendado', tag: 'bg-sky-500/15 text-sky-600 dark:text-sky-400' },
        { doc: 'DUP #8821', desc: 'Faturamento Venda Varejo #992', valor: 'R$ 8.920,00', status: 'A Receber', tag: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
      ],
    },
    vendas: {
      id: 'vendas',
      name: 'Vendas (PDV)',
      icon: ShoppingCart,
      color: 'from-sky-500 to-blue-600',
      tagColor: 'text-sky-500 bg-sky-500/10 border-sky-500/20',
      badge: 'Frente de Caixa Ágil',
      title: 'Frente de Caixa (PDV) de Alta Velocidade & Pedidos',
      description: 'Uma experiência de vendas sem travamentos para a sua equipe. Agilidade máxima no balcão, integração direta com leitor de código de barras e confirmação instantânea de PIX.',
      highlights: [
        'Frente de caixa intuitiva com atalhos de teclado para vendas em menos de 10 segundos',
        'Múltiplos meios de pagamento: PIX com QR Code dinâmico, cartões, crediário e dinheiro',
        'Controle de limites de descontos e permissões especiais por operador ou supervisor',
        'Emissão de recibos de venda para impressoras térmicas e envio digital via WhatsApp',
        'Comissões automáticas calculadas por vendedor e categoria de produto',
      ],
      previewKpis: [
        { label: 'Vendas Realizadas Hoje', value: '142 Pedidos', change: '+18.5% no fluxo', isPositive: true },
        { label: 'Faturamento do Dia', value: 'R$ 32.480,00', change: 'Meta diária: 108%', isPositive: true },
        { label: 'Ticket Médio por Venda', value: 'R$ 228,73', change: '+R$ 14,20 vs média', isPositive: true },
      ],
      mockupItems: [
        { doc: 'Venda #1042', desc: '2x Kit Gamer Pro + Teclado RGB', valor: 'R$ 789,90', status: 'PIX Aprovado', tag: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
        { doc: 'Venda #1041', desc: '1x Monitor LED UltraWide 29"', valor: 'R$ 1.450,00', status: 'Cartão 3x', tag: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400' },
        { doc: 'Venda #1040', desc: '5x Suporte Articulado de Mesa', valor: 'R$ 495,00', status: 'Dinheiro', tag: 'bg-slate-500/15 text-slate-600 dark:text-slate-300' },
      ],
    },
    pessoas: {
      id: 'pessoas',
      name: 'Pessoas',
      icon: Users,
      color: 'from-indigo-500 to-purple-600',
      tagColor: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
      badge: 'Clientes, Fornecedores & Time',
      title: 'Gestão 360° de Clientes, Fornecedores e Colaboradores',
      description: 'Mantenha todos os seus contatos corporativos organizados em um único lugar. Conheça os hábitos de compra dos seus clientes, defina limites de crédito e proteja dados com perfis granulares.',
      highlights: [
        'Cadastro unificado com validação inteligente de CPF e CNPJ via Receita Federal',
        'Histórico 360° de cada cliente: todas as compras, pagamentos e notas emitidas',
        'Definição de limite de crédito e bloqueio automático de vendas para inadimplentes',
        'Segmentação de clientes por volume de compras e fidelidade (Curva ABC)',
        'Controle seguro de níveis de acesso por função (vendedor, operador, gerente, admin)',
      ],
      previewKpis: [
        { label: 'Clientes Ativos', value: '1.890 Cadastros', change: '+52 esse mês', isPositive: true },
        { label: 'Índice de Retenção', value: '88.4%', change: '+3.1% fidelidade', isPositive: true },
        { label: 'Score Médio de Crédito', value: '9.4 / 10', change: 'Baixo risco', isPositive: true },
      ],
      mockupItems: [
        { doc: 'CLI #0392', desc: 'Comercial Silva & Filhos LTDA', valor: 'LTV: R$ 84.200', status: 'Cliente Ouro', tag: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
        { doc: 'FOR #0114', desc: 'Distribuidora Tech Brasil S.A.', valor: 'Crédito: R$ 50k', status: 'Fornecedor Ativo', tag: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
        { doc: 'CLI #0841', desc: 'Dra. Mariana Costa e Oliveira', valor: 'LTV: R$ 12.450', status: 'Pontualidade 100%', tag: 'bg-sky-500/15 text-sky-600 dark:text-sky-400' },
      ],
    },
    estoque: {
      id: 'estoque',
      name: 'Estoque',
      icon: Package,
      color: 'from-amber-500 to-orange-600',
      tagColor: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
      badge: 'Controle & Reposição',
      title: 'Controle Multilocais de Estoque & Reposição Preditiva',
      description: 'Evite o prejuízo de mercadorias paradas ou a frustração de clientes por falta de produto. O IntelliData monitora suas curvas de giro e programa ordens de reposição antes do estoque zerar.',
      highlights: [
        'Controle centralizado entre depósitos, filiais e almoxarifados com transferências rastreadas',
        'Ponto de pedido automatizado: aviso em tempo real quando o estoque atinge o nível mínimo',
        'Controle rigoroso de lotes e datas de validade para evitar perdas e vencimentos',
        'Precificação inteligente baseada no custo médio ponderado e margem alvo',
        'Inventário rápido com suporte a conferência física por código de barras',
      ],
      previewKpis: [
        { label: 'Itens em Catálogo', value: '4.320 SKUs', change: '100% catalogados', isPositive: true },
        { label: 'Giro Médio de Estoque', value: '18.2 Dias', change: '-4 dias vs ano ant.', isPositive: true },
        { label: 'Alerta de Reposição', value: '2 Itens', change: 'Ordens sugeridas', isPositive: false },
      ],
      mockupItems: [
        { doc: 'SKU #8831', desc: 'Adaptador USB-C Gigabit Ethernet', valor: '340 un. em estoque', status: 'Estoque Saudável', tag: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
        { doc: 'SKU #4412', desc: 'Rolo Etiqueta Térmica 100x150', valor: '18 un. (Mín: 50)', status: 'Recomprar Hoje', tag: 'bg-rose-500/15 text-rose-600 dark:text-rose-400' },
        { doc: 'SKU #9011', desc: 'Bobina de Papel PDV 80x40', valor: '120 un. em estoque', status: 'Estoque Médio', tag: 'bg-sky-500/15 text-sky-600 dark:text-sky-400' },
      ],
    },
  };

  const current = modulesData[activeTab];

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
            Módulos da Operação
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#002B5B] dark:text-white">
            Toda a engrenagem do seu negócio <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00C2FF] to-[#427D9D]">
              conectada de ponta a ponta.
            </span>
          </h2>

          <p className="text-base sm:text-lg text-[#5E6878] dark:text-slate-300 font-normal leading-relaxed">
            Selecione uma área abaixo para conferir como o IntelliData transforma a rotina operacional da sua empresa:
          </p>
        </div>

        {/* COMPONENTE DE ALTERNO (TAB SWITCHER PRINCIPAL) */}
        <div className="flex justify-center">
          <div className="p-1.5 rounded-2xl bg-[#F4F7FA] dark:bg-[#001528] border border-[#002B5B]/10 dark:border-white/10 flex flex-wrap gap-2 shadow-inner">
            {(['financeiro', 'vendas', 'pessoas', 'estoque'] as const).map((tabKey) => {
              const tab = modulesData[tabKey];
              const Icon = tab.icon;
              const isActive = activeTab === tabKey;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-[#00244D] text-[#002B5B] dark:text-white shadow-md border border-[#002B5B]/10 dark:border-white/15 scale-102'
                      : 'text-[#5E6878] dark:text-slate-400 hover:text-[#002B5B] dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    isActive ? 'bg-gradient-to-tr text-white ' + tab.color : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* DYNAMIC CONTENT CONTAINER (TAB PANEL) */}
        <div className="p-6 sm:p-10 rounded-3xl bg-[#F4F7FA] dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/10 shadow-xl transition-all duration-300">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* LEFT COLUMN: MODULE DETAILS & HIGHLIGHTS */}
            <div className="lg:col-span-6 space-y-6">
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-extrabold uppercase px-3 py-1 rounded-full border ${current.tagColor}`}>
                    {current.badge}
                  </span>
                  <span className="text-xs text-[#5E6878] dark:text-slate-400">Integração Nativa</span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-[#002B5B] dark:text-white tracking-tight">
                  {current.title}
                </h3>

                <p className="text-sm sm:text-base text-[#5E6878] dark:text-slate-300 leading-relaxed">
                  {current.description}
                </p>
              </div>

              {/* Functional Highlights List */}
              <div className="space-y-2.5 pt-2">
                {current.highlights.map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00C2FF] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 font-medium leading-relaxed">
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              {/* Sub-view toggle (Alternar entre Indicadores e Operação Diária) */}
              <div className="pt-4 flex items-center gap-3">
                <span className="text-xs font-bold text-[#5E6878] dark:text-slate-400">Modo de Exibição:</span>
                <div className="inline-flex p-1 rounded-lg bg-white dark:bg-[#001C3E] border border-slate-200 dark:border-white/10 text-xs font-bold">
                  <button
                    onClick={() => setSubView('visao-geral')}
                    className={`px-3 py-1 rounded-md transition-all ${
                      subView === 'visao-geral' 
                        ? 'bg-[#002B5B] text-white dark:bg-[#00C2FF] dark:text-[#001528] shadow-xs' 
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Painel Resumido
                  </button>
                  <button
                    onClick={() => setSubView('telas-detalhes')}
                    className={`px-3 py-1 rounded-md transition-all ${
                      subView === 'telas-detalhes' 
                        ? 'bg-[#002B5B] text-white dark:bg-[#00C2FF] dark:text-[#001528] shadow-xs' 
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Registros Recentes
                  </button>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: INTERACTIVE ERP SCREEN MOCKUP */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-white dark:bg-[#001528] border border-[#002B5B]/10 dark:border-white/15 p-5 sm:p-7 shadow-xl space-y-6">
                
                {/* Mockup Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr text-white flex items-center justify-center font-bold text-xs"
                         style={{ backgroundImage: `linear-gradient(to top right, #002B5B, #00C2FF)` }}>
                      <current.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-black text-[#002B5B] dark:text-white block">
                        IntelliData &gt; {current.name}
                      </span>
                      <span className="text-[10px] text-slate-400">Status: Sincronizado em tempo real</span>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    Online
                  </span>
                </div>

                {/* KPI mini-cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {current.previewKpis.map((kpi, kpiIdx) => (
                    <div key={kpiIdx} className="p-3.5 rounded-xl bg-[#F4F7FA] dark:bg-[#00244D] border border-slate-200 dark:border-white/5 space-y-1">
                      <span className="text-[10px] font-semibold text-[#5E6878] dark:text-slate-400 block truncate">
                        {kpi.label}
                      </span>
                      <div className="text-base font-extrabold text-[#002B5B] dark:text-white truncate">
                        {kpi.value}
                      </div>
                      <span className={`text-[10px] font-bold ${kpi.isPositive ? 'text-emerald-500' : 'text-amber-500'}`}>
                        {kpi.change}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Content based on subView */}
                {subView === 'visao-geral' ? (
                  /* Overview simulated chart & status */
                  <div className="p-4 rounded-xl bg-[#F4F7FA] dark:bg-[#00244D] border border-slate-200 dark:border-white/5 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#002B5B] dark:text-white">Eficiência Operacional</span>
                      <span className="text-[10px] font-extrabold text-emerald-500">96.8% de Meta</span>
                    </div>

                    <div className="w-full bg-slate-200 dark:bg-white/10 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-[#00C2FF] to-emerald-500 h-full rounded-full w-[96%]" />
                    </div>

                    <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Última conciliação: Hoje, 18:42</span>
                      <span className="flex items-center gap-1 text-sky-500 font-semibold">
                        <Sparkles className="w-3 h-3" /> Auditado pela IA
                      </span>
                    </div>
                  </div>
                ) : (
                  /* Recent Records List */
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#002B5B] dark:text-white block">
                      Últimas Movimentações:
                    </span>
                    {current.mockupItems.map((item, itIdx) => (
                      <div key={itIdx} className="p-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#00244D] flex items-center justify-between text-xs">
                        <div className="space-y-0.5">
                          <span className="font-bold text-[#002B5B] dark:text-white block">{item.desc}</span>
                          <span className="text-[10px] text-slate-400">{item.doc}</span>
                        </div>
                        <div className="text-right space-y-0.5">
                          <span className="font-bold text-[#002B5B] dark:text-white block">{item.valor}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${item.tag}`}>
                            {item.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Footer note on mockup */}
                <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-400/20 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-sky-500 shrink-0" />
                    <span>Dados 100% seguros com isolamento multi-tenant</span>
                  </div>
                  <span className="font-bold text-[#00C2FF] hidden sm:inline">IntelliData Core</span>
                </div>

              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
