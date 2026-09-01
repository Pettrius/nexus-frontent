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
  Bot,
  ChevronLeft,
  ChevronRight,
  X,
  BrainCircuit,
} from 'lucide-react';
import { clsx } from 'clsx';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  onToggle,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const navItems = [
    { label: 'Visão Geral', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Vendas (PDV)', icon: ShoppingCart, path: '/vendas' },
    { label: 'Produtos & Estoque', icon: Package, path: '/produtos' },
    { label: 'Pessoas', icon: Users, path: '/pessoas' },
    { label: 'Financeiro', icon: DollarSign, path: '/financeiro' },
    { label: 'Empresa', icon: Building2, path: '/empresa' },
    { label: 'Gestão de Tenants', icon: Layers, path: '/tenants' },
    { label: 'Assistente IA', icon: Bot, path: '/ai', highlight: true },
  ];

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

        {/* Mobile Nav Links */}
        <nav className="flex-1 py-4 px-3.5 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={handleMobileNavClick}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3.5 px-4 py-3.5 rounded-xl font-semibold text-base transition-all duration-150',
                  isActive
                    ? 'bg-white/15 text-white shadow-sm border border-white/10'
                    : 'text-white/75 active:bg-white/10 hover:text-white',
                  item.highlight && !isActive && 'text-[#9BBEC8]'
                )
              }
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.highlight && (
                <span className="ml-auto text-[11px] bg-[#427D9D] text-white font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  AI
                </span>
              )}
            </NavLink>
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

        {/* Desktop Navigation Items */}
        <nav className="flex-1 py-4 px-2.5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 group relative',
                  isActive
                    ? 'bg-white/12 text-white font-semibold shadow-xs'
                    : 'text-white/70 hover:text-white hover:bg-white/5',
                  item.highlight && !isActive && 'text-[#9BBEC8]'
                )
              }
            >
              <item.icon className="w-5 h-5 shrink-0 transition-transform group-hover:scale-105" />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
              {!isCollapsed && item.highlight && (
                <span className="ml-auto text-[10px] bg-[#427D9D] text-white font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                  AI
                </span>
              )}
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-2.5 py-1 bg-[#0E141F] text-white text-xs font-semibold rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity z-50 shadow-md">
                  {item.label}
                </div>
              )}
            </NavLink>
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
