import React from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { usePermissao } from '../hooks/usePermissao';
import { Permissao } from '../types/permissao';

export const SemAcesso: React.FC<{ mensagem?: string }> = ({ mensagem }) => (
  <div className="flex flex-col items-center justify-center text-center gap-3 py-20 px-6">
    <div className="w-14 h-14 rounded-2xl bg-[#002B5B]/5 dark:bg-white/5 flex items-center justify-center">
      <Lock className="w-6 h-6 text-[#5E6878] dark:text-[#9BBEC8]" />
    </div>
    <h2 className="text-lg font-bold text-[#2E3644] dark:text-white">Área restrita</h2>
    <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] max-w-sm">
      {mensagem ||
        'Seu perfil de acesso não inclui esta área. Se você precisa dela, peça ao administrador da empresa para ajustar o seu papel.'}
    </p>
    <Link
      to="/dashboard"
      className="text-sm font-semibold text-[#002B5B] dark:text-[#9BBEC8] hover:underline mt-1"
    >
      Voltar para o início
    </Link>
  </div>
);

/**
 * Protege uma rota por permissão. Exibe um aviso em vez de redirecionar, para
 * não criar laço quando a própria rota de destino também é restrita.
 */
export const PermissionRoute: React.FC<{
  permissao: Permissao | string;
  children: React.ReactNode;
}> = ({ permissao, children }) => {
  const { pode } = usePermissao();
  if (!pode(permissao)) return <SemAcesso />;
  return <>{children}</>;
};

/** Rota exclusiva do tenant administrador da plataforma. */
export const SuperTenantRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isPlatformAdmin } = usePermissao();
  if (!isPlatformAdmin) {
    return (
      <SemAcesso mensagem="Esta área é exclusiva do administrador da plataforma IntelliData." />
    );
  }
  return <>{children}</>;
};
