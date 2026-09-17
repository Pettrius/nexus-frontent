import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pessoaService } from '../../services/pessoaService';
import { Pessoa, PessoaPayload } from '../../types/pessoa';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { Users, Plus, Search, Trash2, Edit2, Mail, Phone, Shield } from 'lucide-react';

const initialFormState: PessoaPayload = {
  nome: '',
  cpf_cnpj: '',
  email: '',
  telefone: '',
  is_cliente: true,
  is_fornecedor: false,
  is_funcionario: false,
};

export const PessoasPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPessoa, setSelectedPessoa] = useState<Pessoa | null>(null);
  const [formData, setFormData] = useState<PessoaPayload>(initialFormState);

  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { data: pessoas = [], isLoading } = useQuery({
    queryKey: ['pessoas'],
    queryFn: () => pessoaService.listar({ limit: 200 }),
  });

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPessoa(null);
    setFormData(initialFormState);
  };

  const handleOpenCreate = () => {
    setSelectedPessoa(null);
    setFormData(initialFormState);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (pessoa: Pessoa) => {
    setSelectedPessoa(pessoa);
    setFormData({
      nome: pessoa.nome || '',
      cpf_cnpj: pessoa.cpf_cnpj || '',
      email: pessoa.email || '',
      telefone: pessoa.telefone || '',
      is_cliente: Boolean(pessoa.is_cliente),
      is_fornecedor: Boolean(pessoa.is_fornecedor),
      is_funcionario: Boolean(pessoa.is_funcionario),
      role_id: pessoa.role_id,
    });
    setIsModalOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: (payload: PessoaPayload) => pessoaService.criar(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pessoas'] });
      handleCloseModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<PessoaPayload> }) =>
      pessoaService.atualizar(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pessoas'] });
      handleCloseModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => pessoaService.deletar(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pessoas'] }),
  });

  const handleDelete = (id: number) => {
    if (confirm('Tem certeza que deseja excluir esta pessoa?')) {
      deleteMutation.mutate(id);
    }
  };

  const filteredPessoas = pessoas.filter(
    (p) =>
      p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.email && p.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.cpf_cnpj && p.cpf_cnpj.includes(searchTerm))
  );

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
    if (selectedPessoa) {
      updateMutation.mutate({ id: selectedPessoa.id, payload: formData });
    } else {
      createMutation.mutate(formData);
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
            Gerencie contatos comerciais e papéis de acesso do sistema.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={handleOpenCreate}
        >
          Cadastrar Pessoa
        </Button>
      </div>

      {/* Container Unificado de Pessoas */}
      <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 overflow-hidden shadow-xs transition-colors">
        {/* Barra de Busca */}
        <div className="p-4 sm:p-5 border-b border-[#002B5B]/8 dark:border-white/10">
          <Input
            placeholder="Buscar por Nome, E-mail ou CPF/CNPJ..."
            leftIcon={<Search className="w-4 h-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Tabela de Pessoas */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] dark:bg-white/5 text-[#002B5B] dark:text-white border-b border-[#002B5B]/10 dark:border-white/10 font-bold text-xs uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Nome / Documento</th>
                <th className="py-3.5 px-4">Contato</th>
                <th className="py-3.5 px-4">Classificação / Papéis</th>
                <th className="py-3.5 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#002B5B]/6 dark:divide-white/5 bg-white dark:bg-[#00244D]">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-[#5E6878] dark:text-slate-400">
                    Carregando pessoas...
                  </td>
                </tr>
              ) : filteredPessoas.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-[#5E6878] dark:text-slate-400">
                    Nenhuma pessoa cadastrada.
                  </td>
                </tr>
              ) : (
                paginatedPessoas.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8FAFC] dark:hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-[#002B5B] dark:text-white block">{p.nome}</span>
                      <span className="text-xs text-[#5E6878] dark:text-[#9BBEC8] mono">{p.cpf_cnpj || 'Sem CPF/CNPJ'}</span>
                    </td>
                    <td className="py-3.5 px-4 space-y-0.5 text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                      {p.email && (
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#427D9D] dark:text-sky-300" />
                          <span>{p.email}</span>
                        </div>
                      )}
                      {p.telefone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#2F9E6D] dark:text-emerald-400" />
                          <span>{p.telefone}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {p.is_cliente && <Badge variant="info">Cliente</Badge>}
                        {p.is_fornecedor && <Badge variant="warning">Fornecedor</Badge>}
                        {p.is_funcionario && <Badge variant="success">Colaborador</Badge>}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 text-[#002B5B] dark:text-white hover:bg-[#002B5B]/5 dark:hover:bg-white/10 rounded-lg transition-colors"
                          title="Editar Pessoa"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 text-[#C63B3B] dark:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20 rounded-lg transition-colors"
                          title="Excluir Pessoa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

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
            itemName="contatos"
          />
        )}
      </div>

      {/* Modal Cadastro / Edição */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={selectedPessoa ? 'Editar Pessoa' : 'Cadastrar Nova Pessoa'}
        description={
          selectedPessoa
            ? 'Atualize os dados cadastrais e papéis comerciais desta pessoa.'
            : 'Defina os dados cadastrais e vincule os papéis comerciais (Cliente/Fornecedor).'
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome Completo / Razão Social *"
            required
            value={formData.nome}
            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="CPF ou CNPJ"
              value={formData.cpf_cnpj || ''}
              onChange={(e) => setFormData({ ...formData, cpf_cnpj: e.target.value })}
            />
            <Input
              label="Telefone / WhatsApp"
              value={formData.telefone || ''}
              onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
            />
          </div>

          <Input
            label="E-mail"
            type="email"
            value={formData.email || ''}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />

          <div className="space-y-2 pt-2 border-t border-[#002B5B]/8 dark:border-white/10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#002B5B] dark:text-white">
              Classificação Comercial:
            </span>
            <div className="flex items-center gap-4 text-xs font-semibold text-[#2E3644] dark:text-slate-200">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_cliente}
                  onChange={(e) => setFormData({ ...formData, is_cliente: e.target.checked })}
                />
                <span>Cliente</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_fornecedor}
                  onChange={(e) => setFormData({ ...formData, is_fornecedor: e.target.checked })}
                />
                <span>Fornecedor</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_funcionario}
                  onChange={(e) => setFormData({ ...formData, is_funcionario: e.target.checked })}
                />
                <span>Funcionário</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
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
    </div>
  );
};
