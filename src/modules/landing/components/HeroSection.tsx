import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  TrendingUp, 
  BarChart3, 
  ShieldCheck, 
  BrainCircuit, 
  Layers, 
  ChevronDown,
  Cpu,
  Zap,
  Activity
} from 'lucide-react';

interface HeroSectionProps {
  onOpenContact: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenContact }) => {
  const navigate = useNavigate();

  const scrollToNextSection = () => {
    const el = document.getElementById('inteligencia-artificial');
    if (el) {
      const yOffset = -80;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <section 
      id="hero" 
      className="relative min-h-[92vh] pt-28 pb-20 sm:pt-36 sm:pb-32 flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#021024] via-[#051B38] to-[#010C1B] text-white"
    >
      {/* AMBIENT LIGHTING EFFECTS */}
      <div className="absolute -top-32 -left-20 w-[600px] h-[600px] bg-[#00C2FF]/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 -right-20 w-[550px] h-[550px] bg-[#6366F1]/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 left-1/3 w-[450px] h-[450px] bg-[#427D9D]/20 rounded-full blur-[120px] pointer-events-none" />

      {/* TECH GRID MESH PATTERN */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_45%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* HERO CONTENT CONTAINER */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* LEFT COLUMN: HEADLINE & ACTIONS (Matching Image 2) */}
          <div className="lg:col-span-7 space-y-7 text-left">
            
            {/* Breadcrumb / Category Tag (Inspired by TOTVS layout) */}
            <div className="flex items-center flex-wrap gap-2 text-xs font-semibold text-sky-400/90 tracking-wide">
              <span>IntelliData</span>
              <span className="text-slate-500">&gt;</span>
              <span>Sistema de Gestão</span>
              <span className="text-slate-500">&gt;</span>
              <span className="text-slate-300">IntelliData Backoffice &amp; ERP Core</span>
            </div>

            {/* Main Headline with IA Badge */}
            <div className="space-y-4">
              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-black tracking-tight leading-[1.12] text-white">
                Conte com o <span className="text-white">ERP IntelliData</span> para uma gestão empresarial mais eficiente{' '}
                <span className="inline-flex items-center gap-1.5 align-middle px-3 py-1 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-base sm:text-lg font-black shadow-lg shadow-sky-500/30 border border-sky-300/30 -translate-y-1">
                  <BrainCircuit className="w-4 h-4 sm:w-5 sm:h-5 text-sky-200 animate-pulse" />
                  IA
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed max-w-2xl">
                Tudo que sua empresa precisa para automatizar processos administrativos, financeiros, comerciais e de estoque, com <strong className="text-sky-300 font-semibold">Inteligência Artificial nativa</strong> para ser mais produtiva e antecipar decisões.
              </p>
            </div>

            {/* Bullet Points with Cyan Dots (Image 2 style) */}
            <div className="space-y-3 pt-1">
              <div className="flex items-start gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-[#00C2FF] shadow-[0_0_10px_#00C2FF] mt-2 shrink-0" />
                <p className="text-sm sm:text-base text-slate-200">
                  <strong className="text-white font-semibold">Sistema de gestão personalizado</strong> de acordo com as rotinas do seu negócio
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-[#00C2FF] shadow-[0_0_10px_#00C2FF] mt-2 shrink-0" />
                <p className="text-sm sm:text-base text-slate-200">
                  <strong className="text-white font-semibold">Automação de atividades de backoffice</strong> para diminuir erros operacionais
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-[#00C2FF] shadow-[0_0_10px_#00C2FF] mt-2 shrink-0" />
                <p className="text-sm sm:text-base text-slate-200">
                  <strong className="text-white font-semibold">IA preditiva de dados</strong> para previsão de vendas, demanda e fluxo de caixa
                </p>
              </div>
            </div>

            {/* CTA Buttons Row */}
            <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                type="button"
                onClick={onOpenContact}
                className="px-8 py-4 rounded-full bg-[#00C2FF] hover:bg-[#00ADEF] active:scale-98 text-[#001528] font-black text-sm uppercase tracking-wider shadow-xl shadow-[#00C2FF]/30 transition-all flex items-center justify-center gap-3 cursor-pointer group"
              >
                <span>LIGAMOS PARA VOCÊ</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/register')}
                className="px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 active:scale-98 text-white font-bold text-sm uppercase tracking-wider border border-white/20 backdrop-blur-md transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-sky-300" />
                <span>EXPERIMENTAR GRÁTIS</span>
              </button>
            </div>

            {/* Trust badges */}
            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-400 font-medium">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Multi-Tenant Isolado</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-400" />
                <span>Integração Total de Módulos</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Setup Instantâneo</span>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: RICH INTERACTIVE ERP DASHBOARD & AI SHOWCASE */}
          <div className="lg:col-span-5 relative">
            
            {/* Outer Glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-sky-500/20 to-indigo-500/20 rounded-3xl blur-2xl -z-10" />

            {/* Main Interactive Showcase Card */}
            <div className="p-6 sm:p-7 rounded-3xl bg-[#061830]/90 border border-sky-400/25 backdrop-blur-xl shadow-2xl space-y-6">
              
              {/* Header of the ERP Preview Card */}
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-xs font-semibold text-slate-300 ml-2">Painel Executivo IntelliData</span>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Activity className="w-3 h-3" /> Sistema Operacional
                </span>
              </div>

              {/* Fast KPI Cards Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-[#0A2244] border border-sky-500/20 space-y-1">
                  <span className="text-[11px] font-medium text-slate-400">Receita Mensal</span>
                  <div className="text-xl font-black text-white">R$ 384.920,00</div>
                  <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> +28.4% vs mês ant.
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#0A2244] border border-sky-500/20 space-y-1">
                  <span className="text-[11px] font-medium text-slate-400">Margem Operacional</span>
                  <div className="text-xl font-black text-white">34.2%</div>
                  <span className="text-[11px] font-bold text-sky-400 flex items-center gap-1">
                    <BarChart3 className="w-3 h-3" /> Meta superada
                  </span>
                </div>
              </div>

              {/* FLOATING PROMINENT AI COPILOT INSIGHT CARD */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-950/90 to-indigo-950/90 border border-sky-400/40 relative overflow-hidden shadow-lg space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
                      <Cpu className="w-3.5 h-3.5 text-sky-400" />
                    </div>
                    <span className="text-xs font-black text-sky-300 uppercase tracking-wider">
                      IntelliData AI Copilot
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">Tempo real</span>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed">
                  &ldquo;Identificada sazonalidade de alta demanda nos próximos 15 dias. O módulo de estoque sugere a compra de <strong>120 unidades</strong> da categoria Curva A para evitar ruptura.&rdquo;
                </p>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                    ✓ Economia estimada: R$ 14.800
                  </span>
                  <button 
                    onClick={onOpenContact}
                    className="text-[11px] font-bold text-sky-300 hover:text-white underline cursor-pointer"
                  >
                    Ver Demonstração
                  </button>
                </div>
              </div>

              {/* Active Modules Preview Pills */}
              <div className="pt-1">
                <span className="text-[11px] font-semibold text-slate-400 block mb-2">Módulos Conectados:</span>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-800/70 border border-slate-700/60 text-slate-200">
                    💳 Financeiro &amp; DRE
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-800/70 border border-slate-700/60 text-slate-200">
                    🛒 Frente de Caixa (PDV)
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-800/70 border border-slate-700/60 text-slate-200">
                    📦 Estoque Multilocais
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-800/70 border border-slate-700/60 text-slate-200">
                    👥 Pessoas &amp; Clientes
                  </span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* CURVED WAVE TRANSITION DIVIDER AT BOTTOM (Matching Image 2) */}
      <div className="relative w-full overflow-hidden leading-none mt-16 sm:mt-24 pointer-events-none">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-12 sm:h-20 text-[#F4F7FA] dark:text-[#001528] preserve-3d"
        >
          <path
            d="M0,0 C320,80 520,110 720,110 C920,110 1120,80 1440,0 L1440,120 L0,120 Z"
            fill="currentColor"
          />
        </svg>

        {/* Scroll indicator chevron button centered over the wave */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
          <button
            type="button"
            onClick={scrollToNextSection}
            aria-label="Rolar para a próxima seção"
            className="w-10 h-10 rounded-full bg-white dark:bg-[#00244D] text-[#002B5B] dark:text-white shadow-lg border border-slate-200 dark:border-white/20 flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer"
          >
            <ChevronDown className="w-5 h-5 animate-bounce" />
          </button>
        </div>
      </div>

    </section>
  );
};
