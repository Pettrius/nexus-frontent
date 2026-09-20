import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pessoaService } from '../../services/pessoaService';
import { Pessoa, PessoaPayload } from '../../types/pessoa';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Pagination } from '../../components/ui/Pagination';
import { FormErrorAlert } from '../../components/ui/FormErrorAlert';
import { toast } from '../../store/useToastStore';
import { parseApiError } from '../../utils/apiError';
import {
  TableContainer,
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableLoading,
  TableEmpty,
  TableActions,
  TableActionButton,
} from '../../components/ui/Table';
import {
  Users,
  Plus,
  Search,
  Trash2,
  Pencil,
  Mail,
  Phone,
  MapPin,
  Loader2,
  AlertCircle,
  Building2,
  KeyRound,
  BarChart3,
} from 'lucide-react';
import { usePermissao, SEM_PERMISSAO } from '../../hooks/usePermissao';
import { P } from '../../types/permissao';
import { roleService } from '../../services/roleService';
import { AcessoFuncionarioModal } from '../acessos/AcessoFuncionarioModal';
import { VisaoPessoaModal } from './VisaoPessoaModal';
import { maskCpfCnpj, maskPhone, maskCep, unmask } from '../../utils/masks';
import {
  validateCpfCnpj,
  validatePhone,
  validateCep,
  validateEmail,
} from '../../utils/validators';

const ESTADOS_BRASIL = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

interface FormErrors {
  nome?: string;
  cpf_cnpj?: string;
  telefone?: string;
  email?: string;
  cep?: string;
  submit?: string;
}

const initialFormState: PessoaPayload = {
  nome: '',
  cpf_cnpj: '',
  email: '',
  telefone: '',
  cep: '',
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
  is_cliente: true,
  is_fornecedor: false,
  is_funcionario: false,
  role_id: null,
};

