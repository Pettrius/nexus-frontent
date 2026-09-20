import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tenantService } from '../../services/tenantService';
import { TenantCreatePayload } from '../../types/tenant';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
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
} from '../../components/ui/Table';
import {
  Building2,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  Ban,
  Database,
  Layers,
  AlertCircle,
} from 'lucide-react';

export const TenantsManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [tenantToToggle, setTenantToToggle] = useState<{ id: number; nome: string; ativo: boolean } | null>(null);

  // Form states para criação manual de tenant
  const [formIdentificador, setFormIdentificador] = useState('');
  const [formNome, setFormNome] = useState('');
  const [formDbHost, setFormDbHost] = useState('localhost');
  const [formDbPort, setFormDbPort] = useState(3306);
  const [formDbName, setFormDbName] = useState('');
  const [formDbUser, setFormDbUser] = useState('');
  const [formDbSenha, setFormDbSenha] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: tenants = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['tenantsCatalog'],
    queryFn: () => tenantService.listar(),
  });

  // Mutação para ativar/suspender tenant
  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, ativo }: { id: number; ativo: boolean }) =>
      tenantService.atualizarStatus(id, ativo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenantsCatalog'] });
      toast.success('Status da empresa atualizado com sucesso!');
    },
    onError: (err: unknown) => {
      toast.error(parseApiError(err, 'Não foi possível alterar o status da empresa.').message);
    },
  });

  // Mutação para criar tenant manual
  const createTenantMutation = useMutation({
    mutationFn: (payload: TenantCreatePayload) => tenantService.criar(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenantsCatalog'] });
      toast.success('Empresa cadastrada e provisionada com sucesso!');
      setIsCreateModalOpen(false);
      resetForm();
    },
    onError: (err: unknown) => {
      const parsed = parseApiError(err, 'Erro ao cadastrar tenant.');
      setErrorMsg(parsed.message);
    },
  });

  const resetForm = () => {
    setFormIdentificador('');
    setFormNome('');
    setFormDbHost('localhost');
    setFormDbPort(3306);
    setFormDbName('');
    setFormDbUser('');
    setFormDbSenha('');
    setErrorMsg(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsCreateModalOpen(true);
  };

  const handleNomeChange = (nome: string) => {
    setFormNome(nome);
    const slug = nome
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '_')
      .slice(0, 30);
    setFormIdentificador(slug);
    setFormDbName(`nexus_tenant_${slug}`);
  };

  const handleSaveTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formIdentificador || !formNome || !formDbName) {
      setErrorMsg('Preencha os campos obrigatórios.');
      return;
    }
    setErrorMsg(null);
    await createTenantMutation.mutateAsync({
      identificador: formIdentificador.toLowerCase().trim(),
      nome: formNome,
      db_host: formDbHost,
      db_port: Number(formDbPort),
      db_name: formDbName,
      db_user: formDbUser || undefined,
      db_senha: formDbSenha || undefined,
    });
  };

  const filteredTenants = tenants.filter(
    (t) =>
      t.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.identificador.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.db_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const totalPages = Math.ceil(filteredTenants.length / itemsPerPage) || 1;
  const paginatedTenants = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTenants.slice(start, start + itemsPerPage);
  }, [filteredTenants, currentPage, itemsPerPage]);

  const totalAtivos = tenants.filter((t) => t.ativo).length;
  const totalSuspensos = tenants.filter((t) => !t.ativo).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-[#002B5B] dark:text-white tracking-tight flex items-center gap-2">
              <Layers className="w-7 h-7 text-[#002B5B] dark:text-white" />
              Gestão Global de Empresas (Tenants)
            </h1>
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
              Administrador da plataforma
            </span>
          </div>
          <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] mt-1">
            Painel de administração mestre do catálogo multi-tenant da plataforma IntelliData.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="md" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={handleOpenCreate}
          >
            Adicionar Empresa (Tenant)
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-4 sm:p-5 shadow-xs flex items-center gap-4 transition-colors">
          <div className="p-3.5 bg-[#EDF1F6] dark:bg-white/10 text-[#002B5B] dark:text-white rounded-xl">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider block">
              Total de Empresas
            </span>
            <span className="text-2xl font-extrabold text-[#002B5B] dark:text-white num-tabular">
              {tenants.length}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-4 sm:p-5 shadow-xs flex items-center gap-4 transition-colors">
          <div className="p-3.5 bg-[#E4F4EC] dark:bg-emerald-500/20 text-[#2F9E6D] dark:text-emerald-300 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider block">
              Empresas Ativas
            </span>
            <span className="text-2xl font-extrabold text-[#2F9E6D] dark:text-emerald-400 num-tabular">
              {totalAtivos}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 p-4 sm:p-5 shadow-xs flex items-center gap-4 transition-colors">
          <div className="p-3.5 bg-[#FBE6E6] dark:bg-rose-500/20 text-[#C63B3B] dark:text-rose-400 rounded-xl">
            <Ban className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider block">
              Empresas Suspensas
            </span>
            <span className="text-2xl font-extrabold text-[#C63B3B] dark:text-rose-400 num-tabular">
              {totalSuspensos}
            </span>
          </div>
        </div>
      </div>

      {/* Container Unificado de Tenants */}
      <TableContainer>
        {/* Barra de Filtro */}
        <div className="p-4 sm:p-5 border-b border-[#002B5B]/8 dark:border-white/10">
          <Input
            placeholder="Buscar por Nome da Empresa, Identificador (Tenant ID) ou Banco..."
            leftIcon={<Search className="w-4 h-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Tabela de Tenants */}
        <Table>
          <TableHeader>
            <TableHead className="w-16">ID</TableHead>
            <TableHead>Identificador (Tenant ID)</TableHead>
            <TableHead>Razão Social / Nome</TableHead>
            <TableHead>Banco de Dados</TableHead>
            <TableHead>Data de Cadastro</TableHead>
            <TableHead>Status de Acesso</TableHead>
            <TableHead align="right">Ações</TableHead>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableLoading colSpan={7} message="Carregando catálogo de empresas..." />
            ) : isError ? (
              <TableEmpty
                colSpan={7}
                message={parseApiError(error, 'Não foi possível carregar o catálogo de empresas.').message}
                action={
                  <Button variant="outline" size="sm" onClick={() => refetch()}>
                    <AlertCircle className="w-4 h-4 mr-1.5" />
                    Tentar novamente
                  </Button>
                }
              />
            ) : filteredTenants.length === 0 ? (
              <TableEmpty
                colSpan={7}
                message={searchTerm ? 'Nenhuma empresa localizada com estes termos.' : 'Nenhuma empresa cadastrada no catálogo.'}
              />
            ) : (
              paginatedTenants.map((tenant) => (
                <TableRow key={tenant.id}>
                  <TableCell className="font-mono font-bold text-[#002B5B]/70 dark:text-[#9BBEC8] text-xs">
                    #{tenant.id}
                  </TableCell>
                  <TableCell>
                    <span className="font-mono font-bold text-[#002B5B] dark:text-white bg-[#EDF1F6] dark:bg-white/10 px-2 py-0.5 rounded border border-[#002B5B]/10 dark:border-white/10 text-xs">
                      {tenant.identificador}
                    </span>
                  </TableCell>
                  <TableCell className="font-semibold text-[#002B5B] dark:text-white">
                    {tenant.nome}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                    <span className="flex items-center gap-1">
                      <Database className="w-3.5 h-3.5 text-[#427D9D] dark:text-sky-300" />
                      {tenant.db_name}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                    {new Date(tenant.data_criacao).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell>
                    {tenant.ativo ? (
                      <Badge variant="success">Ativo</Badge>
                    ) : (
                      <Badge variant="danger">Suspenso</Badge>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    {tenant.ativo ? (
                      <Button
                        size="sm"
                        variant="danger"
                        className="text-xs"
                        leftIcon={<Ban className="w-3.5 h-3.5" />}
                        isLoading={toggleStatusMutation.isPending && tenantToToggle?.id === tenant.id}
                        onClick={() => setTenantToToggle({ id: tenant.id, nome: tenant.nome, ativo: false })}
                      >
                        Suspender
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="primary"
                        className="text-xs"
                        leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                        isLoading={toggleStatusMutation.isPending && tenantToToggle?.id === tenant.id}
                        onClick={() => setTenantToToggle({ id: tenant.id, nome: tenant.nome, ativo: true })}
                      >
                        Ativar Acesso
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={setItemsPerPage}
          totalItems={filteredTenants.length}
          itemName="empresas"
        />
      </TableContainer>

      {/* Modal Cadastro Manual de Tenant */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Cadastrar Nova Empresa (Tenant)"
        description="Configure os parâmetros de catálogo e banco de dados para a nova empresa."
        maxWidth="xl"
      >
        <form onSubmit={handleSaveTenant} className="space-y-4">
          <FormErrorAlert error={errorMsg} onDismiss={() => setErrorMsg(null)} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Razão Social / Nome da Empresa *"
              placeholder="Ex: Comercial Silva LTDA"
              value={formNome}
              onChange={(e) => handleNomeChange(e.target.value)}
              required
            />

            <Input
              label="Identificador do Tenant (Código Login) *"
              placeholder="Ex: comercial_silva"
              value={formIdentificador}
              onChange={(e) => setFormIdentificador(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Host do Banco *"
              placeholder="localhost"
              value={formDbHost}
              onChange={(e) => setFormDbHost(e.target.value)}
              required
            />

            <Input
              label="Porta *"
              type="number"
              value={formDbPort}
              onChange={(e) => setFormDbPort(Number(e.target.value))}
              required
            />

            <Input
              label="Nome do Database (Schema) *"
              placeholder="intellidata_tenant_silva"
              value={formDbName}
              onChange={(e) => setFormDbName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Usuário do Banco "
              placeholder="Padrão do servidor"
              value={formDbUser}
              onChange={(e) => setFormDbUser(e.target.value)}
            />

            <Input
              label="Senha do Banco "
              type="password"
              placeholder="Padrão do servidor"
              value={formDbSenha}
              onChange={(e) => setFormDbSenha(e.target.value)}
            />
          </div>

          {/* Alerta de erro acima dos botões de ação */}
          <FormErrorAlert error={errorMsg} onDismiss={() => setErrorMsg(null)} />

          <div className="flex justify-end gap-3 pt-4 border-t border-[#002B5B]/8 dark:border-white/10">
            <Button type="button" variant="ghost" onClick={() => setIsCreateModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" isLoading={createTenantMutation.isPending}>
              Salvar Empresa no Catálogo
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação de Alteração de Status (Ativação / Suspensão) */}
      <ConfirmModal
        isOpen={!!tenantToToggle}
        onClose={() => setTenantToToggle(null)}
        onConfirm={async () => {
          if (!tenantToToggle) return;
          await toggleStatusMutation.mutateAsync({
            id: tenantToToggle.id,
            ativo: tenantToToggle.ativo,
          });
          setTenantToToggle(null);
        }}
        variant={tenantToToggle?.ativo ? 'success' : 'danger'}
        title={tenantToToggle?.ativo ? 'Reativar Acesso da Empresa' : 'Suspender Acesso da Empresa'}
        description={
          tenantToToggle?.ativo
            ? 'Ao reativar, todos os colaboradores desta empresa poderão realizar login imediatamente.'
            : 'Ao suspender, os usuários desta empresa não conseguirão mais realizar login no sistema até que o acesso seja restabelecido.'
        }
        itemName={tenantToToggle?.nome}
        confirmText={tenantToToggle?.ativo ? 'Sim, Reativar Acesso' : 'Sim, Suspender Empresa'}
        confirmIcon={tenantToToggle?.ativo ? <CheckCircle2 className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
        isLoading={toggleStatusMutation.isPending}
      />
    </div>
  );
};
