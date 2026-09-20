import { useCallback } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { Permissao } from '../types/permissao';

export const SEM_PERMISSAO = 'Seu perfil de acesso não permite esta ação. Fale com o administrador da empresa.';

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

  /**
   * Props para um botão de ação: desabilita e explica o motivo quando o papel
   * não permite. Mantém o botão visível, para o usuário saber que a função
   * existe e poder pedir acesso ao administrador.
   */
  const propsAcao = useCallback(
    (permissao: Permissao | string, titulo: string) => {
      const permitido = pode(permissao);
      return {
        disabled: !permitido,
        title: permitido ? titulo : SEM_PERMISSAO,
      };
    },
    [pode]
  );

  return { pode, podeAlguma, podeTodas, propsAcao, isAdmin, isPlatformAdmin, perfilCarregado, role };
};
