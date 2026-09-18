import React, { useState } from 'react';
import { 
  BrainCircuit, 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Cpu, 
  Bot, 
  BarChart3, 
  Clock, 
  Zap, 
  ArrowRight,
  Send
} from 'lucide-react';

export const AIHighlightSection: React.FC = () => {
  // Interactive prompt simulator
  const samplePrompts = [
    {
      id: 'caixa',
      question: 'Como fechará nosso fluxo de caixa nas próximas duas semanas?',
      tag: 'Financeiro Preditivo',
      answer: 'Com base nas 48 faturas a receber (R$ 94.200) e 31 compromissos a pagar (R$ 61.500), a projeção aponta saldo positivo acumulado de R$ 32.700 no dia 30. O índice de inadimplência projetado está em baixos 1.8%.',
      metric: '+R$ 32.700,00',
      metricLabel: 'Saldo Líquido Projetado',
      confidence: '99.4% de precisão',
    },
    {
      id: 'estoque',
      question: 'Quais produtos têm risco iminente de ruptura de estoque?',
      tag: 'Previsão de Estoque',
      answer: 'Detectamos risco crítico de esgotamento em 3 itens da Curva A: "Bobina Térmica 80mm" (restam 4 dias de estoque médio) e "Etiqueta Adesiva Rolo" (restam 6 dias). Sugestão: emitir pedido de compra hoje para entrega até quinta-feira.',
      metric: '3 itens críticos',
      metricLabel: 'Ruptura Evitada',
      confidence: 'Baseado no lead time dos fornecedores',
    },
    {
      id: 'vendas',
      question: 'Qual categoria teve o maior crescimento de margem líquida?',
      tag: 'Inteligência Comercial',
      answer: 'A categoria "Acessórios e Periféricos" cresceu 22.4% em margem de contribuição líquida, impulsionada pelo mix de vendas à vista via PIX (desconto médio de 3% e zero taxa de operadora).',
      metric: '+22.4% Margem',
      metricLabel: 'Crescimento Real',
      confidence: 'Análise de 1.420 transações',
    },
  ];

  const [activePrompt, setActivePrompt] = useState(samplePrompts[0]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSelectPrompt = (prompt: typeof samplePrompts[0]) => {
    if (prompt.id === activePrompt.id) return;
    setIsTyping(true);
    setTimeout(() => {
      setActivePrompt(prompt);
      setIsTyping(false);
    }, 200);
  };

  return (
    <section 
      id="inteligencia-artificial" 
      className="py-20 sm:py-28 bg-[#F4F7FA] dark:bg-[#001528] text-[#002B5B] dark:text-white transition-colors duration-300 relative overflow-hidden"
    >
      {/* Background Decorative Accents */}
      <div className="absolute top-1/4 -right-40 w-96 h-96 bg-[#00C2FF]/10 dark:bg-[#38BDF8]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* HEADER SECTION: OBJETIVO E IMPACTO DA IA */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00C2FF]/15 dark:bg-[#00C2FF]/20 text-[#007EA7] dark:text-[#38BDF8] border border-[#00C2FF]/30 text-xs font-extrabold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            Inteligência Artificial Integrada
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#002B5B] dark:text-white">
            Uma IA que entende o seu negócio, <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00C2FF] via-[#427D9D] to-indigo-500">
              não apenas gera textos genéricos.
            </span>
          </h2>

          <p className="text-base sm:text-lg text-[#5E6878] dark:text-slate-300 leading-relaxed font-normal">
            Diferente de assistentes genéricos, a IA do IntelliData opera diretamente sobre os bancos de dados transacionais da sua empresa. Ela audita, calcula, antecipa tendências e entrega respostas prontas para tomada de decisão.
          </p>
        </div>

        {/* 4 CARDS EXPLICATIVOS OBJETIVOS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1 */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/10 shadow-lg hover:shadow-xl hover:border-[#00C2FF]/50 transition-all duration-300 space-y-4 flex flex-col justify-between group">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-[#0094C6] dark:text-[#38BDF8] group-hover:scale-110 transition-transform">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-[#002B5B] dark:text-white tracking-tight">
                Copilot em Linguagem Natural
              </h3>
              <p className="text-xs sm:text-sm text-[#5E6878] dark:text-slate-300 leading-relaxed">
                Faça perguntas em português claro sobre finanças, estoque ou clientes. O Copilot formula relatórios e análises comparativas em frações de segundo.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-white/10 text-xs font-bold text-[#00C2FF] dark:text-sky-400 flex items-center gap-1">
              <span>Sem necessidade de SQL</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/10 shadow-lg hover:shadow-xl hover:border-[#00C2FF]/50 transition-all duration-300 space-y-4 flex flex-col justify-between group">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-500 dark:text-indigo-300 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-[#002B5B] dark:text-white tracking-tight">
                Previsão Preditiva de Demanda
              </h3>
              <p className="text-xs sm:text-sm text-[#5E6878] dark:text-slate-300 leading-relaxed">
                Aprende sazonalidades de compras, feriados e picos de demanda. Recomenda o dia e a quantidade ideal de compra para evitar capital parado ou ruptura.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-white/10 text-xs font-bold text-indigo-500 dark:text-indigo-300 flex items-center gap-1">
              <span>Zero prateleiras vazias</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/10 shadow-lg hover:shadow-xl hover:border-[#00C2FF]/50 transition-all duration-300 space-y-4 flex flex-col justify-between group">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-[#002B5B] dark:text-white tracking-tight">
                Inteligência de Caixa &amp; DRE
              </h3>
              <p className="text-xs sm:text-sm text-[#5E6878] dark:text-slate-300 leading-relaxed">
                Simula cenários futuros de liquidez, alerta sobre datas de aperto no caixa e cruza histórico de recebimento de clientes para antecipar inadimplências.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-white/10 text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <span>Saúde financeira blindada</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Card 4 */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/10 shadow-lg hover:shadow-xl hover:border-[#00C2FF]/50 transition-all duration-300 space-y-4 flex flex-col justify-between group">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-600 dark:text-amber-300 group-hover:scale-110 transition-transform">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-[#002B5B] dark:text-white tracking-tight">
                Auditoria &amp; Detecção de Falhas
              </h3>
              <p className="text-xs sm:text-sm text-[#5E6878] dark:text-slate-300 leading-relaxed">
                Monitora 24 horas por dia cadastros com margens negativas, tributações divergentes, duplicidades de faturas e divergências de estoque.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-white/10 text-xs font-bold text-amber-600 dark:text-amber-300 flex items-center gap-1">
              <span>Auditoria contínua 24/7</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

        </div>

        {/* INTERACTIVE SIMULATOR CARD */}
        <div className="p-6 sm:p-10 rounded-3xl bg-white dark:bg-[#001C3E] border border-[#002B5B]/12 dark:border-white/15 shadow-2xl space-y-8">
          
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
            <div>
              <span className="text-xs font-bold text-[#00C2FF] dark:text-[#38BDF8] uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="w-4 h-4" /> Demonstração Interativa em Tempo Real
              </span>
              <h3 className="text-2xl font-black text-[#002B5B] dark:text-white mt-1">
                Experimente o Copilot do IntelliData
              </h3>
              <p className="text-xs sm:text-sm text-[#5E6878] dark:text-slate-300">
                Selecione uma pergunta abaixo para ver a IA analisando dados reais do ERP:
              </p>
            </div>

            {/* Selector buttons */}
            <div className="flex flex-wrap gap-2">
              {samplePrompts.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelectPrompt(item)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activePrompt.id === item.id
                      ? 'bg-[#002B5B] text-white dark:bg-[#00C2FF] dark:text-[#001528] shadow-md scale-102'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  {item.tag}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Simulator Box */}
          <div className="space-y-6">
            
            {/* User Question Bubble */}
            <div className="flex items-start justify-end gap-3">
              <div className="bg-[#002B5B] dark:bg-[#00244D] text-white p-4 rounded-2xl rounded-tr-none max-w-xl shadow-md space-y-1">
                <span className="text-[10px] font-semibold text-sky-300 block">Pergunta do Gestor:</span>
                <p className="text-sm font-semibold">&ldquo;{activePrompt.question}&rdquo;</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-[#002B5B] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-md">
                G
              </div>
            </div>

            {/* AI Response Bubble */}
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#00C2FF] to-[#6366F1] text-white flex items-center justify-center shrink-0 shadow-lg shadow-[#00C2FF]/25">
                <BrainCircuit className="w-5 h-5" />
              </div>

              <div className="flex-1 bg-slate-50 dark:bg-[#00244D]/80 border border-[#002B5B]/10 dark:border-white/15 p-5 sm:p-6 rounded-2xl rounded-tl-none shadow-md space-y-4">
                
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-[#002B5B] dark:text-white">
                      IntelliData AI Engine
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30">
                      ✓ {activePrompt.confidence}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> 0.38s de processamento
                  </span>
                </div>

                {isTyping ? (
                  <div className="flex items-center gap-2 py-3">
                    <div className="w-2 h-2 rounded-full bg-[#00C2FF] animate-bounce" />
                    <div className="w-2 h-2 rounded-full bg-[#00C2FF] animate-bounce [animation-delay:0.2s]" />
                    <div className="w-2 h-2 rounded-full bg-[#00C2FF] animate-bounce [animation-delay:0.4s]" />
                    <span className="text-xs text-slate-400 ml-2">Consultando bases transacionais...</span>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                      {activePrompt.answer}
                    </p>

                    <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {activePrompt.metricLabel}:
                        </div>
                        <div className="text-base font-black text-[#002B5B] dark:text-[#38BDF8]">
                          {activePrompt.metric}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          Ação Recomendada:
                        </span>
                        <span className="text-[11px] font-extrabold bg-[#00C2FF]/15 text-[#007EA7] dark:text-[#38BDF8] px-2.5 py-1 rounded-lg">
                          Gerar Notificação Automática
                        </span>
                      </div>
                    </div>
                  </>
                )}

              </div>
            </div>

          </div>

        </div>

        {/* METRICS OF EFFICIENCY */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/10 shadow-sm">
            <div className="text-3xl sm:text-4xl font-black text-[#00C2FF] dark:text-[#38BDF8]">
              40%
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#002B5B] dark:text-white mt-1">
              Menos tempo em relatórios
            </div>
            <p className="text-[11px] text-[#5E6878] dark:text-slate-400 mt-1">
              Consultas instantâneas em linguagem natural
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/10 shadow-sm">
            <div className="text-3xl sm:text-4xl font-black text-emerald-500">
              99.2%
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#002B5B] dark:text-white mt-1">
              Precisão em fluxo de caixa
            </div>
            <p className="text-[11px] text-[#5E6878] dark:text-slate-400 mt-1">
              Modelos preditivos treinados no seu setor
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/10 shadow-sm">
            <div className="text-3xl sm:text-4xl font-black text-indigo-500">
              Zero
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#002B5B] dark:text-white mt-1">
              Rupturas inesperadas
            </div>
            <p className="text-[11px] text-[#5E6878] dark:text-slate-400 mt-1">
              Alerta de reposição antes do estoque zerar
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/10 shadow-sm">
            <div className="text-3xl sm:text-4xl font-black text-amber-500">
              &lt; 0.5s
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#002B5B] dark:text-white mt-1">
              Tempo de resposta
            </div>
            <p className="text-[11px] text-[#5E6878] dark:text-slate-400 mt-1">
              Arquitetura de alta performance em nuvem
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};
