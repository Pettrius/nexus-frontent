import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { authService } from '../services/authService';
import { TrocarSenhaObrigatoria } from '../modules/auth/TrocarSenhaObrigatoria';

/**
 * Porta de entrada da área autenticada.
 *
 * Além de exigir o token, carrega o perfil (papel e permissões) antes de liberar
 * as telas — assim o menu já nasce com os itens certos, em vez de piscar opções
 * que o usuário não pode abrir.
 */
export const ProtectedRoute: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const perfilCarregado = useAuthStore((state) => state.perfilCarregado);
  const deveTrocarSenha = useAuthStore((state) => state.deveTrocarSenha);
  const setPerfil = useAuthStore((state) => state.setPerfil);
  const logout = useAuthStore((state) => state.logout);

  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || perfilCarregado) return;

    let cancelado = false;
    authService
      .me()
      .then((me) => {
        if (!cancelado) setPerfil(me);
      })
      .catch((err) => {
        if (cancelado) return;
        // 401 já é tratado pelo interceptor (refresh ou logout). Aqui só cobrimos
        // o caso de o perfil não carregar por outro motivo.
        if (err?.response?.status !== 401) setFalhou(true);
      });

    return () => {
      cancelado = true;
    };
  }, [isAuthenticated, perfilCarregado, setPerfil]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (falhou) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center bg-[#F4F6F9] dark:bg-[#001528]">
        <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] max-w-md">
          Não foi possível carregar seu perfil de acesso. Verifique sua conexão e tente entrar novamente.
        </p>
        <button
          onClick={logout}
          className="text-sm font-semibold text-[#002B5B] dark:text-[#9BBEC8] hover:underline"
        >
          Voltar para o login
        </button>
      </div>
    );
  }

  if (!perfilCarregado) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6F9] dark:bg-[#001528]">
        <Loader2 className="w-6 h-6 animate-spin text-[#427D9D]" />
      </div>
    );
  }

  if (deveTrocarSenha) {
    return <TrocarSenhaObrigatoria />;
  }

  return <Outlet />;
};
