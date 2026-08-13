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
} from 'lucide-react';
import { clsx } from 'clsx';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggle }) => {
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

  return (
    <aside
      className={clsx(
        'bg-[#002B5B] text-white flex flex-col transition-all duration-300 relative z-30 shrink-0 select-none shadow-lg',
        isCollapsed ? 'w-[72px]' : 'w-64'
      )}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center px-4 border-b border-white/10 justify-between">
        {!isCollapsed ? (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#427D9D] to-[#9BBEC8] flex items-center justify-center font-black text-white text-base shadow-sm">
              N
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold tracking-tight text-white text-lg leading-none">
                NEXUS
              </span>
              <span className="text-[10px] tracking-widest uppercase font-semibold text-[#9BBEC8] mt-0.5">
                ERP & AI Core
              </span>
            </div>
          </div>
        ) : (
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#427D9D] to-[#9BBEC8] flex items-center justify-center font-black text-white text-lg mx-auto shadow-sm">
            N
          </div>
        )}
      </div>

      {/* Navigation Items */}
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

      {/* Collapse Toggle Button */}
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
  );
};
