import React, { useState } from 'react';
import { KeyRound, Lock, ShieldAlert } from 'lucide-react';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const SENHA_MIN = 8;

/**
 * Tela bloqueante do primeiro acesso: o administrador definiu a senha, então o
 * funcionário precisa criar a sua antes de usar o sistema.
 */
export const TrocarSenhaObrigatoria: React.FC = () => {
  const setDeveTrocarSenha = useAuthStore((s) => s.setDeveTrocarSenha);
  const logout = useAuthStore((s) => s.logout);
  const addToast = useToastStore((s) => s.addToast);

  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (novaSenha.length < SENHA_MIN) {
      setErro(`A nova senha deve ter no mínimo ${SENHA_MIN} caracteres.`);
      return;
    }
    if (novaSenha !== confirmacao) {
      setErro('A confirmação não confere com a nova senha.');
      return;
    }

    setSalvando(true);
    try {
      await authService.alterarSenha({ senha_atual: senhaAtual, nova_senha: novaSenha });
      setDeveTrocarSenha(false);
      addToast({ type: 'success', message: 'Senha atualizada. Bom trabalho!' });
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setErro(typeof detail === 'string' ? detail : 'Não foi possível alterar a senha.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F4F6F9] dark:bg-[#001528] px-4 py-10">
      <div className="w-full max-w-md bg-white dark:bg-[#00223F] rounded-2xl border border-[#002B5B]/10 dark:border-white/10 shadow-sm p-6 sm:p-8">
        <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] dark:bg-[#78350F]/40 flex items-center justify-center mb-4">
          <ShieldAlert className="w-6 h-6 text-[#B45309] dark:text-[#FCD34D]" />
        </div>

        <h1 className="text-xl font-bold text-[#2E3644] dark:text-white">Crie sua senha de acesso</h1>
        <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] mt-1.5 mb-6">
          Sua senha atual foi definida por um administrador. Por segurança, escolha uma
          senha pessoal antes de continuar.
        </p>

        <form onSubmit={enviar} className="flex flex-col gap-4">
          <Input
            label="Senha atual"
            type="password"
            autoComplete="current-password"
            value={senhaAtual}
            onChange={(e) => setSenhaAtual(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />
          <Input
            label="Nova senha"
            type="password"
            autoComplete="new-password"
            value={novaSenha}
            onChange={(e) => setNovaSenha(e.target.value)}
            leftIcon={<KeyRound className="w-4 h-4" />}
            helperText={`Mínimo de ${SENHA_MIN} caracteres.`}
            required
          />
          <Input
            label="Confirme a nova senha"
            type="password"
            autoComplete="new-password"
            value={confirmacao}
            onChange={(e) => setConfirmacao(e.target.value)}
            leftIcon={<KeyRound className="w-4 h-4" />}
            required
          />

          {erro && (
            <div className="text-sm text-[#C63B3B] bg-[#C63B3B]/10 rounded-xl px-3.5 py-2.5">
              {erro}
            </div>
          )}

          <Button type="submit" isLoading={salvando} className="w-full mt-1">
            Salvar e continuar
          </Button>
          <button
            type="button"
            onClick={logout}
            className="text-xs text-[#5E6878] dark:text-[#9BBEC8] hover:underline mt-1"
          >
            Sair e entrar com outra conta
          </button>
        </form>
      </div>
    </div>
  );
};
