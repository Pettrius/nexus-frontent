import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  Building2,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
} from 'lucide-react';
import { empresaService } from '../../services/empresaService';
import { Empresa, EmpresaPayload } from '../../types/empresa';
import { useAuthStore } from '../../store/useAuthStore';
import { usePermissao, SEM_PERMISSAO } from '../../hooks/usePermissao';
import { P } from '../../types/permissao';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { FormErrorAlert } from '../../components/ui/FormErrorAlert';
import { toast } from '../../store/useToastStore';
import { parseApiError } from '../../utils/apiError';
import { maskCep, maskCnpj, maskPhone, unmask } from '../../utils/masks';
import { validateCep, validateCnpj, validateEmail, validatePhone } from '../../utils/validators';

const ESTADOS_BRASIL = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

type Erros = Partial<Record<keyof EmpresaPayload | 'submit', string>>;

/** Monta o endereço em uma linha, omitindo as partes não preenchidas. */
const formatarEndereco = (e: Empresa): string | null => {
  const rua = [e.logradouro, e.numero].filter(Boolean).join(', ');
  const primeira = [rua, e.complemento].filter(Boolean).join(' - ');
  const local = [e.bairro, [e.cidade, e.estado].filter(Boolean).join(' / ')]
    .filter(Boolean)
    .join(' - ');
  const cep = e.cep ? `CEP ${maskCep(e.cep)}` : '';
  const partes = [primeira, local, cep].filter(Boolean);
  return partes.length ? partes.join(' - ') : null;
};

const paraFormulario = (e: Empresa): EmpresaPayload => ({
  nome: e.nome,
  razao_social: e.razao_social || '',
  cnpj: maskCnpj(e.cnpj),
  telefone: maskPhone(e.telefone),
  email: e.email || '',
  cep: maskCep(e.cep),
  logradouro: e.logradouro || '',
  numero: e.numero || '',
  complemento: e.complemento || '',
  bairro: e.bairro || '',
  cidade: e.cidade || '',
  estado: e.estado || '',
});

const validar = (f: EmpresaPayload): Erros => {
  const erros: Erros = {};
  if (!f.nome.trim()) erros.nome = 'Informe o nome da empresa.';
  if (f.cnpj && !validateCnpj(f.cnpj)) erros.cnpj = 'CNPJ inválido.';
  if (f.telefone && !validatePhone(f.telefone)) erros.telefone = 'Telefone com DDD, 10 ou 11 dígitos.';
  if (f.email && !validateEmail(f.email)) erros.email = 'E-mail inválido.';
  if (f.cep && !validateCep(f.cep)) erros.cep = 'CEP deve ter 8 dígitos.';
  return erros;
};

