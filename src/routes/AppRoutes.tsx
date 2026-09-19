import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { PermissionRoute, SuperTenantRoute } from './PermissionRoute';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { LoginPage } from '../modules/auth/LoginPage';
import { RegisterPage } from '../modules/auth/RegisterPage';
import { OverviewPage } from '../modules/dashboard/OverviewPage';
import { ProdutosPage } from '../modules/produtos/ProdutosPage';
import { VendasPage } from '../modules/vendas/VendasPage';
import { AIAssistantPage } from '../modules/ai/AIAssistantPage';
import { PessoasPage } from '../modules/pessoas/PessoasPage';
import { PapeisPage } from '../modules/acessos/PapeisPage';
import { FinanceiroPage } from '../modules/financeiro/FinanceiroPage';
import { EmpresaPage } from '../modules/empresa/EmpresaPage';
import { TenantsManagementPage } from '../modules/empresa/TenantsManagementPage';
import { LandingPage } from '../modules/landing/LandingPage';
import { P } from '../types/permissao';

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
          <Route
            path="/dashboard"
            element={
              <PermissionRoute permissao={P.VENDAS_LER}>
                <OverviewPage />
              </PermissionRoute>
            }
          />
          <Route
            path="/vendas"
            element={
              <PermissionRoute permissao={P.VENDAS_LER}>
                <VendasPage />
              </PermissionRoute>
            }
          />
          <Route
            path="/produtos"
            element={
              <PermissionRoute permissao={P.PRODUTOS_LER}>
                <ProdutosPage />
              </PermissionRoute>
            }
          />
          <Route
            path="/pessoas"
            element={
              <PermissionRoute permissao={P.PESSOAS_LER}>
                <PessoasPage />
              </PermissionRoute>
            }
          />
          <Route
            path="/acessos"
            element={
              <PermissionRoute permissao={P.PAPEIS_GERENCIAR}>
                <PapeisPage />
              </PermissionRoute>
            }
          />
          <Route
            path="/financeiro"
            element={
              <PermissionRoute permissao={P.FINANCEIRO_LER}>
                <FinanceiroPage />
              </PermissionRoute>
            }
          />
          <Route
            path="/empresa"
            element={
              <PermissionRoute permissao={P.EMPRESA_LER}>
                <EmpresaPage />
              </PermissionRoute>
            }
          />
          <Route
            path="/tenants"
            element={
              <SuperTenantRoute>
                <TenantsManagementPage />
              </SuperTenantRoute>
            }
          />
          <Route
            path="/ai"
            element={
              <PermissionRoute permissao={P.IA_USAR}>
                <AIAssistantPage />
              </PermissionRoute>
            }
          />
        </Route>
      </Route>

      {/* Redirecionamento padrão */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
