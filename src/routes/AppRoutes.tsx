import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { LoginPage } from '../modules/auth/LoginPage';
import { RegisterPage } from '../modules/auth/RegisterPage';
import { OverviewPage } from '../modules/dashboard/OverviewPage';
import { ProdutosPage } from '../modules/produtos/ProdutosPage';
import { VendasPage } from '../modules/vendas/VendasPage';
import { AIAssistantPage } from '../modules/ai/AIAssistantPage';
import { PessoasPage } from '../modules/pessoas/PessoasPage';
import { FinanceiroPage } from '../modules/financeiro/FinanceiroPage';
import { EmpresaPage } from '../modules/empresa/EmpresaPage';
import { TenantsManagementPage } from '../modules/empresa/TenantsManagementPage';
import { LandingPage } from '../modules/landing/LandingPage';
import { useAuthStore } from '../store/useAuthStore';

// Componente de proteção de rota exclusiva do Super Tenant ('demo')
const SuperTenantRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const tenantId = useAuthStore((state) => state.tenantId);
  if (tenantId?.toLowerCase() !== 'demo') {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Rotas públicas */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Rotas protegidas */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<OverviewPage />} />
          <Route path="/vendas" element={<VendasPage />} />
          <Route path="/produtos" element={<ProdutosPage />} />
          <Route path="/pessoas" element={<PessoasPage />} />
          <Route path="/financeiro" element={<FinanceiroPage />} />
          <Route path="/empresa" element={<EmpresaPage />} />
          <Route
            path="/tenants"
            element={
              <SuperTenantRoute>
                <TenantsManagementPage />
              </SuperTenantRoute>
            }
          />
          <Route path="/ai" element={<AIAssistantPage />} />
        </Route>
      </Route>

      {/* Redirecionamento padrão */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
