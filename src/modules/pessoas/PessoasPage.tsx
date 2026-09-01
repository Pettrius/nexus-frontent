import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pessoaService } from '../../services/pessoaService';
import { Pessoa, PessoaPayload } from '../../types/pessoa';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Users, Plus, Search, Trash2, Mail, Phone, Shield } from 'lucide-react';

export const PessoasPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<PessoaPayload>({
    nome: '',
    cpf_cnpj: '',
    email: '',
    telefone: '',
    is_cliente: true,
    is_fornecedor: false,
    is_funcionario: false,
  });

  const { data: pessoas = [], isLoading } = useQuery({
    queryKey: ['pessoas'],
    queryFn: () => pessoaService.listar(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: PessoaPayload) => pessoaService.criar(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pessoas'] });
      setIsModalOpen(false);
      setFormData({
        nome: '',
        cpf_cnpj: '',
        email: '',
        telefone: '',
        is_cliente: true,
        is_fornecedor: false,
        is_funcionario: false,
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => pessoaService.deletar(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pessoas'] }),
  });

  const filteredPessoas = pessoas.filter(
    (p) =>
      p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.email && p.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.cpf_cnpj && p.cpf_cnpj.includes(searchTerm))
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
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
          onClick={() => setIsModalOpen(true)}
        >
          Cadastrar Pessoa
        </Button>
      </div>

      {/* Container Unificado de Pessoas */}
      <div className="bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 overflow-hidden shadow-xs transition-colors">
        {/* Barra de Busca & Resumo */}
        <div className="p-4 sm:p-5 border-b border-[#002B5B]/8 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1">
            <Input
              placeholder="Buscar por Nome, E-mail ou CPF/CNPJ..."
              leftIcon={<Search className="w-4 h-4" />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-xs text-[#5E6878] dark:text-[#9BBEC8] shrink-0">
            Exibindo <strong className="text-[#002B5B] dark:text-white">{filteredPessoas.length}</strong> de <strong className="text-[#002B5B] dark:text-white">{pessoas.length}</strong> contatos
          </div>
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
                filteredPessoas.map((p) => (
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
                      <button
                        onClick={() => deleteMutation.mutate(p.id)}
                        className="p-1.5 text-[#C63B3B] dark:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20 rounded-lg transition-colors"
                        title="Excluir Contato"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Cadastro */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Cadastrar Nova Pessoa"
        description="Defina os dados cadastrais e vincule os papéis comerciais (Cliente/Fornecedor)."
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
              value={formData.cpf_cnpj}
              onChange={(e) => setFormData({ ...formData, cpf_cnpj: e.target.value })}
            />
            <Input
              label="Telefone / WhatsApp"
              value={formData.telefone}
              onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
            />
          </div>

          <Input
            label="E-mail"
            type="email"
            value={formData.email}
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
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" isLoading={createMutation.isPending}>
              Salvar Cadastro
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
