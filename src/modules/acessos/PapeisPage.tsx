import React, { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ShieldCheck,
  Plus,
  Trash2,
  Users,
  Lock,
  Save,
  Loader2,
  Info,
} from 'lucide-react';
import { clsx } from 'clsx';
import { roleService } from '../../services/roleService';
import { Role } from '../../types/permissao';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { toast } from '../../store/useToastStore';
import { parseApiError } from '../../utils/apiError';

export const PapeisPage: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: grupos = [], isLoading: carregandoCatalogo } = useQuery({
    queryKey: ['permissoes-catalogo'],
    queryFn: roleService.listarPermissoes,
    staleTime: 1000 * 60 * 30, // o catálogo só muda quando o backend muda
  });

  const { data: papeis = [], isLoading: carregandoPapeis } = useQuery({
    queryKey: ['roles'],
    queryFn: roleService.listar,
  });

  const [papelSelecionadoId, setPapelSelecionadoId] = useState<number | null>(null);
  const [marcadas, setMarcadas] = useState<Set<string>>(new Set());
  const [modalNovoAberto, setModalNovoAberto] = useState(false);
  const [novoNome, setNovoNome] = useState('');
  const [novaDescricao, setNovaDescricao] = useState('');
  const [papelParaExcluir, setPapelParaExcluir] = useState<Role | null>(null);

  const papelSelecionado = useMemo(
    () => papeis.find((p) => p.id === papelSelecionadoId) || null,
    [papeis, papelSelecionadoId]
  );

  // Seleciona o primeiro papel assim que a lista chega.
  useEffect(() => {
    if (papelSelecionadoId === null && papeis.length > 0) {
      setPapelSelecionadoId(papeis[0].id);
    }
  }, [papeis, papelSelecionadoId]);

  // Ao trocar de papel, recarrega as caixas marcadas a partir do servidor.
  useEffect(() => {
    setMarcadas(new Set(papelSelecionado?.permissoes || []));
  }, [papelSelecionado]);

  const totalCatalogo = useMemo(
    () => grupos.reduce((soma, g) => soma + g.permissoes.length, 0),
    [grupos]
  );

  const houveMudanca = useMemo(() => {
    if (!papelSelecionado) return false;
    const original = new Set(papelSelecionado.permissoes);
    if (original.size !== marcadas.size) return true;
    return [...marcadas].some((p) => !original.has(p));
  }, [papelSelecionado, marcadas]);

  const salvarMutation = useMutation({
    mutationFn: (dados: { id: number; permissoes: string[] }) =>
      roleService.definirPermissoes(dados.id, dados.permissoes),
    onSuccess: (papel) => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success(`Permissões de "${papel.nome}" atualizadas.`);
    },
    onError: (err) => toast.error(parseApiError(err).message),
  });

  const criarMutation = useMutation({
    mutationFn: () =>
      roleService.criar({ nome: novoNome.trim(), descricao: novaDescricao.trim() || null, permissoes: [] }),
    onSuccess: (papel) => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      setModalNovoAberto(false);
      setNovoNome('');
      setNovaDescricao('');
      setPapelSelecionadoId(papel.id);
      toast.success(`Papel "${papel.nome}" criado. Marque as permissões dele abaixo.`);
    },
    onError: (err) => toast.error(parseApiError(err).message),
  });

  const excluirMutation = useMutation({
    mutationFn: (id: number) => roleService.deletar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      setPapelSelecionadoId(null);
      setPapelParaExcluir(null);
      toast.success('Papel excluído.');
    },
    onError: (err) => {
      toast.error(parseApiError(err).message);
      setPapelParaExcluir(null);
    },
  });

  const alternar = (chave: string) => {
    setMarcadas((atual) => {
      const nova = new Set(atual);
      if (nova.has(chave)) nova.delete(chave);
      else nova.add(chave);
      return nova;
    });
  };

  const alternarGrupo = (chaves: string[], marcarTodas: boolean) => {
    setMarcadas((atual) => {
      const nova = new Set(atual);
      chaves.forEach((c) => (marcarTodas ? nova.add(c) : nova.delete(c)));
      return nova;
    });
  };

  const somenteLeitura = !!papelSelecionado?.is_admin;

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#2E3644] dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#427D9D]" />
            Papéis & Acessos
          </h1>
          <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] mt-1">
            Defina o que cada papel pode fazer. Cada funcionário recebe um papel na tela de Pessoas.
          </p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setModalNovoAberto(true)}>
          Novo papel
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-5">
        {/* Lista de papéis */}
        <aside className="flex flex-col gap-2">
          {carregandoPapeis && (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-5 h-5 animate-spin text-[#427D9D]" />
            </div>
          )}

          {papeis.map((papel) => (
            <button
              key={papel.id}
              onClick={() => setPapelSelecionadoId(papel.id)}
              className={clsx(
                'text-left rounded-xl border px-4 py-3 transition-all',
                papel.id === papelSelecionadoId
                  ? 'border-[#427D9D] bg-[#427D9D]/8 dark:bg-[#427D9D]/15'
                  : 'border-[#002B5B]/10 dark:border-white/10 bg-white dark:bg-[#00223F] hover:border-[#427D9D]/50'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-[#2E3644] dark:text-white truncate">
                  {papel.nome}
                </span>
                {papel.is_admin && (
                  <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#002B5B] dark:bg-[#427D9D] text-white">
                    Total
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 mt-1.5 text-[11px] text-[#5E6878] dark:text-[#9BBEC8]">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {papel.total_funcionarios}
                </span>
                <span>
                  {papel.is_admin
                    ? 'Acesso total'
                    : `${papel.permissoes.length} de ${totalCatalogo} permissões`}
                </span>
              </div>
            </button>
          ))}
        </aside>

        {/* Matriz de permissões */}
        <section className="bg-white dark:bg-[#00223F] rounded-2xl border border-[#002B5B]/10 dark:border-white/10 p-5">
          {!papelSelecionado && !carregandoPapeis && (
            <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] py-10 text-center">
              Selecione um papel para ver as permissões.
            </p>
          )}

          {papelSelecionado && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4 border-b border-[#002B5B]/10 dark:border-white/10">
                <div>
                  <h2 className="font-bold text-[#2E3644] dark:text-white">{papelSelecionado.nome}</h2>
                  {papelSelecionado.descricao && (
                    <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] mt-0.5">
                      {papelSelecionado.descricao}
                    </p>
                  )}
                </div>
                {!somenteLeitura && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Trash2 className="w-4 h-4" />}
                      onClick={() => setPapelParaExcluir(papelSelecionado)}
                    >
                      Excluir
                    </Button>
                    <Button
                      size="sm"
                      leftIcon={<Save className="w-4 h-4" />}
                      disabled={!houveMudanca}
                      isLoading={salvarMutation.isPending}
                      onClick={() =>
                        salvarMutation.mutate({
                          id: papelSelecionado.id,
                          permissoes: [...marcadas],
                        })
                      }
                    >
                      Salvar permissões
                    </Button>
                  </div>
                )}
              </div>

              {somenteLeitura ? (
                <div className="flex items-start gap-3 mt-5 rounded-xl bg-[#002B5B]/5 dark:bg-white/5 px-4 py-3.5">
                  <Lock className="w-4 h-4 text-[#5E6878] dark:text-[#9BBEC8] mt-0.5 shrink-0" />
                  <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8]">
                    O papel <strong>{papelSelecionado.nome}</strong> tem acesso total ao sistema,
                    incluindo funções que forem adicionadas no futuro. Por isso ele não pode ser
                    editado nem excluído — é a garantia de que a empresa nunca fica sem administrador.
                  </p>
                </div>
              ) : (
                <>
                  {carregandoCatalogo && (
                    <div className="flex items-center justify-center py-10">
                      <Loader2 className="w-5 h-5 animate-spin text-[#427D9D]" />
                    </div>
                  )}

                  <div className="flex flex-col gap-6 mt-5">
                    {grupos.map((grupo) => {
                      const chaves = grupo.permissoes.map((p) => p.chave);
                      const todasMarcadas = chaves.every((c) => marcadas.has(c));

                      return (
                        <div key={grupo.grupo}>
                          <div className="flex items-center justify-between gap-3 mb-2.5">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8]">
                              {grupo.grupo}
                            </h3>
                            <button
                              type="button"
                              onClick={() => alternarGrupo(chaves, !todasMarcadas)}
                              className="text-xs font-semibold text-[#427D9D] hover:underline"
                            >
                              {todasMarcadas ? 'Desmarcar todas' : 'Marcar todas'}
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {grupo.permissoes.map((permissao) => (
                              <label
                                key={permissao.chave}
                                className={clsx(
                                  'flex items-start gap-3 rounded-xl border px-3.5 py-2.5 cursor-pointer transition-all',
                                  marcadas.has(permissao.chave)
                                    ? 'border-[#427D9D] bg-[#427D9D]/8 dark:bg-[#427D9D]/12'
                                    : 'border-[#002B5B]/10 dark:border-white/10 hover:border-[#427D9D]/40'
                                )}
                              >
                                <input
                                  type="checkbox"
                                  checked={marcadas.has(permissao.chave)}
                                  onChange={() => alternar(permissao.chave)}
                                  className="mt-0.5 w-4 h-4 accent-[#427D9D] cursor-pointer"
                                />
                                <span className="flex flex-col">
                                  <span className="text-sm font-medium text-[#2E3644] dark:text-white">
                                    {permissao.rotulo}
                                  </span>
                                  <span className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                                    {permissao.descricao}
                                  </span>
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-start gap-2.5 mt-6 pt-4 border-t border-[#002B5B]/10 dark:border-white/10">
                    <Info className="w-4 h-4 text-[#5E6878] dark:text-[#9BBEC8] mt-0.5 shrink-0" />
                    <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                      As mudanças valem na próxima ação do funcionário — ele não precisa sair e
                      entrar de novo.
                    </p>
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </div>

      {/* Modal: novo papel */}
      <Modal
        isOpen={modalNovoAberto}
        onClose={() => setModalNovoAberto(false)}
        title="Novo papel"
        description="Crie o papel e, em seguida, marque as permissões dele."
        maxWidth="md"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Nome do papel"
            placeholder="Ex.: Gerente de Estoque"
            value={novoNome}
            onChange={(e) => setNovoNome(e.target.value)}
            autoFocus
          />
          <Input
            label="Descrição (opcional)"
            placeholder="O que esta pessoa faz no dia a dia"
            value={novaDescricao}
            onChange={(e) => setNovaDescricao(e.target.value)}
          />
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="ghost" onClick={() => setModalNovoAberto(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => criarMutation.mutate()}
              isLoading={criarMutation.isPending}
              disabled={!novoNome.trim()}
            >
              Criar papel
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={!!papelParaExcluir}
        onClose={() => setPapelParaExcluir(null)}
        onConfirm={() => {
          if (papelParaExcluir) excluirMutation.mutate(papelParaExcluir.id);
        }}
        variant="danger"
        title="Excluir papel"
        description="Funcionários com este papel precisam receber outro antes da exclusão."
        itemName={papelParaExcluir?.nome}
        confirmText="Excluir"
      />
    </div>
  );
};
