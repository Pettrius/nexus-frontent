import { useCallback } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { Permissao } from '../types/permissao';

/**
 * Consulta as permissões do usuário logado para esconder menus, botões e rotas.
 *
 * Isto é conveniência de interface, não segurança: o bloqueio real acontece no
 * backend, em cada endpoint. Nunca confie apenas nesta checagem.
 */
export const usePermissao = () => {
  const permissoes = useAuthStore((state) => state.permissoes);
  const role = useAuthStore((state) => state.role);
  const isPlatformAdmin = useAuthStore((state) => state.isPlatformAdmin);
  const perfilCarregado = useAuthStore((state) => state.perfilCarregado);

  const isAdmin = !!role?.is_admin;

  const pode = useCallback(
    (permissao: Permissao | string) => isAdmin || permissoes.includes(permissao),
    [isAdmin, permissoes]
  );

  const podeAlguma = useCallback(
    (lista: (Permissao | string)[]) => isAdmin || lista.some((p) => permissoes.includes(p)),
    [isAdmin, permissoes]
  );

  const podeTodas = useCallback(
    (lista: (Permissao | string)[]) => isAdmin || lista.every((p) => permissoes.includes(p)),
    [isAdmin, permissoes]
  );

  return { pode, podeAlguma, podeTodas, isAdmin, isPlatformAdmin, perfilCarregado, role };
};
