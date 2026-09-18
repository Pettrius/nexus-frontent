import React from 'react';
import { 
  ShieldCheck, 
  Layers, 
  Zap, 
  Headphones, 
  Cloud, 
  Sparkles, 
  ArrowRight,
  CheckCircle2,
  Lock
} from 'lucide-react';

interface DifferentialsSectionProps {
  onOpenContact: () => void;
}

export const DifferentialsSection: React.FC<DifferentialsSectionProps> = ({ onOpenContact }) => {
  const differentials = [
    {
      icon: Layers,
      title: 'Arquitetura Multi-Tenant Nativa',
      description: 'Gerencie matriz e filiais, ou múltiplos CNPJs no mesmo ambiente, com isolamento total de dados e consolidação financeira.',
      tag: 'Multi-Empresas',
    },
    {
      icon: ShieldCheck,
      title: 'Segurança & Criptografia Avançada',
      description: 'Backups automáticos diários em nuvem redundante, autenticação JWT robusta e total aderência às normas da LGPD.',
      tag: 'Segurança Máxima',
    },
    {
      icon: Zap,
      title: 'Desempenho Sem Travamentos',
      description: 'Infraestrutura moderna e rápida desenvolvida para aguentar operações de alta intensidade sem lentidão no PDV ou no financeiro.',
      tag: '99.9% Uptime',
    },
    {
      icon: Headphones,
      title: 'Suporte Humanizado & Consultivo',
      description: 'Time de especialistas pronto para atender seu negócio por WhatsApp, telefone ou chat com resolução ágil e eficiente.',
      tag: 'Atendimento Ágil',
    },
  ];

  return (
    <section 
      id="diferenciais" 
      className="py-20 sm:py-28 bg-[#F4F7FA] dark:bg-[#001528] text-[#002B5B] dark:text-white transition-colors duration-300 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        
        {/* HEADER */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#002B5B]/5 dark:bg-white/10 text-[#002B5B] dark:text-[#9BBEC8] text-xs font-black uppercase tracking-widest border border-[#002B5B]/10 dark:border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-[#00C2FF]" />
            Por que o IntelliData?
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#002B5B] dark:text-white">
            Projetado para empresas que não aceitam{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00C2FF] to-indigo-500">
              sistemas lentos ou complicados.
            </span>
          </h2>

          <p className="text-base sm:text-lg text-[#5E6878] dark:text-slate-300 leading-relaxed font-normal">
            Combinamos a robustez dos grandes ERPs com a agilidade e simplicidade das ferramentas mais modernas do mercado.
          </p>
        </div>

        {/* 4 CARDS DE DIFERENCIAIS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {differentials.map((diff, index) => (
            <div 
              key={index} 
              className="p-6 rounded-3xl bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/10 shadow-md hover:shadow-xl hover:border-[#00C2FF]/40 transition-all duration-300 space-y-4 group"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-[#002B5B]/5 dark:bg-white/10 text-[#002B5B] dark:text-[#00C2FF] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <diff.icon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#00C2FF]/10 text-[#007EA7] dark:text-sky-300 border border-[#00C2FF]/20">
                  {diff.tag}
                </span>
              </div>

              <h3 className="text-base font-black text-[#002B5B] dark:text-white tracking-tight">
                {diff.title}
              </h3>

              <p className="text-xs sm:text-sm text-[#5E6878] dark:text-slate-300 leading-relaxed">
                {diff.description}
              </p>
            </div>
          ))}
        </div>

        {/* FINAL HERO CTA BANNER */}
        <div className="p-8 sm:p-14 rounded-3xl bg-gradient-to-r from-[#002B5B] via-[#051B38] to-[#001528] text-white shadow-2xl relative overflow-hidden border border-white/10">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-[#00C2FF]/20 rounded-full blur-[100px] pointer-events-none" />
          
          <div className="relative z-10 max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-sky-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Implementação Ágil</span>
            </div>

            <h3 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              Pronto para elevar o controle e a rentabilidade da sua empresa com IA?
            </h3>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Agende uma apresentação exclusiva com nossos especialistas e veja na prática como o IntelliData transforma o dia a dia do seu negócio.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                type="button"
                onClick={onOpenContact}
                className="px-8 py-4 rounded-full bg-[#00C2FF] hover:bg-[#00ADEF] active:scale-98 text-[#001528] font-black text-sm uppercase tracking-wider shadow-lg shadow-[#00C2FF]/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Falar com um Especialista</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="tel:08007098100"
                className="px-6 py-4 rounded-full bg-white/10 hover:bg-white/15 text-white font-bold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 border border-white/20"
              >
                <span>0800 70 98 100</span>
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
