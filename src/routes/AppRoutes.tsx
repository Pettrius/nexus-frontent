import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Loader2 } from 'lucide-react';

// Lazy loading das páginas para máxima otimização de bundle e performance de carregamento
const LoginPage = lazy(() => import('../modules/auth/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('../modules/auth/RegisterPage').then(m => ({ default: m.RegisterPage })));
const OverviewPage = lazy(() => import('../modules/dashboard/OverviewPage').then(m => ({ default: m.OverviewPage })));
const ProdutosPage = lazy(() => import('../modules/produtos/ProdutosPage').then(m => ({ default: m.ProdutosPage })));
const VendasPage = lazy(() => import('../modules/vendas/VendasPage').then(m => ({ default: m.VendasPage })));
const AIAssistantPage = lazy(() => import('../modules/ai/AIAssistantPage').then(m => ({ default: m.AIAssistantPage })));
const PessoasPage = lazy(() => import('../modules/pessoas/PessoasPage').then(m => ({ default: m.PessoasPage })));
const FinanceiroPage = lazy(() => import('../modules/financeiro/FinanceiroPage').then(m => ({ default: m.FinanceiroPage })));
const EmpresaPage = lazy(() => import('../modules/empresa/EmpresaPage').then(m => ({ default: m.EmpresaPage })));
const TenantsManagementPage = lazy(() => import('../modules/empresa/TenantsManagementPage').then(m => ({ default: m.TenantsManagementPage })));

const PageLoaderFallback = () => (
  <div className="flex items-center justify-center min-h-[400px] w-full py-16">
    <div className="flex flex-col items-center gap-3">
      <Loader2 className="w-8 h-8 animate-spin text-[#002B5B] dark:text-[#427D9D]" />
      <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] tracking-wider uppercase">
        Carregando módulo...
      </span>
    </div>
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageLoaderFallback />}>
      <Routes>
        {/* Rotas públicas */}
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
            <Route path="/tenants" element={<TenantsManagementPage />} />
            <Route path="/ai" element={<AIAssistantPage />} />
          </Route>
        </Route>

        {/* Redirecionamento padrão */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
};
