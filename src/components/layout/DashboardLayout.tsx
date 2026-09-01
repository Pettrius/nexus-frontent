import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useThemeStore } from '../../store/useThemeStore';
import { clsx } from 'clsx';

export const DashboardLayout: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { theme } = useThemeStore();

  return (
    <div className={clsx('flex h-screen overflow-hidden transition-colors duration-200', theme === 'dark' ? 'dark bg-[#001528] text-white' : 'bg-[#F4F7FA] text-[#2E3644]')}>
      <Sidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed(!isCollapsed)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar onOpenMobileMenu={() => setIsMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-5 lg:p-6 2xl:p-8 bg-[#F4F7FA] dark:bg-[#001528] transition-colors duration-200">
          <div className="w-full max-w-[1840px] 2xl:max-w-[2040px] mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
