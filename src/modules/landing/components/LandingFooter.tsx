import React from 'react';
import { 
  BrainCircuit, 
  Linkedin, 
  Instagram, 
  Youtube, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Sparkles 
} from 'lucide-react';

interface LandingFooterProps {
  onOpenContact: () => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({ onOpenContact }) => {
  return (
    <footer className="bg-[#021020] text-slate-300 border-t border-slate-800 relative z-20 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        
        {/* TOP / MAIN FOOTER GRID (Matching Image 3) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-slate-800/80">
          
          {/* LOGO & BRAND (Image 3 Left) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#002B5B] via-[#427D9D] to-[#38BDF8] flex items-center justify-center text-white shadow-lg shadow-sky-950">
                <BrainCircuit className="w-6 h-6 text-sky-200" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black text-white tracking-tight">
                    IntelliData
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30">
                    ERP IA
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-medium">
                  Sistemas Integrados &amp; Inteligência Preditiva
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Plataforma empresarial multi-tenant desenhada para alavancar a eficiência operacional de ponta a ponta, com IA embarcada e alta segurança transacional.
            </p>

            <div className="pt-2 flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Conformidade total com a LGPD e Criptografia AES-256</span>
            </div>
          </div>

          {/* COLUNA 1: PRODUTOS & MÓDULOS */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              Módulos
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#modulos" className="hover:text-white transition-colors">Frente de Caixa (PDV)</a></li>
              <li><a href="#modulos" className="hover:text-white transition-colors">Controle Financeiro</a></li>
              <li><a href="#modulos" className="hover:text-white transition-colors">Estoque Inteligente</a></li>
              <li><a href="#modulos" className="hover:text-white transition-colors">Gestão de Pessoas</a></li>
              <li><a href="#modulos" className="hover:text-white transition-colors">Multi-Empresas</a></li>
              <li><a href="#modulos" className="hover:text-white transition-colors">DRE Gerencial</a></li>
            </ul>
          </div>

          {/* COLUNA 2: INTELIGÊNCIA ARTIFICIAL */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              Inteligência Artificial
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#inteligencia-artificial" className="hover:text-white transition-colors">Copilot em Linguagem Natural</a></li>
              <li><a href="#inteligencia-artificial" className="hover:text-white transition-colors">Previsão de Demanda</a></li>
              <li><a href="#inteligencia-artificial" className="hover:text-white transition-colors">Auditoria 24/7</a></li>
              <li><a href="#inteligencia-artificial" className="hover:text-white transition-colors">Previsão de Caixa</a></li>
              <li><a href="#inteligencia-artificial" className="hover:text-white transition-colors">Modelos LLM Especializados</a></li>
            </ul>
          </div>

          {/* COLUNA 3: INSTITUCIONAL */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              Institucional
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#hero" className="hover:text-white transition-colors">Sobre a IntelliData</a></li>
              <li><a href="#diferenciais" className="hover:text-white transition-colors">Canal de Ética e Conduta</a></li>
              <li><a href="#politica" className="hover:text-white transition-colors">Proteção e Privacidade</a></li>
              <li><a href="#investidores" className="hover:text-white transition-colors">Relações Corporativas</a></li>
              <li><a href="#carreiras" className="hover:text-white transition-colors">Carreiras &amp; Vagas</a></li>
            </ul>
          </div>

          {/* COLUNA 4: ATENDIMENTO, REDES & DADOS FISCAIS (Image 3 Right) */}
          <div className="lg:col-span-2 space-y-4">
            <div>
              <span className="text-xs text-slate-400 block mb-1">Central de Vendas:</span>
              <a 
                href="tel:08007098100" 
                className="text-lg font-black text-white hover:text-[#00C2FF] transition-colors"
              >
                0800 70 98 100
              </a>
            </div>

            {/* Social Icons (LinkedIn, Instagram, YouTube, X) */}
            <div className="flex items-center gap-2 pt-1">
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noreferrer"
                aria-label="LinkedIn"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[#00C2FF] hover:text-white text-slate-300 flex items-center justify-center transition-all"
              >
                <Linkedin className="w-4 h-4" />
              </a>

              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noreferrer"
                aria-label="Instagram"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[#00C2FF] hover:text-white text-slate-300 flex items-center justify-center transition-all"
              >
                <Instagram className="w-4 h-4" />
              </a>

              <a 
                href="https://youtube.com" 
                target="_blank" 
                rel="noreferrer"
                aria-label="YouTube"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[#00C2FF] hover:text-white text-slate-300 flex items-center justify-center transition-all"
              >
                <Youtube className="w-4 h-4" />
              </a>

              {/* X / Twitter icon */}
              <a 
                href="https://x.com" 
                target="_blank" 
                rel="noreferrer"
                aria-label="X"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[#00C2FF] hover:text-white text-slate-300 flex items-center justify-center transition-all text-xs font-bold"
              >
                𝕏
              </a>
            </div>

            {/* Corporate Info */}
            <div className="pt-2 text-[11px] text-slate-400 space-y-0.5">
              <p className="font-bold text-slate-300">IntelliData Tecnologia S.A.</p>
              <p className="font-mono text-slate-400">CNPJ: 53.113.791/0001-22</p>
            </div>
          </div>

        </div>

        {/* BOTTOM COPYRIGHT ROW */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} IntelliData ERP. Todos os direitos reservados.
          </p>

          <div className="flex items-center gap-6">
            <button 
              type="button" 
              onClick={onOpenContact} 
              className="hover:text-white transition-colors"
            >
              Fale Conosco
            </button>
            <a href="#privacidade" className="hover:text-white transition-colors">Termos de Uso</a>
            <a href="#politica" className="hover:text-white transition-colors">Privacidade</a>
          </div>
        </div>

      </div>
    </footer>
  );
};
