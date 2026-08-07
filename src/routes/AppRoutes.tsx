import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { LoginPage } from '../modules/auth/LoginPage';
import { OverviewPage } from '../modules/dashboard/OverviewPage';
import { ProdutosPage } from '../modules/produtos/ProdutosPage';
import { VendasPage } from '../modules/vendas/VendasPage';
import { AIAssistantPage } from '../modules/ai/AIAssistantPage';
import { PessoasPage } from '../modules/pessoas/PessoasPage';
import { FinanceiroPage } from '../modules/financeiro/FinanceiroPage';
import { EmpresaPage } from '../modules/empresa/EmpresaPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Rota pública */}
      <Route path="/login" element={<LoginPage />} />

      {/* Rotas protegidas */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<OverviewPage />} />
          <Route path="/vendas" element={<VendasPage />} />
          <Route path="/produtos" element={<ProdutosPage />} />
          <Route path="/pessoas" element={<PessoasPage />} />
          <Route path="/financeiro" element={<FinanceiroPage />} />
          <Route path="/empresa" element={<EmpresaPage />} />
          <Route path="/ai" element={<AIAssistantPage />} />
        </Route>
      </Route>

      {/* Redirecionamento padrão */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
