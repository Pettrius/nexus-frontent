import React from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useThemeStore } from '../../store/useThemeStore';
import { LogOut, User, Building, Menu, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TopbarProps {
  onOpenMobileMenu?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu }) => {
  const { user, tenantId, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white dark:bg-[#001C3E] border-b border-[#002B5B]/8 dark:border-white/10 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs shrink-0 transition-colors duration-200">
      {/* Left section / Mobile menu button & Context badge */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          title="Abrir Menu de Navegação"
          className="md:hidden p-2 -ml-1 text-[#002B5B] dark:text-white hover:bg-[#F4F7FA] dark:hover:bg-white/10 active:bg-[#EDF1F6] rounded-xl transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 bg-[#F4F7FA] dark:bg-white/5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-[#002B5B]/8 dark:border-white/10 transition-colors">
          <Building className="w-4 h-4 text-[#002B5B] dark:text-[#9BBEC8] shrink-0" />
          <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] hidden xs:inline">Tenant:</span>
          <span className="text-xs font-bold text-[#002B5B] dark:text-white uppercase tracking-wider bg-[#002B5B]/10 dark:bg-white/15 px-2 py-0.5 rounded-md">
            {tenantId || '—'}
          </span>
        </div>
      </div>

      {/* Right section / Theme Switcher, User & Actions */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Theme Toggle Button (à esquerda do admin) */}
        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'light' ? 'Mudar para Modo Escuro' : 'Mudar para Modo Claro'}
          aria-label="Alternar tema"
          className="p-2 sm:p-2.5 text-[#002B5B] dark:text-amber-300 hover:bg-[#F4F7FA] dark:hover:bg-white/10 active:scale-95 rounded-xl transition-all flex items-center justify-center border border-transparent hover:border-[#002B5B]/10 dark:hover:border-white/10"
        >
          {theme === 'light' ? (
            <Moon className="w-5 h-5 text-[#002B5B] transition-transform duration-300 hover:-rotate-12" />
          ) : (
            <Sun className="w-5 h-5 text-amber-300 transition-transform duration-300 hover:rotate-45" />
          )}
        </button>

        {/* User Info */}
        <div className="flex items-center gap-3 pl-2 sm:pl-3 border-l border-[#002B5B]/10 dark:border-white/15">
          <div className="w-8 h-8 rounded-full bg-[#002B5B] dark:bg-white/20 dark:border dark:border-white/30 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
            {user?.nome ? user.nome.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-sm font-bold text-[#002B5B] dark:text-white leading-none">
              {user?.nome || user?.email}
            </span>
            {user?.role && (
              <span className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8] mt-0.5">{user.role}</span>
            )}
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          title="Sair do Sistema"
          className="p-2 text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#C63B3B] dark:hover:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/10 rounded-xl transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
