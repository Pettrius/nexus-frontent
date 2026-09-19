import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  DollarSign,
  Building2,
  Layers,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  BrainCircuit,
  ShieldCheck,
} from 'lucide-react';
import { clsx } from 'clsx';
import { useAIChatStore } from '../../store/useAIChatStore';
import { usePermissao } from '../../hooks/usePermissao';
import { P, Permissao } from '../../types/permissao';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  isAI?: boolean;
  badge?: string;
  /** Item só aparece se o papel do usuário tiver esta permissão. */
  permissao?: Permissao;
  /** Item exclusivo do tenant administrador da plataforma. */
  somentePlataforma?: boolean;
}

interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  onToggle,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const isAIChatLoading = useAIChatStore((state) => state.isChatLoading);
  const { pode, isPlatformAdmin } = usePermissao();

  const todasSecoes: NavSection[] = [
    {
      id: 'ai-core',
      title: 'Inteligência Artificial',
      items: [
        {
          label: 'Assistente IA',
          icon: Sparkles,
          path: '/ai',
          isAI: true,
          permissao: P.IA_USAR,
        },
      ],
    },
    {
      id: 'operations',
      title: 'Operações & Gestão',
      items: [
        { label: 'Visão Geral', icon: LayoutDashboard, path: '/dashboard', permissao: P.VENDAS_LER },
        { label: 'Vendas (PDV)', icon: ShoppingCart, path: '/vendas', permissao: P.VENDAS_LER },
        { label: 'Produtos & Estoque', icon: Package, path: '/produtos', permissao: P.PRODUTOS_LER },
        { label: 'Pessoas', icon: Users, path: '/pessoas', permissao: P.PESSOAS_LER },
        { label: 'Financeiro', icon: DollarSign, path: '/financeiro', permissao: P.FINANCEIRO_LER },
      ],
    },
    {
      id: 'system',
      title: isPlatformAdmin ? 'Sistema & Super Admin' : 'Sistema & Configurações',
      items: [
        { label: 'Empresa', icon: Building2, path: '/empresa', permissao: P.EMPRESA_LER },
        {
          label: 'Papéis & Acessos',
          icon: ShieldCheck,
          path: '/acessos',
          permissao: P.PAPEIS_GERENCIAR,
        },
        {
          label: 'Gestão de Tenants',
          icon: Layers,
          path: '/tenants',
          badge: 'Super Adm',
          somentePlataforma: true,
        },
      ],
    },
  ];

  // A interface só mostra o que o papel permite; o bloqueio real é do backend.
  const navSections = todasSecoes
    .map((secao) => ({
      ...secao,
      items: secao.items.filter((item) => {
        if (item.somentePlataforma) return isPlatformAdmin;
        return !item.permissao || pode(item.permissao);
      }),
    }))
    .filter((secao) => secao.items.length > 0);

  const handleMobileNavClick = () => {
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* ========================================================
          1. MOBILE FULL-SCREEN NAVIGATION DRAWER (< md)
          ======================================================== */}
      <div
        className={clsx(
          'fixed inset-0 z-50 md:hidden flex flex-col bg-[#002B5B] dark:bg-[#001528] text-white transition-all duration-300 ease-in-out',
          isMobileOpen
            ? 'translate-x-0 opacity-100 pointer-events-auto'
            : '-translate-x-full opacity-0 pointer-events-none'
        )}
      >
        {/* Mobile Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#427D9D] to-[#9BBEC8] flex items-center justify-center text-white shadow-sm">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold tracking-tight text-white text-lg leading-none">
                IntelliData
              </span>
              <span className="text-[10px] tracking-widest uppercase font-semibold text-[#9BBEC8] mt-0.5">
                ERP & AI Data Core
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            title="Fechar menu"
            className="p-2 text-white/80 hover:text-white active:bg-white/10 rounded-xl transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Mobile Nav Links by Section */}
        <nav className="flex-1 py-4 px-3.5 space-y-4 overflow-y-auto">
          {navSections.map((section, secIdx) => (
            <div key={section.id} className="space-y-1.5">
              <div className="px-2 text-[10px] font-bold text-[#9BBEC8]/70 uppercase tracking-widest">
                {section.title}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={handleMobileNavClick}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center gap-3.5 px-4 py-3 rounded-xl font-semibold text-base transition-all duration-150',
                        item.isAI
                          ? isActive
                            ? 'bg-gradient-to-r from-[#427D9D] to-[#9BBEC8] text-[#001528] font-bold shadow-md'
                            : 'bg-gradient-to-r from-[#427D9D]/25 to-[#9BBEC8]/10 text-white border border-[#9BBEC8]/30'
                          : isActive
                          ? 'bg-white/15 text-white shadow-sm border border-white/10'
                          : 'text-white/75 active:bg-white/10 hover:text-white'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          className={clsx(
                            'w-5 h-5 shrink-0',
                            item.isAI && (isActive ? 'text-[#001528]' : 'text-[#9BBEC8]')
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                        {item.isAI && isAIChatLoading ? (
                          <span className="ml-auto text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider bg-amber-400 text-slate-950 flex items-center gap-1.5 shadow-sm animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-ping" />
                            Pensando...
                          </span>
                        ) : item.badge ? (
                          <span
                            className={clsx(
                              'ml-auto text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider',
                              item.isAI
                                ? isActive
                                  ? 'bg-[#001528] text-white'
                                  : 'bg-[#9BBEC8] text-[#002B5B] shadow-xs'
                                : 'bg-white/20 text-white'
                            )}
                          >
                            {item.badge}
                          </span>
                        ) : null}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
              {secIdx < navSections.length - 1 && (
                <div className="pt-2 border-b border-white/5" />
              )}
            </div>
          ))}
        </nav>

        {/* Mobile Footer / Close Button */}
        <div className="p-4 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={onCloseMobile}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white/10 active:bg-white/15 text-white font-semibold text-sm transition-colors"
          >
            <X className="w-4 h-4" />
            <span>Fechar Menu</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          2. DESKTOP PERMANENT / COLLAPSIBLE SIDEBAR (>= md)
          ======================================================== */}
      <aside
        className={clsx(
          'hidden md:flex flex-col bg-[#002B5B] dark:bg-[#001528] dark:border-r dark:border-white/10 text-white transition-all duration-300 relative z-30 shrink-0 select-none shadow-lg',
          isCollapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {/* Desktop Brand Header */}
        <div className="h-16 flex items-center px-4 border-b border-white/10 justify-between">
          {!isCollapsed ? (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#427D9D] to-[#9BBEC8] flex items-center justify-center text-white shadow-sm">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold tracking-tight text-white text-lg leading-none">
                  IntelliData
                </span>
                <span className="text-[10px] tracking-widest uppercase font-semibold text-[#9BBEC8] mt-0.5">
                  ERP & AI Data Core
                </span>
              </div>
            </div>
          ) : (
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#427D9D] to-[#9BBEC8] flex items-center justify-center text-white mx-auto shadow-sm">
              <BrainCircuit className="w-5 h-5" />
            </div>
          )}
        </div>

        {/* Desktop Navigation Items by Section */}
        <nav className="flex-1 py-3 px-2.5 space-y-3.5 overflow-y-auto">
          {navSections.map((section, secIdx) => (
            <div key={section.id} className="space-y-1">
              {!isCollapsed ? (
                <div className="px-2 pt-1 pb-0.5 text-[10px] font-bold text-[#9BBEC8]/60 uppercase tracking-widest">
                  {section.title}
                </div>
              ) : (
                secIdx > 0 && <div className="border-t border-white/10 my-2 mx-1" />
              )}

              <div className="space-y-1">
                {section.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 group relative',
                        item.isAI
                          ? isActive
                            ? 'bg-gradient-to-r from-[#427D9D] to-[#9BBEC8] text-[#001528] font-bold shadow-md shadow-[#427D9D]/30'
                            : 'bg-gradient-to-r from-[#427D9D]/20 to-[#9BBEC8]/10 text-white border border-[#9BBEC8]/30 hover:border-[#9BBEC8]/60 hover:bg-[#427D9D]/30 shadow-xs'
                          : isActive
                          ? 'bg-white/12 text-white font-semibold shadow-xs'
                          : 'text-white/70 hover:text-white hover:bg-white/5',
                        isCollapsed && item.isAI && !isActive && 'ring-1 ring-[#9BBEC8]/40'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          className={clsx(
                            'w-5 h-5 shrink-0 transition-transform group-hover:scale-110',
                            item.isAI && (isActive ? 'text-[#001528]' : 'text-[#9BBEC8]')
                          )}
                        />
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                        {!isCollapsed && (item.isAI && isAIChatLoading ? (
                          <span className="ml-auto text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider bg-amber-400 text-slate-950 flex items-center gap-1.5 shadow-sm animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-ping" />
                            Pensando...
                          </span>
                        ) : item.badge ? (
                          <span
                            className={clsx(
                              'ml-auto text-[10px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs',
                              item.isAI
                                ? isActive
                                  ? 'bg-[#001528] text-white'
                                  : 'bg-gradient-to-r from-[#9BBEC8] to-white text-[#002B5B]'
                                : 'bg-white/20 text-white'
                            )}
                          >
                            {item.badge}
                          </span>
                        ) : null)}
                        {isCollapsed && item.isAI && isAIChatLoading && (
                          <span className="absolute top-2 right-2 flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400" />
                          </span>
                        )}
                        {isCollapsed && (
                          <div className="absolute left-full ml-2 px-2.5 py-1 bg-[#0E141F] text-white text-xs font-semibold rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity z-50 shadow-md">
                            {item.label} {item.isAI && isAIChatLoading ? '(Pensando...)' : item.badge ? `(${item.badge})` : ''}
                          </div>
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Desktop Collapse Toggle Button */}
        <div className="p-3 border-t border-white/10 flex justify-end">
          <button
            onClick={onToggle}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-colors text-xs font-semibold"
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span>Recolher Menu</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