export const PessoasPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPessoa, setSelectedPessoa] = useState<Pessoa | null>(null);
  const [formData, setFormData] = useState<PessoaPayload>(initialFormState);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [isSearchingCep, setIsSearchingCep] = useState(false);

  // Acesso ao sistema (login) do funcionário selecionado
  const [pessoaAcesso, setPessoaAcesso] = useState<Pessoa | null>(null);

  // Visão consolidada (compras + financeiro) da pessoa selecionada
  const [pessoaVisao, setPessoaVisao] = useState<Pessoa | null>(null);

  const { pode, propsAcao } = usePermissao();
  const podeCriar = pode(P.PESSOAS_CRIAR);
  const podeEditar = pode(P.PESSOAS_EDITAR);
  const podeExcluir = pode(P.PESSOAS_EXCLUIR);
  const podeGerenciarAcessos = pode(P.USUARIOS_GERENCIAR);
  // A visão do cliente só aparece para quem enxerga ao menos uma das duas áreas
  const podeVerCompras = pode(P.VENDAS_LER);
  const podeVerFinanceiro = pode(P.FINANCEIRO_LER);
  const podeVerVisao = podeVerCompras || podeVerFinanceiro;
  // Definir papel altera o nível de acesso: exclusivo de quem gerencia papéis.
  const podeDefinirPapel = pode(P.PAPEIS_GERENCIAR);

  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { data: pessoas = [], isLoading } = useQuery({
    queryKey: ['pessoas'],
    queryFn: () => pessoaService.listar({ limit: 200 }),
  });

  // Papéis disponíveis para o select de colaborador
  const { data: papeis = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: roleService.listar,
  });

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPessoa(null);
    setFormData(initialFormState);
    setFormErrors({});
  };

  const handleOpenCreate = () => {
    setSelectedPessoa(null);
    setFormData(initialFormState);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (pessoa: Pessoa) => {
    setSelectedPessoa(pessoa);
    setFormData({
      nome: pessoa.nome || '',
      cpf_cnpj: pessoa.cpf_cnpj ? maskCpfCnpj(pessoa.cpf_cnpj) : '',
      email: pessoa.email || '',
      telefone: pessoa.telefone ? maskPhone(pessoa.telefone) : '',
      cep: pessoa.cep ? maskCep(pessoa.cep) : '',
      logradouro: pessoa.logradouro || '',
      numero: pessoa.numero || '',
      complemento: pessoa.complemento || '',
      bairro: pessoa.bairro || '',
      cidade: pessoa.cidade || '',
      uf: pessoa.uf || '',
      is_cliente: Boolean(pessoa.is_cliente),
      is_fornecedor: Boolean(pessoa.is_fornecedor),
      is_funcionario: Boolean(pessoa.is_funcionario),
      role_id: pessoa.role_id,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Consulta automática no ViaCEP ao sair do campo CEP
  const handleCepBlur = async () => {
    const clean = unmask(formData.cep);
    if (clean.length === 8) {
      try {
        setIsSearchingCep(true);
        const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`);
        const data = await res.json();
        if (!data.erro) {
          setFormData((prev) => ({
            ...prev,
            logradouro: data.logradouro || prev.logradouro,
            bairro: data.bairro || prev.bairro,
            cidade: data.localidade || prev.cidade,
            uf: data.uf || prev.uf,
          }));
          setFormErrors((prev) => ({ ...prev, cep: undefined }));
        } else {
          setFormErrors((prev) => ({ ...prev, cep: 'CEP não localizado nos Correios.' }));
        }
      } catch {
        // Ignora silenciosamente caso não haja conexão com o ViaCEP
      } finally {
        setIsSearchingCep(false);
      }
    }
  };

  const createMutation = useMutation({
    mutationFn: (payload: PessoaPayload) => pessoaService.criar(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pessoas'] });
      toast.success('Pessoa cadastrada com sucesso!');
      handleCloseModal();
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(err, 'Erro ao cadastrar pessoa. Verifique os dados.');
      setFormErrors((prev) => ({
        ...prev,
        submit: parsed.message,
        cpf_cnpj: parsed.field === 'cpf_cnpj' ? parsed.message : prev.cpf_cnpj,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<PessoaPayload> }) =>
      pessoaService.atualizar(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pessoas'] });
      toast.success('Dados da pessoa atualizados com sucesso!');
      handleCloseModal();
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(err, 'Erro ao atualizar dados da pessoa.');
      setFormErrors((prev) => ({
        ...prev,
        submit: parsed.message,
        cpf_cnpj: parsed.field === 'cpf_cnpj' ? parsed.message : prev.cpf_cnpj,
      }));
    },
  });

  const [pessoaToDelete, setPessoaToDelete] = useState<Pessoa | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: (id: number) => pessoaService.deletar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pessoas'] });
      toast.success('Cadastro excluído com sucesso!');
      setPessoaToDelete(null);
      setDeleteError(null);
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(
        err,
        'Não foi possível excluir este cadastro. Verifique se ele possui movimentações ativas no sistema.'
      );
      setDeleteError(parsed.message);
    },
  });

  const handleOpenDelete = (pessoa: Pessoa) => {
    setDeleteError(null);
    setPessoaToDelete(pessoa);
  };

  const handleConfirmDelete = () => {
    if (pessoaToDelete) {
      deleteMutation.mutate(pessoaToDelete.id);
    }
  };

  const filteredPessoas = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    const termDigits = unmask(term);

    return pessoas.filter((p) => {
      const matchNome = p.nome.toLowerCase().includes(term);
      const matchEmail = Boolean(p.email && p.email.toLowerCase().includes(term));
      const matchCidade = Boolean(p.cidade && p.cidade.toLowerCase().includes(term));
      const matchBairro = Boolean(p.bairro && p.bairro.toLowerCase().includes(term));
      const matchCpf = Boolean(
        p.cpf_cnpj &&
          (p.cpf_cnpj.toLowerCase().includes(term) ||
            (termDigits && unmask(p.cpf_cnpj).includes(termDigits)))
      );
      const matchTel = Boolean(
        p.telefone &&
          (p.telefone.includes(term) || (termDigits && unmask(p.telefone).includes(termDigits)))
      );

      return matchNome || matchEmail || matchCidade || matchBairro || matchCpf || matchTel;
    });
  }, [pessoas, searchTerm]);

  // Reseta página ao buscar ou alterar tamanho da página
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const totalPages = Math.ceil(filteredPessoas.length / itemsPerPage) || 1;
  const paginatedPessoas = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPessoas.slice(start, start + itemsPerPage);
  }, [filteredPessoas, currentPage, itemsPerPage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const errors: FormErrors = {};

    // 1. Validação do campo obrigatório Nome
    if (!formData.nome.trim()) {
      errors.nome = 'O nome completo / razão social é obrigatório.';
    }

    // 2. Validações dos campos opcionais (caso preenchidos)
    if (formData.cpf_cnpj?.trim() && !validateCpfCnpj(formData.cpf_cnpj)) {
      errors.cpf_cnpj = 'CPF ou CNPJ inválido. Digite 11 dígitos para CPF ou 14 para CNPJ válidos.';
    }

    if (formData.telefone?.trim() && !validatePhone(formData.telefone)) {
      errors.telefone = 'Telefone inválido. Informe o DDD e o número completo.';
    }

    if (formData.email?.trim() && !validateEmail(formData.email)) {
      errors.email = 'E-mail em formato inválido.';
    }

    if (formData.cep?.trim() && !validateCep(formData.cep)) {
      errors.cep = 'CEP deve conter exatamente 8 dígitos.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    // Limpa pontuações para salvar no banco de dados de forma consistente
    const payloadToSend: PessoaPayload = {
      ...formData,
      nome: formData.nome.trim(),
      cpf_cnpj: unmask(formData.cpf_cnpj) || undefined,
      telefone: unmask(formData.telefone) || undefined,
      email: formData.email?.trim() || undefined,
      cep: unmask(formData.cep) || undefined,
      logradouro: formData.logradouro?.trim() || undefined,
      numero: formData.numero?.trim() || undefined,
      complemento: formData.complemento?.trim() || undefined,
      bairro: formData.bairro?.trim() || undefined,
      cidade: formData.cidade?.trim() || undefined,
      uf: formData.uf?.trim()?.toUpperCase() || undefined,
    };

    setFormErrors({});
    if (selectedPessoa) {
      updateMutation.mutate({ id: selectedPessoa.id, payload: payloadToSend });
    } else {
      createMutation.mutate(payloadToSend);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#002B5B] dark:text-white tracking-tight flex items-center gap-2">
            <Users className="w-7 h-7 text-[#002B5B] dark:text-white" />
            Pessoas (Clientes, Fornecedores & Colaboradores)
          </h1>
          <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] mt-1">
            Gerencie cadastros completos, endereços e papéis comerciais da sua empresa.
          </p>
        </div>

        <span title={podeCriar ? undefined : SEM_PERMISSAO}>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={handleOpenCreate}
            disabled={!podeCriar}
          >
            Cadastrar Pessoa
          </Button>
        </span>
      </div>

      {/* Container Unificado de Pessoas */}
      <TableContainer>
        {/* Barra de Busca */}
        <div className="p-4 sm:p-5 border-b border-[#002B5B]/8 dark:border-white/10">
          <Input
            placeholder="Buscar por Nome, Documento, Contato, Bairro ou Cidade..."
            leftIcon={<Search className="w-4 h-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Tabela de Pessoas */}
        <Table>
          <TableHeader>
            <TableHead>Nome / Documento</TableHead>
            <TableHead>Contato</TableHead>
            <TableHead>Endereço</TableHead>
            <TableHead>Classificação</TableHead>
            <TableHead align="right">Ações</TableHead>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableLoading colSpan={5} message="Carregando pessoas..." />
            ) : filteredPessoas.length === 0 ? (
              <TableEmpty
                colSpan={5}
                message={
                  searchTerm
                    ? 'Nenhuma pessoa localizada para esta busca.'
                    : 'Nenhuma pessoa cadastrada ainda.'
                }
              />
            ) : (
              paginatedPessoas.map((p) => (
                <TableRow key={p.id}>
                  {/* Coluna 1: Nome e Documento */}
                  <TableCell>
                    <span className="font-bold text-[#002B5B] dark:text-white block">{p.nome}</span>
                    <span className="text-xs text-[#5E6878] dark:text-[#9BBEC8] font-mono">
                      {p.cpf_cnpj ? maskCpfCnpj(p.cpf_cnpj) : 'Sem documento'}
                    </span>
                  </TableCell>

                  {/* Coluna 2: Contato */}
                  <TableCell>
                    <div className="space-y-1 text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                      {p.telefone && (
                        <div className="flex items-center gap-1.5 font-medium text-[#2E3644] dark:text-slate-200">
                          <Phone className="w-3.5 h-3.5 text-[#2F9E6D] dark:text-emerald-400 shrink-0" />
                          <span>{maskPhone(p.telefone)}</span>
                        </div>
                      )}
                      {p.email && (
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#427D9D] dark:text-sky-300 shrink-0" />
                          <span className="truncate max-w-[180px]">{p.email}</span>
                        </div>
                      )}
                      {!p.telefone && !p.email && (
                        <span className="italic text-[#8B95A3] dark:text-[#9BBEC8]/50">
                          Sem contato
                        </span>
                      )}
                    </div>
                  </TableCell>

                  {/* Coluna 3: Localização / Endereço */}
                  <TableCell>
                    {p.cidade || p.logradouro ? (
                      <div className="space-y-0.5 text-xs">
                        {p.cidade && (
                          <div className="flex items-center gap-1 font-semibold text-[#002B5B] dark:text-sky-200">
                            <MapPin className="w-3.5 h-3.5 text-[#427D9D] dark:text-sky-400 shrink-0" />
                            <span>
                              {p.cidade}
                              {p.uf ? ` - ${p.uf}` : ''}
                            </span>
                          </div>
                        )}
                        {p.logradouro && (
                          <span
                            className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8]/80 block truncate max-w-[220px]"
                            title={`${p.logradouro}${p.numero ? `, ${p.numero}` : ''}${
                              p.bairro ? ` - ${p.bairro}` : ''
                            }${p.cep ? ` (${maskCep(p.cep)})` : ''}`}
                          >
                            {p.logradouro}
                            {p.numero ? `, ${p.numero}` : ''}
                            {p.bairro ? ` - ${p.bairro}` : ''}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-[#8B95A3] dark:text-[#9BBEC8]/60 italic">
                        Não informado
                      </span>
                    )}
                  </TableCell>

                  {/* Coluna 4: Classificação */}
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {p.is_cliente && <Badge variant="info">Cliente</Badge>}
                      {p.is_fornecedor && <Badge variant="warning">Fornecedor</Badge>}
                      {p.is_funcionario && (
                        <Badge variant="success">
                          {papeis.find((r) => r.id === p.role_id)?.nome || 'Colaborador'}
                        </Badge>
                      )}
                      {p.is_funcionario && !p.role_id && (
                        <Badge variant="warning">Sem papel</Badge>
                      )}
                    </div>
                  </TableCell>

                  {/* Coluna 5: Ações */}
                  <TableCell align="right">
                    <TableActions>
                      {podeVerVisao && (
                        <TableActionButton
                          variant="info"
                          title="Compras e financeiro desta pessoa"
                          icon={<BarChart3 className="w-4 h-4" />}
                          onClick={() => setPessoaVisao(p)}
                        />
                      )}
                      {p.is_funcionario && (
                        <TableActionButton
                          variant="info"
                          icon={<KeyRound className="w-4 h-4" />}
                          onClick={() => setPessoaAcesso(p)}
                          {...propsAcao(P.USUARIOS_GERENCIAR, 'Acesso ao sistema (login)')}
                        />
                      )}
                      <TableActionButton
                        variant="edit"
                        icon={<Pencil className="w-4 h-4" />}
                        onClick={() => handleOpenEdit(p)}
                        {...propsAcao(P.PESSOAS_EDITAR, 'Editar Pessoa')}
                      />
                      <TableActionButton
                        variant="delete"
                        icon={<Trash2 className="w-4 h-4" />}
                        onClick={() => handleOpenDelete(p)}
                        {...propsAcao(P.PESSOAS_EXCLUIR, 'Excluir Pessoa')}
                      />
                    </TableActions>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Rodapé com Paginação */}
        {filteredPessoas.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredPessoas.length}
            itemsPerPage={itemsPerPage}
            onPageChange={(page) => setCurrentPage(page)}
            onItemsPerPageChange={(limit) => {
              setItemsPerPage(limit);
              setCurrentPage(1);
            }}
            itemsPerPageOptions={[10, 25, 50, 100]}
            itemName="pessoas"
          />
        )}
      </TableContainer>

      {/* Modal Cadastro / Edição com Seção Completa de Endereço */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        maxWidth="xl"
        title={selectedPessoa ? 'Editar Cadastro de Pessoa' : 'Cadastrar Nova Pessoa'}
        description={
          selectedPessoa
            ? 'Atualize os dados cadastrais e endereço desta pessoa.'
            : 'Preencha o nome, dados de contato e endereço.'
        }
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormErrorAlert
            error={formErrors.submit}
            onDismiss={() => setFormErrors((prev) => ({ ...prev, submit: undefined }))}
          />

          {/* Seção 1: Dados Principais */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 pb-1 border-b border-[#002B5B]/8 dark:border-white/10">
              <Users className="w-4 h-4 text-[#427D9D] dark:text-sky-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#002B5B] dark:text-white">
                Identificação & Contato
              </span>
            </div>

            <Input
              label="Nome Completo / Razão Social *"
              placeholder="Ex: Maria das Graças ou Silva & Cia Ltda"
              required
              value={formData.nome}
              error={formErrors.nome}
              onChange={(e) => {
                setFormData({ ...formData, nome: e.target.value });
                if (formErrors.nome) setFormErrors({ ...formErrors, nome: undefined });
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="CPF ou CNPJ "
                placeholder="000.000.000-00 ou 00.000.000/0000-00"
                value={formData.cpf_cnpj || ''}
                error={formErrors.cpf_cnpj}
                onChange={(e) => {
                  const masked = maskCpfCnpj(e.target.value);
                  setFormData({ ...formData, cpf_cnpj: masked });
                  if (masked.trim() && !validateCpfCnpj(masked)) {
                    setFormErrors((prev) => ({
                      ...prev,
                      cpf_cnpj: 'CPF ou CNPJ inválido.',
                    }));
                  } else {
                    setFormErrors((prev) => ({ ...prev, cpf_cnpj: undefined }));
                  }
                }}
              />

              <Input
                label="Telefone / Celular "
                placeholder="(00) 00000-0000"
                value={formData.telefone || ''}
                error={formErrors.telefone}
                onChange={(e) => {
                  const masked = maskPhone(e.target.value);
                  setFormData({ ...formData, telefone: masked });
                  if (masked.trim() && !validatePhone(masked)) {
                    setFormErrors((prev) => ({
                      ...prev,
                      telefone: 'Telefone inválido (informe DDD válido).',
                    }));
                  } else {
                    setFormErrors((prev) => ({ ...prev, telefone: undefined }));
                  }
                }}
              />
            </div>

            <Input
              label="E-mail "
              type="email"
              placeholder="exemplo@empresa.com.br"
              value={formData.email || ''}
              error={formErrors.email}
              onChange={(e) => {
                const val = e.target.value;
                setFormData({ ...formData, email: val });
                if (val.trim() && !validateEmail(val)) {
                  setFormErrors((prev) => ({ ...prev, email: 'Formato de e-mail inválido.' }));
                } else {
                  setFormErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
            />
          </div>

          {/* Seção 2: Endereço */}
          <div className="space-y-3.5 pt-2">
            <div className="flex items-center justify-between pb-1 border-b border-[#002B5B]/8 dark:border-white/10">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#427D9D] dark:text-sky-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#002B5B] dark:text-white">
                  Endereço & Localização 
                </span>
              </div>
              <span className="text-[11px] text-[#8B95A3] dark:text-[#9BBEC8]/70">
                Digite o CEP para preenchimento automático
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <Input
                label="CEP"
                placeholder="00000-000"
                value={formData.cep || ''}
                error={formErrors.cep}
                rightIcon={
                  isSearchingCep ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#427D9D]" />
                  ) : undefined
                }
                onChange={(e) => {
                  const masked = maskCep(e.target.value);
                  setFormData({ ...formData, cep: masked });
                  if (masked.trim() && !validateCep(masked)) {
                    setFormErrors((prev) => ({
                      ...prev,
                      cep: 'CEP deve conter 8 dígitos.',
                    }));
                  } else {
                    setFormErrors((prev) => ({ ...prev, cep: undefined }));
                  }
                }}
                onBlur={handleCepBlur}
              />

              <Input
                label="Cidade"
                placeholder="Ex: São Paulo"
                value={formData.cidade || ''}
                onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
              />

              <div className="w-full flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8]">
                  UF / Estado
                </label>
                <select
                  value={formData.uf || ''}
                  onChange={(e) => setFormData({ ...formData, uf: e.target.value })}
                  className="w-full bg-white dark:bg-[#001C3E] text-[#2E3644] dark:text-white text-sm rounded-xl border border-[#002B5B]/14 dark:border-white/15 px-3 py-2.5 transition-all outline-none focus:border-[#002B5B] dark:focus:border-[#427D9D] focus:ring-2 focus:ring-[#002B5B]/10 h-[42px]"
                >
                  <option value="">Selecione o Estado</option>
                  {ESTADOS_BRASIL.map((uf) => (
                    <option key={uf} value={uf}>
                      {uf}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <Input
                  label="Logradouro / Rua / Avenida"
                  placeholder="Ex: Rua das Flores"
                  value={formData.logradouro || ''}
                  onChange={(e) => setFormData({ ...formData, logradouro: e.target.value })}
                />
              </div>

              <div>
                <Input
                  label="Número"
                  placeholder="Ex: 123 ou S/N"
                  value={formData.numero || ''}
                  onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Bairro"
                placeholder="Ex: Centro"
                value={formData.bairro || ''}
                onChange={(e) => setFormData({ ...formData, bairro: e.target.value })}
              />

              <Input
                label="Complemento"
                placeholder="Ex: Apto 101, Sala 4, Bloco B"
                value={formData.complemento || ''}
                onChange={(e) => setFormData({ ...formData, complemento: e.target.value })}
              />
            </div>
          </div>

          {/* Seção 3: Classificação Comercial */}
          <div className="space-y-2 pt-2 border-t border-[#002B5B]/8 dark:border-white/10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#002B5B] dark:text-white">
              Classificação Comercial:
            </span>
            <div className="flex items-center gap-5 text-xs font-semibold text-[#2E3644] dark:text-slate-200">
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="rounded border-[#002B5B]/20 text-[#002B5B] focus:ring-[#002B5B]"
                  checked={formData.is_cliente}
                  onChange={(e) => setFormData({ ...formData, is_cliente: e.target.checked })}
                />
                <span>Cliente</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="rounded border-[#002B5B]/20 text-[#002B5B] focus:ring-[#002B5B]"
                  checked={formData.is_fornecedor}
                  onChange={(e) => setFormData({ ...formData, is_fornecedor: e.target.checked })}
                />
                <span>Fornecedor</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="rounded border-[#002B5B]/20 text-[#002B5B] focus:ring-[#002B5B]"
                  checked={formData.is_funcionario}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      is_funcionario: e.target.checked,
                      // Deixar de ser colaborador remove o papel de acesso junto —
                      // mas só para quem pode alterar papéis (senão o backend recusa).
                      role_id: e.target.checked || !podeDefinirPapel ? formData.role_id : null,
                    })
                  }
                />
                <span>Colaborador</span>
              </label>
            </div>

            {/* Papel de acesso: define o que o colaborador pode fazer no sistema */}
            {formData.is_funcionario && !podeDefinirPapel && (
              <div className="pt-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8]">
                  Papel de acesso
                </span>
                <p className="text-sm text-[#2E3644] dark:text-white mt-1">
                  {papeis.find((r) => r.id === formData.role_id)?.nome || 'Sem papel definido'}
                </p>
                <p className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8] mt-1">
                  Somente o administrador pode definir ou alterar o papel de acesso.
                </p>
              </div>
            )}

            {formData.is_funcionario && podeDefinirPapel && (
              <div className="pt-3">
                <Select
                  label="Papel de acesso"
                  value={formData.role_id ?? ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      role_id: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  options={[
                    { label: 'Sem papel (sem acesso ao sistema)', value: '' },
                    ...papeis.map((papel) => ({
                      label: papel.is_admin ? `${papel.nome} (acesso total)` : papel.nome,
                      value: papel.id,
                    })),
                  ]}
                />
                <p className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8] mt-1.5">
                  Define o que a pessoa pode fazer no sistema. É obrigatório para criar o login
                  dela — configure os papéis em <strong>Papéis &amp; Acessos</strong>.
                </p>
              </div>
            )}
          </div>

          {/* Alerta de Erro junto às ações do rodapé */}
          <FormErrorAlert
            error={formErrors.submit}
            onDismiss={() => setFormErrors((prev) => ({ ...prev, submit: undefined }))}
          />

          {/* Rodapé com botões de ação */}
          <div className="flex justify-end gap-2 pt-3 border-t border-[#002B5B]/8 dark:border-white/10">
            <Button type="button" variant="ghost" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={createMutation.isPending || updateMutation.isPending}
            >
              {selectedPessoa ? 'Salvar Alterações' : 'Salvar Cadastro'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação de Exclusão */}
      <ConfirmModal
        isOpen={!!pessoaToDelete}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setPessoaToDelete(null);
            setDeleteError(null);
          }
        }}
        onConfirm={handleConfirmDelete}
        title="Excluir Cadastro de Pessoa"
        description="Tem certeza que deseja remover esta pessoa do sistema? Esta operação excluirá permanentemente o cadastro."
        itemName={pessoaToDelete?.nome}
        itemDetails={
          pessoaToDelete ? (
            <div className="space-y-0.5 mt-0.5">
              {pessoaToDelete.cpf_cnpj && (
                <p>
                  <span className="font-semibold text-[#002B5B] dark:text-white">Documento:</span>{' '}
                  {maskCpfCnpj(pessoaToDelete.cpf_cnpj)}
                </p>
              )}
              {pessoaToDelete.cidade && (
                <p>
                  <span className="font-semibold text-[#002B5B] dark:text-white">Cidade/UF:</span>{' '}
                  {pessoaToDelete.cidade}
                  {pessoaToDelete.uf ? ` - ${pessoaToDelete.uf}` : ''}
                </p>
              )}
              {pessoaToDelete.telefone && (
                <p>
                  <span className="font-semibold text-[#002B5B] dark:text-white">Telefone:</span>{' '}
                  {maskPhone(pessoaToDelete.telefone)}
                </p>
              )}
            </div>
          ) : undefined
        }
        confirmText="Excluir Pessoa"
        cancelText="Cancelar"
        variant="danger"
        isLoading={deleteMutation.isPending}
        error={deleteError}
      />

      {/* Acesso ao sistema (login) do funcionário */}
      <AcessoFuncionarioModal pessoa={pessoaAcesso} onClose={() => setPessoaAcesso(null)} />

      {/* Compras e financeiro consolidados da pessoa */}
      <VisaoPessoaModal
        pessoa={pessoaVisao}
        onClose={() => setPessoaVisao(null)}
        abaInicial={podeVerCompras ? 'compras' : 'financeiro'}
      />
    </div>
  );
};
