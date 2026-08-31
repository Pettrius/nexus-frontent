import React from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { LogOut, User, Building, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TopbarProps {
  onOpenMobileMenu?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu }) => {
  const { user, tenantId, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white border-b border-[#002B5B]/8 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs shrink-0">
      {/* Left section / Mobile menu button & Context badge */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          title="Abrir Menu de Navegação"
          className="md:hidden p-2 -ml-1 text-[#002B5B] hover:bg-[#F4F7FA] active:bg-[#EDF1F6] rounded-xl transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 bg-[#F4F7FA] px-2.5 sm:px-3 py-1.5 rounded-xl border border-[#002B5B]/8">
          <Building className="w-4 h-4 text-[#002B5B] shrink-0" />
          <span className="text-xs font-semibold text-[#5E6878] hidden xs:inline">Tenant:</span>
          <span className="text-xs font-bold text-[#002B5B] uppercase tracking-wider bg-[#002B5B]/10 px-2 py-0.5 rounded-md">
            {tenantId || 'demo'}
          </span>
        </div>
      </div>

      {/* Right section / User & Actions */}
      <div className="flex items-center gap-4">
        {/* User Info */}
        <div className="flex items-center gap-3 pl-3 border-l border-[#002B5B]/10">
          <div className="w-8 h-8 rounded-full bg-[#002B5B] text-white flex items-center justify-center font-bold text-xs shadow-xs">
            {user?.nome ? user.nome.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-sm font-bold text-[#002B5B] leading-none">
              {user?.nome || 'Operador IntelliData'}
            </span>
            <span className="text-[11px] text-[#5E6878] mt-0.5">{user?.email || 'admin@demo.com'}</span>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          title="Sair do Sistema"
          className="p-2 text-[#5E6878] hover:text-[#C63B3B] hover:bg-[#FBE6E6] rounded-xl transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