export const EmpresaPage: React.FC = () => {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.tenantId);
  const { pode } = usePermissao();
  const podeEditar = pode(P.EMPRESA_EDITAR);

  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState<EmpresaPayload | null>(null);
  const [erros, setErros] = useState<Erros>({});
  const [buscandoCep, setBuscandoCep] = useState(false);

  const { data: empresa, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['empresaPerfil'],
    queryFn: empresaService.obterPerfil,
    retry: false,
  });

  const salvar = useMutation({
    mutationFn: (payload: EmpresaPayload) => empresaService.atualizar(payload),
    onSuccess: (atualizada) => {
      queryClient.setQueryData(['empresaPerfil'], atualizada);
      setEditando(false);
      toast.success('Dados da empresa atualizados.');
    },
    onError: (err) => {
      const { message, details } = parseApiError(err, 'Não foi possível salvar os dados.');
      setErros({ submit: details?.length ? details.join(' · ') : message });
    },
  });

  const abrirEdicao = () => {
    if (!empresa) return;
    setForm(paraFormulario(empresa));
    setErros({});
    setEditando(true);
  };

  const alterar = (campo: keyof EmpresaPayload, valor: string) => {
    setForm((atual) => (atual ? { ...atual, [campo]: valor } : atual));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
  };

  const buscarCep = async () => {
    const cep = unmask(form?.cep);
    if (cep.length !== 8) return;
    try {
      setBuscandoCep(true);
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const dados = await res.json();
      if (dados.erro) {
        setErros((atual) => ({ ...atual, cep: 'CEP não localizado nos Correios.' }));
        return;
      }
      setForm((atual) =>
        atual
          ? {
              ...atual,
              logradouro: dados.logradouro || atual.logradouro,
              bairro: dados.bairro || atual.bairro,
              cidade: dados.localidade || atual.cidade,
              estado: dados.uf || atual.estado,
            }
          : atual
      );
    } catch {
      // Sem conexão com o ViaCEP: o usuário preenche manualmente.
    } finally {
      setBuscandoCep(false);
    }
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const encontrados = validar(form);
    if (Object.keys(encontrados).length) {
      setErros(encontrados);
      return;
    }
    // Campos vazios vão como "" e o backend os grava como vazios (NULL).
    salvar.mutate({
      ...form,
      cnpj: unmask(form.cnpj),
      telefone: unmask(form.telefone),
      cep: unmask(form.cep),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#002B5B] dark:text-white tracking-tight flex items-center gap-2">
            <Building2 className="w-7 h-7 text-[#002B5B] dark:text-white" />
            Configurações da Empresa
          </h1>
          <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] mt-1">
            Dados cadastrais da sua empresa, usados em documentos e na identificação do sistema.
          </p>
        </div>
        {empresa && !editando && (
          <span title={podeEditar ? undefined : SEM_PERMISSAO}>
            <Button
              leftIcon={<Pencil className="w-4 h-4" />}
              onClick={abrirEdicao}
              disabled={!podeEditar}
            >
              Editar dados
            </Button>
          </span>
        )}
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-[#427D9D]" />
        </div>
      )}

      {isError && (
        <Card padding="lg" className="max-w-3xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#C63B3B] shrink-0 mt-0.5" />
          <div className="space-y-2">
            <p className="text-sm font-semibold">Não foi possível carregar os dados da empresa.</p>
            <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">
              {parseApiError(error, 'Tente novamente em instantes.').message}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Tentar novamente
            </Button>
          </div>
        </Card>
      )}

      {empresa && !editando && (
        <Card padding="lg" className="max-w-3xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#002B5B]/8 dark:border-white/10">
            <div>
              <h2 className="text-xl font-bold text-[#002B5B] dark:text-white">{empresa.nome}</h2>
              <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8] mt-0.5">
                {empresa.razao_social || 'Razão social não informada'}
              </p>
            </div>
            {tenantId && (
              <Badge variant="primary" size="md">
                Identificador: {tenantId}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Campo icone={<FileText className="w-4 h-4 text-[#427D9D] dark:text-sky-300" />} rotulo="CNPJ">
              {empresa.cnpj ? maskCnpj(empresa.cnpj) : null}
            </Campo>
            <Campo icone={<Mail className="w-4 h-4 text-[#427D9D] dark:text-sky-300" />} rotulo="E-mail">
              {empresa.email}
            </Campo>
            <Campo icone={<Phone className="w-4 h-4 text-[#2F9E6D] dark:text-emerald-400" />} rotulo="Telefone">
              {empresa.telefone ? maskPhone(empresa.telefone) : null}
            </Campo>
          </div>

          <Campo icone={<MapPin className="w-4 h-4 text-[#002B5B] dark:text-white" />} rotulo="Endereço">
            {formatarEndereco(empresa)}
          </Campo>

          {podeEditar && !empresa.cnpj && !formatarEndereco(empresa) && (
            <p className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">
              O cadastro está incompleto. Use <strong>Editar dados</strong> para informar CNPJ e endereço.
            </p>
          )}
        </Card>
      )}

      {empresa && editando && form && (
        <Card padding="lg" className="max-w-3xl">
          <form onSubmit={enviar} className="space-y-6" noValidate>
            <Secao titulo="Identificação">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Nome fantasia *"
                  value={form.nome}
                  onChange={(e) => alterar('nome', e.target.value)}
                  error={erros.nome}
                />
                <Input
                  label="Razão social"
                  value={form.razao_social || ''}
                  onChange={(e) => alterar('razao_social', e.target.value)}
                />
                <Input
                  label="CNPJ"
                  placeholder="00.000.000/0000-00"
                  value={form.cnpj || ''}
                  onChange={(e) => alterar('cnpj', maskCnpj(e.target.value))}
                  error={erros.cnpj}
                />
              </div>
            </Secao>

            <Secao titulo="Contato">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="E-mail"
                  type="email"
                  value={form.email || ''}
                  onChange={(e) => alterar('email', e.target.value)}
                  error={erros.email}
                />
                <Input
                  label="Telefone"
                  placeholder="(00) 00000-0000"
                  value={form.telefone || ''}
                  onChange={(e) => alterar('telefone', maskPhone(e.target.value))}
                  error={erros.telefone}
                />
              </div>
            </Secao>

            <Secao titulo="Endereço">
              <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                <div className="sm:col-span-2">
                  <Input
                    label="CEP"
                    placeholder="00000-000"
                    value={form.cep || ''}
                    onChange={(e) => alterar('cep', maskCep(e.target.value))}
                    onBlur={buscarCep}
                    error={erros.cep}
                    helperText={buscandoCep ? 'Buscando endereço…' : 'Preenche o endereço automaticamente.'}
                  />
                </div>
                <div className="sm:col-span-4">
                  <Input
                    label="Logradouro"
                    value={form.logradouro || ''}
                    onChange={(e) => alterar('logradouro', e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Número"
                    value={form.numero || ''}
                    onChange={(e) => alterar('numero', e.target.value)}
                  />
                </div>
                <div className="sm:col-span-4">
                  <Input
                    label="Complemento"
                    placeholder="Sala, bloco, loja…"
                    value={form.complemento || ''}
                    onChange={(e) => alterar('complemento', e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Bairro"
                    value={form.bairro || ''}
                    onChange={(e) => alterar('bairro', e.target.value)}
                  />
                </div>
                <div className="sm:col-span-3">
                  <Input
                    label="Cidade"
                    value={form.cidade || ''}
                    onChange={(e) => alterar('cidade', e.target.value)}
                  />
                </div>
                <div className="sm:col-span-1 flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8]">
                    UF
                  </label>
                  <select
                    value={form.estado || ''}
                    onChange={(e) => alterar('estado', e.target.value)}
                    className="w-full bg-white dark:bg-[#001C3E] text-[#2E3644] dark:text-white text-sm rounded-xl border border-[#002B5B]/14 dark:border-white/15 px-3 py-2.5 outline-none focus:border-[#002B5B] dark:focus:border-[#427D9D]"
                  >
                    <option value="">—</option>
                    {ESTADOS_BRASIL.map((uf) => (
                      <option key={uf} value={uf}>
                        {uf}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </Secao>

            <FormErrorAlert
              error={erros.submit}
              onDismiss={() => setErros((atual) => ({ ...atual, submit: undefined }))}
            />

            <div className="flex justify-end gap-2 pt-4 border-t border-[#002B5B]/8 dark:border-white/10">
              <Button type="button" variant="ghost" onClick={() => setEditando(false)}>
                Cancelar
              </Button>
              <Button type="submit" isLoading={salvar.isPending}>
                Salvar alterações
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
};

/** Campo de leitura: mostra "Não informado" em vez de inventar um valor. */
const Campo: React.FC<{ icone: React.ReactNode; rotulo: string; children: React.ReactNode }> = ({
  icone,
  rotulo,
  children,
}) => (
  <div className="flex items-start gap-2.5 p-3 bg-[#F4F7FA] dark:bg-[#001C3E] rounded-xl border border-transparent dark:border-white/10 text-xs">
    <span className="mt-0.5">{icone}</span>
    <div className="min-w-0">
      <span className="text-[#5E6878] dark:text-[#9BBEC8] block text-[10px] uppercase font-bold">
        {rotulo}
      </span>
      {children ? (
        <span className="font-semibold text-[#2E3644] dark:text-white break-words">{children}</span>
      ) : (
        <span className="italic text-[#8B95A3] dark:text-[#9BBEC8]/60">Não informado</span>
      )}
    </div>
  </div>
);

const Secao: React.FC<{ titulo: string; children: React.ReactNode }> = ({ titulo, children }) => (
  <section className="space-y-3">
    <h3 className="text-xs font-bold uppercase tracking-wider text-[#002B5B] dark:text-white">{titulo}</h3>
    {children}
  </section>
);
