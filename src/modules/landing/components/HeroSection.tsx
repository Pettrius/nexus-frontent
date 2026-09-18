import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowRight, 
  TrendingUp, 
  BarChart3, 
  ShieldCheck, 
  BrainCircuit, 
  ChevronDown,
  Cpu,
  Zap,
  Activity,
  AlertTriangle,
  ShoppingCart,
  DollarSign,
  Package,
  Layers
} from 'lucide-react';
import { useThemeStore } from '../../../store/useThemeStore';

interface HeroSectionProps {
  onOpenContact: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenContact }) => {
  const navigate = useNavigate();
  const { theme } = useThemeStore();

  const scrollToNextSection = () => {
    const el = document.getElementById('inteligencia-artificial');
    if (el) {
      const yOffset = -80;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  /**
   * REGRA DE DESTAQUE DO "SOBRE" (HERO SECTION):
   * - No tema claro (theme === 'light'): O sobre é ESCURO (fundo marinho profundo, texto branco, glow ciano).
   * - No modo escuro (theme === 'dark'): O sobre INVERTE e fica CLARO (fundo branco luminoso, texto marinho, sombras limpas), ficando em DESTAQUE frente ao resto da página escura!
   */
  const isDarkHero = theme === 'light';

  return (
    <section 
      id="hero" 
      className={`relative w-full overflow-x-hidden pt-28 pb-16 sm:pt-36 sm:pb-24 transition-colors duration-300 ${
        isDarkHero 
          ? 'bg-gradient-to-b from-[#021024] via-[#051B38] to-[#010C1B] text-white' 
          : 'bg-gradient-to-b from-white via-[#F8FAFC] to-[#EEF2F6] text-[#002B5B] border-b border-slate-200/80 shadow-lg'
      }`}
    >
      {/* AMBIENT LIGHTING EFFECTS (Ajustados para não vazar bordas) */}
      {isDarkHero ? (
        <>
          <div className="absolute -top-32 -left-20 w-[500px] h-[500px] bg-[#00C2FF]/15 rounded-full blur-[140px] pointer-events-none" />
          <div className="absolute top-1/3 -right-10 w-[450px] h-[450px] bg-[#6366F1]/15 rounded-full blur-[140px] pointer-events-none" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_45%,#000_70%,transparent_100%)] pointer-events-none" />
        </>
      ) : (
        <>
          <div className="absolute -top-20 -left-10 w-[400px] h-[400px] bg-[#38BDF8]/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute top-1/3 -right-10 w-[400px] h-[400px] bg-[#427D9D]/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#002B5B0a_1px,transparent_1px),linear-gradient(to_bottom,#002B5B0a_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] pointer-events-none" />
        </>
      )}

      {/* HERO CONTENT CONTAINER */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* LEFT COLUMN: HEADLINE & ACTIONS */}
          <div className="lg:col-span-7 space-y-7 text-left">
            
            {/* Breadcrumb / Category Tag */}
            <div className={`flex items-center flex-wrap gap-2 text-xs font-bold tracking-wide ${
              isDarkHero ? 'text-sky-400' : 'text-sky-700'
            }`}>
              <span>IntelliData</span>
              <span className={isDarkHero ? 'text-slate-500' : 'text-slate-400'}>&gt;</span>
              <span>Sistema de Gestão</span>
              <span className={isDarkHero ? 'text-slate-500' : 'text-slate-400'}>&gt;</span>
              <span className={isDarkHero ? 'text-slate-300' : 'text-[#264572]'}>IntelliData Backoffice &amp; ERP Core</span>
            </div>

            {/* Main Headline with IA Badge */}
            <div className="space-y-4">
              <h1 className={`text-3xl sm:text-5xl lg:text-[3.25rem] font-black tracking-tight leading-[1.12] ${
                isDarkHero ? 'text-white' : 'text-[#002B5B]'
              }`}>
                Conte com o <span className={isDarkHero ? 'text-white' : 'text-[#001530]'}>ERP IntelliData</span> para uma gestão empresarial mais eficiente{' '}
                <span className="inline-flex items-center gap-1.5 align-middle px-3 py-1 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-base sm:text-lg font-black shadow-lg shadow-sky-500/30 border border-sky-300/30 -translate-y-1">
                  <BrainCircuit className="w-4 h-4 sm:w-5 sm:h-5 text-sky-200 animate-pulse" />
                  IA
                </span>
              </h1>

              <p className={`text-base sm:text-lg font-normal leading-relaxed max-w-2xl ${
                isDarkHero ? 'text-slate-300' : 'text-[#4D668B]'
              }`}>
                Tudo que sua empresa precisa para automatizar processos administrativos, financeiros, comerciais e de estoque, com <strong className={isDarkHero ? 'text-sky-300 font-semibold' : 'text-[#002B5B] font-bold'}>Inteligência Artificial nativa</strong> para ser mais produtiva e antecipar decisões.
              </p>
            </div>

            {/* Bullet Points with Cyan Dots */}
            <div className="space-y-3 pt-1">
              <div className="flex items-start gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-[#00C2FF] shadow-[0_0_10px_#00C2FF] mt-2 shrink-0" />
                <p className={`text-sm sm:text-base ${isDarkHero ? 'text-slate-200' : 'text-[#264572]'}`}>
                  <strong className={isDarkHero ? 'text-white font-semibold' : 'text-[#001530] font-bold'}>Sistema de gestão personalizado</strong> de acordo com as rotinas do seu negócio
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-[#00C2FF] shadow-[0_0_10px_#00C2FF] mt-2 shrink-0" />
                <p className={`text-sm sm:text-base ${isDarkHero ? 'text-slate-200' : 'text-[#264572]'}`}>
                  <strong className={isDarkHero ? 'text-white font-semibold' : 'text-[#001530] font-bold'}>Automação de atividades de backoffice</strong> para diminuir erros operacionais
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-[#00C2FF] shadow-[0_0_10px_#00C2FF] mt-2 shrink-0" />
                <p className={`text-sm sm:text-base ${isDarkHero ? 'text-slate-200' : 'text-[#264572]'}`}>
                  <strong className={isDarkHero ? 'text-white font-semibold' : 'text-[#001530] font-bold'}>IA preditiva de dados</strong> para previsão de vendas, demanda e fluxo de caixa
                </p>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="px-8 py-4 rounded-full bg-[#00C2FF] hover:bg-[#00ADEF] active:scale-98 text-[#001528] font-black text-sm uppercase tracking-wider shadow-xl shadow-[#00C2FF]/30 transition-all flex items-center justify-center gap-3 cursor-pointer group"
              >
                <span>CADASTRAR EMPRESA</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={onOpenContact}
                className={`px-7 py-4 rounded-full border-2 font-bold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2.5 cursor-pointer ${
                  isDarkHero 
                    ? 'border-sky-400/40 text-white hover:bg-white/10' 
                    : 'border-[#002B5B]/30 text-[#002B5B] hover:bg-[#002B5B]/5'
                }`}
              >
                <span>Falar com Consultor</span>
              </button>
            </div>

            {/* Trust badges */}
            <div className={`pt-4 flex flex-wrap items-center gap-6 text-xs font-semibold ${
              isDarkHero ? 'text-slate-400' : 'text-[#5E6878]'
            }`}>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Multi-Tenant Isolado</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-500" />
                <span>Integração Total de Módulos</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>Setup Instantâneo</span>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: TELA REAL DO SISTEMA INTELLIDATA (OverviewPage Dashboard) */}
          <div className="lg:col-span-5 relative">
            
            {/* Outer Glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-sky-500/15 to-indigo-500/15 rounded-3xl blur-2xl -z-10" />

            {/* Main Showcase Card representando fielmente o Dashboard do IntelliData */}
            <div className={`p-5 sm:p-7 rounded-3xl backdrop-blur-xl shadow-2xl space-y-5 border transition-all ${
              isDarkHero 
                ? 'bg-[#061830]/95 border-sky-400/25 text-white' 
                : 'bg-white border-[#002B5B]/15 text-[#002B5B] shadow-slate-300/50'
            }`}>
              
              {/* Top Banner similar ao OverviewPage */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/20 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#002B5B] to-[#427D9D] flex items-center justify-center text-white">
                    <BarChart3 className="w-4 h-4 text-sky-200" />
                  </div>
                  <div>
                    <span className="text-xs font-black block leading-none">
                      Dashboard da Operação
                    </span>
                    <span className={`text-[10px] ${isDarkHero ? 'text-slate-400' : 'text-slate-500'}`}>
                      Filtro: Este Mês &bull; Tenant demo
                    </span>
                  </div>
                </div>

                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 border border-emerald-500/25 flex items-center gap-1">
                  <Activity className="w-3 h-3" /> Operacional
                </span>
              </div>

              {/* Grid dos 4 KPIs Reais do Sistema (OverviewPage) */}
              <div className="grid grid-cols-2 gap-3">
                {/* KPI 1: Faturamento Líquido */}
                <div className={`p-3.5 rounded-xl border space-y-0.5 ${
                  isDarkHero ? 'bg-[#0A2244] border-sky-500/20' : 'bg-[#F4F7FA] border-slate-200'
                }`}>
                  <span className={`text-[10px] font-bold uppercase tracking-wider block ${isDarkHero ? 'text-slate-400' : 'text-slate-500'}`}>
                    Faturamento Líquido
                  </span>
                  <div className="text-lg sm:text-xl font-black">
                    R$ 48.920,00
                  </div>
                  <div className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> +28.4% no período
                  </div>
                </div>

                {/* KPI 2: Lucro Líquido */}
                <div className={`p-3.5 rounded-xl border space-y-0.5 ${
                  isDarkHero ? 'bg-[#0A2244] border-sky-500/20' : 'bg-[#F4F7FA] border-slate-200'
                }`}>
                  <span className={`text-[10px] font-bold uppercase tracking-wider block ${isDarkHero ? 'text-slate-400' : 'text-slate-500'}`}>
                    Lucro Líquido
                  </span>
                  <div className="text-lg sm:text-xl font-black">
                    R$ 18.340,00
                  </div>
                  <div className="text-[10px] text-sky-500 font-bold flex items-center gap-1">
                    Margem Líquida: 37.5%
                  </div>
                </div>

                {/* KPI 3: Vendas Concluídas */}
                <div className={`p-3.5 rounded-xl border space-y-0.5 ${
                  isDarkHero ? 'bg-[#0A2244] border-sky-500/20' : 'bg-[#F4F7FA] border-slate-200'
                }`}>
                  <span className={`text-[10px] font-bold uppercase tracking-wider block ${isDarkHero ? 'text-slate-400' : 'text-slate-500'}`}>
                    Vendas Concluídas
                  </span>
                  <div className="text-lg sm:text-xl font-black">
                    142 vendas
                  </div>
                  <div className={`text-[10px] font-semibold ${isDarkHero ? 'text-slate-400' : 'text-slate-500'}`}>
                    Ticket Médio: R$ 344,50
                  </div>
                </div>

                {/* KPI 4: Estoque Crítico Real */}
                <div className={`p-3.5 rounded-xl border space-y-0.5 ${
                  isDarkHero ? 'bg-[#0A2244] border-sky-500/20' : 'bg-[#F4F7FA] border-slate-200'
                }`}>
                  <span className={`text-[10px] font-bold uppercase tracking-wider block ${isDarkHero ? 'text-slate-400' : 'text-slate-500'}`}>
                    Estoque Crítico
                  </span>
                  <div className="text-lg sm:text-xl font-black text-rose-500 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" /> 3 itens
                  </div>
                  <div className="text-[10px] text-rose-500 font-bold">
                    Saldo &le; Estoque Mínimo
                  </div>
                </div>
              </div>

              {/* CARD COPILOT IA EM TEMPO REAL */}
              <div className={`p-4 rounded-2xl border relative overflow-hidden space-y-2 ${
                isDarkHero 
                  ? 'bg-gradient-to-r from-sky-950/80 to-indigo-950/80 border-sky-400/40 text-slate-200' 
                  : 'bg-gradient-to-r from-sky-50 to-indigo-50 border-sky-300/60 text-[#002B5B]'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-md bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
                      <Cpu className="w-3 h-3 text-sky-500" />
                    </div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#0088B5] dark:text-sky-300">
                      IntelliData AI Copilot
                    </span>
                  </div>
                  <span className="text-[10px] font-mono opacity-70">Auditoria ao Vivo</span>
                </div>

                <p className="text-xs leading-relaxed">
                  &ldquo;Foram identificadas <strong>142 vendas</strong> concluídas no mês. O item <strong>Notebook Dell Inspiron 15</strong> gerou 42% da receita, mas possui saldo crítico (restam 2 unidades).&rdquo;
                </p>

                <div className="flex items-center justify-between pt-1 text-[10px]">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    ✓ Sugestão: emitir ordem de compra de 10 un.
                  </span>
                  <button 
                    onClick={onOpenContact}
                    className="font-bold underline text-[#00C2FF] hover:text-[#0099CC] cursor-pointer"
                  >
                    Ver Demonstração
                  </button>
                </div>
              </div>

              {/* Indicadores de Módulos Reais Conectados */}
              <div className="pt-1 flex items-center justify-between text-[11px] font-semibold opacity-80">
                <span className="flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
                  Contas a Pagar: R$ 12.800 pendentes
                </span>
                <span className="flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-sky-500" />
                  Produtos: 100% ativos
                </span>
              </div>

            </div>
          </div>

        </div>

        {/* SETA CENTRALIZADA DE NAVEGAÇÃO LIMPA (Sem a figura em branco/arco) */}
        <div className="pt-12 sm:pt-16 flex justify-center">
          <button
            type="button"
            onClick={scrollToNextSection}
            aria-label="Rolar para a próxima seção"
            className={`w-11 h-11 rounded-full shadow-lg border flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer ${
              isDarkHero 
                ? 'bg-[#00244D] text-white border-white/20 hover:border-white/40' 
                : 'bg-white text-[#002B5B] border-slate-300 hover:border-[#002B5B]/30'
            }`}
          >
            <ChevronDown className="w-5 h-5 animate-bounce" />
          </button>
        </div>

      </div>
    </section>
  );
};
