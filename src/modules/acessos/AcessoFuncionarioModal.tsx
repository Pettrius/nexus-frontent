import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, Mail, ShieldAlert, Trash2, UserCheck, UserX } from 'lucide-react';
import { usuarioService } from '../../services/usuarioService';
import { roleService } from '../../services/roleService';
import { Pessoa } from '../../types/pessoa';
import { Usuario } from '../../types/permissao';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { toast } from '../../store/useToastStore';
import { parseApiError } from '../../utils/apiError';

const SENHA_MIN = 8;

interface Props {
  pessoa: Pessoa | null;
  onClose: () => void;
}

/**
 * Cria e administra o login de um funcionário.
 *
 * O administrador define a senha inicial e a repassa à pessoa, que é obrigada a
 * trocá-la no primeiro acesso.
 */
export const AcessoFuncionarioModal: React.FC<Props> = ({ pessoa, onClose }) => {
  const queryClient = useQueryClient();
  const aberto = !!pessoa;

  const { data: usuarios = [], isLoading } = useQuery({
    queryKey: ['usuarios'],
    queryFn: usuarioService.listar,
    enabled: aberto,
  });

  const { data: papeis = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: roleService.listar,
    enabled: aberto,
  });

  const acesso: Usuario | undefined = usuarios.find((u) => u.pessoa_id === pessoa?.id);
  const papel = papeis.find((p) => p.id === pessoa?.role_id);

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    setEmail(pessoa?.email || '');
    setSenha('');
    setErro(null);
  }, [pessoa]);

  const aoFalhar = (err: unknown) => {
    const { message } = parseApiError(err);
    setErro(message);
  };

  const invalidar = () => {
    queryClient.invalidateQueries({ queryKey: ['usuarios'] });
    queryClient.invalidateQueries({ queryKey: ['pessoas'] });
  };

  const criarMutation = useMutation({
    mutationFn: () =>
      usuarioService.criar({ pessoa_id: pessoa!.id, email: email.trim(), senha }),
    onSuccess: () => {
      invalidar();
      toast.success(
        `Acesso criado. Informe a senha a ${pessoa?.nome} — ele(a) vai trocá-la no primeiro login.`
      );
      onClose();
    },
    onError: aoFalhar,
  });

  const alternarAtivoMutation = useMutation({
    mutationFn: () => usuarioService.atualizar(acesso!.id, { ativo: !acesso!.ativo }),
    onSuccess: (atualizado) => {
      invalidar();
      toast.success(atualizado.ativo ? 'Acesso liberado.' : 'Acesso bloqueado.');
    },
    onError: aoFalhar,
  });

  const redefinirMutation = useMutation({
    mutationFn: () => usuarioService.redefinirSenha(acesso!.id, senha),
    onSuccess: () => {
      invalidar();
      setSenha('');
      toast.success('Senha redefinida. A pessoa deverá trocá-la no próximo acesso.');
    },
    onError: aoFalhar,
  });

  const excluirMutation = useMutation({
    mutationFn: () => usuarioService.deletar(acesso!.id),
    onSuccess: () => {
      invalidar();
      toast.success('Acesso removido.');
      onClose();
    },
    onError: aoFalhar,
  });

  const senhaValida = senha.length >= SENHA_MIN;

  const enviarCriacao = (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    if (!senhaValida) {
      setErro(`A senha deve ter no mínimo ${SENHA_MIN} caracteres.`);
      return;
    }
    criarMutation.mutate();
  };

  return (
    <Modal
      isOpen={aberto}
      onClose={onClose}
      title="Acesso ao sistema"
      description={pessoa ? `Login de ${pessoa.nome}` : undefined}
      maxWidth="md"
    >
      {!pessoa ? null : !pessoa.is_funcionario ? (
        <Aviso>
          Só funcionários podem ter login. Marque <strong>{pessoa.nome}</strong> como colaborador
          no cadastro para liberar o acesso.
        </Aviso>
      ) : !pessoa.role_id ? (
        <Aviso>
          Defina um papel de acesso para <strong>{pessoa.nome}</strong> no cadastro antes de criar o
          login — sem papel a pessoa entra no sistema sem nenhuma permissão.
        </Aviso>
      ) : isLoading ? (
        <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] py-4">Carregando…</p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-[#002B5B]/5 dark:bg-white/5 px-4 py-3 text-sm">
            <span className="text-[#5E6878] dark:text-[#9BBEC8]">Papel de acesso: </span>
            <strong className="text-[#2E3644] dark:text-white">{papel?.nome || '—'}</strong>
          </div>

          {acesso ? (
            <>
              <div className="flex flex-col gap-1 text-sm">
                <div className="flex items-center gap-2 text-[#2E3644] dark:text-white">
                  <Mail className="w-4 h-4 text-[#5E6878] dark:text-[#9BBEC8]" />
                  {acesso.email}
                </div>
                <div className="text-xs text-[#5E6878] dark:text-[#9BBEC8] pl-6">
                  {acesso.ativo ? 'Acesso liberado' : 'Acesso bloqueado'}
                  {acesso.deve_trocar_senha && ' · aguardando troca de senha'}
                  {acesso.ultimo_login &&
                    ` · último login em ${new Date(acesso.ultimo_login).toLocaleDateString('pt-BR')}`}
                </div>
              </div>

              <div className="border-t border-[#002B5B]/10 dark:border-white/10 pt-4">
                <Input
                  label="Redefinir senha"
                  type="text"
                  placeholder="Nova senha temporária"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  leftIcon={<KeyRound className="w-4 h-4" />}
                  helperText={`Mínimo de ${SENHA_MIN} caracteres. A pessoa trocará no próximo acesso.`}
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2.5"
                  disabled={!senhaValida}
                  isLoading={redefinirMutation.isPending}
                  onClick={() => redefinirMutation.mutate()}
                >
                  Redefinir senha
                </Button>
              </div>

              {erro && <MensagemErro>{erro}</MensagemErro>}

              <div className="flex flex-wrap justify-between gap-2 border-t border-[#002B5B]/10 dark:border-white/10 pt-4">
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Trash2 className="w-4 h-4" />}
                  isLoading={excluirMutation.isPending}
                  onClick={() => excluirMutation.mutate()}
                >
                  Remover acesso
                </Button>
                <Button
                  variant={acesso.ativo ? 'outline' : 'primary'}
                  size="sm"
                  leftIcon={
                    acesso.ativo ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />
                  }
                  isLoading={alternarAtivoMutation.isPending}
                  onClick={() => alternarAtivoMutation.mutate()}
                >
                  {acesso.ativo ? 'Bloquear acesso' : 'Liberar acesso'}
                </Button>
              </div>
            </>
          ) : (
            <form onSubmit={enviarCriacao} className="flex flex-col gap-4">
              <Input
                label="E-mail de login"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="w-4 h-4" />}
                required
              />
              <Input
                label="Senha inicial"
                type="text"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                leftIcon={<KeyRound className="w-4 h-4" />}
                helperText={`Mínimo de ${SENHA_MIN} caracteres. Repasse à pessoa: ela troca no primeiro acesso.`}
                required
              />

              {erro && <MensagemErro>{erro}</MensagemErro>}

              <div className="flex justify-end gap-2 mt-1">
                <Button type="button" variant="ghost" onClick={onClose}>
                  Cancelar
                </Button>
                <Button type="submit" isLoading={criarMutation.isPending} disabled={!email.trim()}>
                  Criar acesso
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </Modal>
  );
};

const Aviso: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-start gap-3 rounded-xl bg-[#FEF3C7] dark:bg-[#78350F]/30 px-4 py-3.5">
    <ShieldAlert className="w-4 h-4 text-[#B45309] dark:text-[#FCD34D] mt-0.5 shrink-0" />
    <p className="text-sm text-[#92400E] dark:text-[#FDE68A]">{children}</p>
  </div>
);

const MensagemErro: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="text-sm text-[#C63B3B] bg-[#C63B3B]/10 rounded-xl px-3.5 py-2.5">{children}</div>
);
