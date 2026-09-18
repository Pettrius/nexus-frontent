import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BrainCircuit, 
  Sparkles, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  LogIn, 
  PhoneCall
} from 'lucide-react';
import { useThemeStore } from '../../../store/useThemeStore';

interface LandingNavbarProps {
  onOpenContact: () => void;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({ onOpenContact }) => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useThemeStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -90;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* 
        CABEÇALHO FIXO PERMANENTE (NÃO SOME AO ROLAR E NÃO MUDA DE COR):
        - Fixo no topo (fixed top-0 left-0 right-0 w-full z-50)
        - Altura ampla e elegante (h-20 sm:h-22)
        - No modo claro: SEMPRE fundo branco, textos em azul marinho (#002B5B), borda sutil, sem alternância.
        - No modo escuro: SEMPRE fundo escuro (#001528 / #001C3E), textos em branco, borda sutil, sem alternância.
      */}
      <header className="fixed top-0 left-0 right-0 w-full z-50 bg-white/95 dark:bg-[#001528]/95 backdrop-blur-md border-b border-slate-200/90 dark:border-white/10 shadow-sm transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 sm:h-22 flex items-center justify-between">
          
          {/* LOGO INTELLIDATA (Espaçoso e nobre) */}
          <div 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3.5 cursor-pointer group select-none py-1"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#002B5B] via-[#427D9D] to-[#38BDF8] flex items-center justify-center text-white shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform shrink-0">
              <BrainCircuit className="w-6 h-6 text-sky-200" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black tracking-tight leading-none text-[#002B5B] dark:text-white">
                  IntelliData
                </span>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-[#00C2FF]/15 text-[#007EA7] dark:text-[#38BDF8] border border-[#00C2FF]/30 tracking-wider">
                  ERP IA
                </span>
              </div>
              <span className="text-[11px] font-semibold tracking-wider uppercase mt-1 text-[#5E6878] dark:text-[#9BBEC8]">
                Data Core &amp; Enterprise
              </span>
            </div>
          </div>

          {/* DESKTOP NAVIGATION LINKS */}
          <nav className="hidden lg:flex items-center gap-8">
            <button
              onClick={() => scrollToSection('hero')}
              className="text-sm font-bold text-[#2E3644] dark:text-slate-100 hover:text-[#00C2FF] dark:hover:text-[#38BDF8] transition-colors cursor-pointer py-2"
            >
              Início
            </button>
            <button
              onClick={() => scrollToSection('inteligencia-artificial')}
              className="text-sm font-bold text-[#2E3644] dark:text-slate-100 hover:text-[#00C2FF] dark:hover:text-[#38BDF8] transition-colors flex items-center gap-1.5 cursor-pointer py-2"
            >
              <Sparkles className="w-4 h-4 text-[#00C2FF]" />
              Inteligência Artificial
            </button>
            <button
              onClick={() => scrollToSection('modulos')}
              className="text-sm font-bold text-[#2E3644] dark:text-slate-100 hover:text-[#00C2FF] dark:hover:text-[#38BDF8] transition-colors cursor-pointer py-2"
            >
              Módulos da Operação
            </button>
            <button
              onClick={() => scrollToSection('diferenciais')}
              className="text-sm font-bold text-[#2E3644] dark:text-slate-100 hover:text-[#00C2FF] dark:hover:text-[#38BDF8] transition-colors cursor-pointer py-2"
            >
              Diferenciais
            </button>
          </nav>

          {/* RIGHT ACTION BUTTONS */}
          <div className="flex items-center gap-3 sm:gap-4">
            
            {/* Theme Toggle Button (Sol/Lua) */}
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'light' ? 'Mudar para Modo Escuro' : 'Mudar para Modo Claro'}
              aria-label="Alternar tema"
              className="p-2.5 rounded-full text-[#002B5B] dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-white/10 active:scale-95 transition-all border border-slate-200 dark:border-white/15 cursor-pointer shadow-xs"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>

            {/* BOTÃO CONTATO */}
            <button
              type="button"
              onClick={onOpenContact}
              className="hidden xl:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 active:scale-95 text-[#002B5B] dark:text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#00C2FF]" />
              <span>Contato</span>
            </button>

            {/* BOTÃO CADASTRAR EMPRESA */}
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#00C2FF] hover:bg-[#00ADEF] active:scale-95 text-[#001528] font-black text-xs uppercase tracking-wider shadow-md shadow-[#00C2FF]/30 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Criar Empresa</span>
            </button>

            {/* BOTÃO SOU CLIENTE */}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border-2 border-[#002B5B] dark:border-white/40 text-[#002B5B] dark:text-white hover:bg-[#002B5B] hover:text-white dark:hover:bg-white dark:hover:text-[#001528] active:scale-95 font-bold text-xs uppercase tracking-wider transition-all shadow-xs cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sou cliente</span>
            </button>

            {/* MOBILE BURGER MENU BUTTON */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2.5 rounded-xl text-[#002B5B] dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              aria-label="Abrir menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>

        </div>
      </header>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col bg-white dark:bg-[#001528] text-[#002B5B] dark:text-white p-6 animate-in slide-in-from-right duration-200">
          <div className="flex items-center justify-between pb-6 border-b border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#002B5B] to-[#38BDF8] flex items-center justify-center text-white">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg">IntelliData ERP</span>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-xl text-slate-500 hover:text-black dark:text-slate-300 dark:hover:text-white cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 py-8 flex flex-col gap-5 text-lg font-bold">
            <button
              onClick={() => scrollToSection('hero')}
              className="text-left py-2 text-slate-800 dark:text-slate-100 hover:text-[#00C2FF] cursor-pointer"
            >
              Início
            </button>
            <button
              onClick={() => scrollToSection('inteligencia-artificial')}
              className="text-left py-2 text-slate-800 dark:text-slate-100 hover:text-[#00C2FF] flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-5 h-5 text-[#00C2FF]" />
              Inteligência Artificial
            </button>
            <button
              onClick={() => scrollToSection('modulos')}
              className="text-left py-2 text-slate-800 dark:text-slate-100 hover:text-[#00C2FF] cursor-pointer"
            >
              Módulos da Operação
            </button>
            <button
              onClick={() => scrollToSection('diferenciais')}
              className="text-left py-2 text-slate-800 dark:text-slate-100 hover:text-[#00C2FF] cursor-pointer"
            >
              Diferenciais
            </button>
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-white/10 space-y-3">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/register');
              }}
              className="w-full py-3.5 rounded-full bg-[#00C2FF] text-[#001528] font-black text-sm uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Criar Empresa</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/login');
              }}
              className="w-full py-3.5 rounded-full border-2 border-[#002B5B] dark:border-white/30 text-[#002B5B] dark:text-white font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sou cliente</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenContact();
              }}
              className="w-full py-3 rounded-full bg-slate-100 dark:bg-white/10 text-[#002B5B] dark:text-white font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4 text-[#00C2FF]" />
              <span>Entre em contato</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
