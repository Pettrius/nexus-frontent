import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { tenantService } from '../../services/tenantService';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import {
  Building2,
  Mail,
  Lock,
  User,
  Phone,
  Hash,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';

const registerSchema = z.object({
  nome_empresa: z.string().min(2, 'Nome da empresa deve ter pelo menos 2 caracteres'),
  identificador: z
    .string()
    .min(2, 'O identificador deve ter pelo menos 2 caracteres')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Use apenas letras, números e underline'),
  admin_nome: z.string().min(2, 'Nome do responsável é obrigatório'),
  admin_email: z.string().email('Digite um e-mail válido'),
  admin_senha: z.string().min(4, 'A senha deve conter no mínimo 4 caracteres'),
  telefone: z.string().optional(),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      nome_empresa: '',
      identificador: '',
      admin_nome: '',
      admin_email: '',
      admin_senha: '',
      telefone: '',
    },
  });

  // Sugere o identificador automaticamente ao digitar o nome da empresa
  const handleNomeEmpresaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nome = e.target.value;
    setValue('nome_empresa', nome);
    const slug = nome
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .slice(0, 30);
    setValue('identificador', slug);
  };

  const onSubmit = async (data: RegisterFormData) => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const response = await tenantService.provisionar({
        nome_empresa: data.nome_empresa,
        identificador: data.identificador.toLowerCase().trim(),
        admin_nome: data.admin_nome,
        admin_email: data.admin_email,
        admin_senha: data.admin_senha,
        telefone: data.telefone || undefined,
      });

      // Login automático com os tokens retornados
      setAuth({
        accessToken: response.access_token,
        refreshToken: response.refresh_token,
        tenantId: response.tenant.identificador,
        user: {
          email: data.admin_email,
          identificador: response.tenant.identificador,
          nome: data.admin_nome,
        },
      });

      navigate('/dashboard');
    } catch (err: any) {
      console.error('Erro no cadastro', err);
      const detail = err?.response?.data?.detail;
      setErrorMessage(
        typeof detail === 'string'
          ? detail
          : 'Não foi possível cadastrar a empresa. Verifique se o identificador já existe.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#002B5B] flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      {/* Glow circles */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#427D9D]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#9BBEC8]/15 rounded-full blur-3xl pointer-events-none" />

      {/* Main Register Container */}
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-[0_28px_60px_rgba(0,43,91,0.3)] border border-white/20 p-8 sm:p-10 relative z-10">
        {/* Brand */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#002B5B] to-[#427D9D] flex items-center justify-center shadow-md mb-2.5">
            <span className="font-extrabold text-white text-xl tracking-tight">N</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#002B5B] tracking-tight">
            Cadastre sua Empresa no NEXUS ERP
          </h1>
          <p className="text-xs text-[#5E6878] mt-1 font-medium max-w-sm">
            Crie sua conta em 1 minuto e obtenha um ambiente completo com PDV, Estoque e IA.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-5 p-3.5 bg-[#FBE6E6] border border-[#C63B3B]/20 rounded-xl flex items-start gap-2.5 text-xs text-[#C63B3B] font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Dados da Empresa */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Nome da Empresa *"
              placeholder="Ex: Tech Store Informática"
              leftIcon={<Building2 className="w-4 h-4" />}
              error={errors.nome_empresa?.message}
              {...register('nome_empresa', { onChange: handleNomeEmpresaChange })}
            />

            <Input
              label="Código / Tenant ID *"
              placeholder="Ex: techstore"
              leftIcon={<Hash className="w-4 h-4" />}
              error={errors.identificador?.message}
              helperText="Código usado para entrar na sua loja"
              {...register('identificador')}
            />
          </div>

          {/* Dados do Administrador */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Nome do Responsável *"
              placeholder="Ex: Carlos Silva"
              leftIcon={<User className="w-4 h-4" />}
              error={errors.admin_nome?.message}
              {...register('admin_nome')}
            />

            <Input
              label="Telefone / WhatsApp"
              placeholder="(11) 99999-9999"
              leftIcon={<Phone className="w-4 h-4" />}
              error={errors.telefone?.message}
              {...register('telefone')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="E-mail de Acesso *"
              type="email"
              placeholder="admin@suaempresa.com"
              leftIcon={<Mail className="w-4 h-4" />}
              error={errors.admin_email?.message}
              {...register('admin_email')}
            />

            <Input
              label="Senha de Acesso *"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
              error={errors.admin_senha?.message}
              {...register('admin_senha')}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-3 shadow-md"
            isLoading={isLoading}
            rightIcon={<Sparkles className="w-4 h-4" />}
          >
            Criar Minha Empresa & Acessar
          </Button>
        </form>

        {/* Link para Login */}
        <div className="mt-6 pt-4 border-t border-[#002B5B]/8 text-center text-xs text-[#5E6878]">
          <span>Já possui uma empresa cadastrada? </span>
          <Link
            to="/login"
            className="font-bold text-[#002B5B] hover:text-[#427D9D] transition-colors inline-flex items-center gap-1 ml-1"
          >
            Acessar sua conta <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Footer info */}
        <div className="mt-4 flex items-center justify-center gap-1 text-[11px] text-[#5E6878]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2F9E6D]" />
          <span>Isolamento Total de Dados Multi-Tenant</span>
        </div>
      </div>
    </div>
  );
};
