import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { tenantService } from '../../services/tenantService';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { maskPhone } from '../../utils/masks';
import { validatePhone } from '../../utils/validators';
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
  ArrowLeft,
  BrainCircuit,
  Zap,
  Layers,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
} from 'lucide-react';

const RESERVED_SLUGS = ['admin', 'api', 'app', 'root', 'auth', 'system', 'null', 'undefined'];

const registerSchema = z.object({
  nome_empresa: z
    .string({ required_error: 'Nome da empresa é obrigatório' })
    .trim()
    .min(2, 'Nome da empresa deve ter pelo menos 2 caracteres')
    .max(100, 'Nome da empresa deve ter no máximo 100 caracteres'),
  identificador: z
    .string({ required_error: 'Código da empresa é obrigatório' })
    .trim()
    .toLowerCase()
    .min(2, 'O código deve ter pelo menos 2 caracteres')
    .max(30, 'O código deve ter no máximo 30 caracteres')
    .regex(/^[a-z0-9_]+$/, 'Use apenas letras minúsculas sem acento, números e underline')
    .refine((slug) => !RESERVED_SLUGS.includes(slug), {
      message: 'Este código é reservado pelo sistema. Escolha outro identificador.',
    }),
  admin_nome: z
    .string({ required_error: 'Nome do responsável é obrigatório' })
    .trim()
    .min(2, 'Nome do responsável deve ter pelo menos 2 caracteres')
    .max(80, 'Nome muito longo')
    .regex(/^[A-Za-zÀ-ÖØ-öø-ÿ\s]+$/, 'O nome deve conter apenas letras'),
  telefone: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val || !val.trim()) return true;
        return validatePhone(val);
      },
      { message: 'Informe um telefone ou WhatsApp válido com DDD (ex: (11) 99999-9999)' }
    ),
  admin_email: z
    .string({ required_error: 'E-mail é obrigatório' })
    .trim()
    .toLowerCase()
    .min(5, 'E-mail é obrigatório')
    .email('Digite um e-mail válido (ex: contato@empresa.com)')
    .refine((val) => /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(val), {
      message: 'Formato de e-mail inválido',
    }),
  admin_senha: z
    .string({ required_error: 'A senha é obrigatória' })
    .min(4, 'A senha deve conter no mínimo 4 caracteres')
    .max(64, 'A senha deve conter no máximo 64 caracteres'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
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
    setValue('nome_empresa', nome, { shouldValidate: true });
    const slug = nome
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 30);
    setValue('identificador', slug, { shouldValidate: true });
  };

  // Garante que o identificador permaneça com apenas letras minúsculas, números e underline
  const handleIdentificadorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const slug = e.target.value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9_]/g, '')
      .slice(0, 30);
    setValue('identificador', slug, { shouldValidate: true });
  };

  // Aplica máscara dinâmica de telefone/celular com DDD
  const handleTelefoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = maskPhone(e.target.value);
    setValue('telefone', masked, { shouldValidate: true });
  };

  const onSubmit = async (data: RegisterFormData) => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const response = await tenantService.provisionar({
        nome_empresa: data.nome_empresa.trim(),
        identificador: data.identificador.toLowerCase().trim(),
        admin_nome: data.admin_nome.trim(),
        admin_email: data.admin_email.toLowerCase().trim(),
        admin_senha: data.admin_senha,
        telefone: data.telefone?.trim() || undefined,
      });

      // Login automático com os tokens retornados
      setAuth({
        accessToken: response.access_token,
        refreshToken: response.refresh_token,
        tenantId: response.tenant.identificador,
        user: {
          email: data.admin_email.toLowerCase().trim(),
          identificador: response.tenant.identificador,
          nome: data.admin_nome.trim(),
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
    <div className="dark min-h-screen w-full flex flex-col lg:flex-row bg-[#030B15] text-white relative overflow-hidden font-sans">
      
      {/* LEFT SIDE - ENTERPRISE HERO & ARTWORK */}
      <div className="lg:w-6/12 xl:w-7/12 relative flex flex-col justify-between p-8 sm:p-12 lg:p-16 overflow-hidden bg-gradient-to-br from-[#031326] via-[#06203D] to-[#020B18]">
        
        {/* Ambient glow lights */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#38BDF8]/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-[#0284C7]/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-[40%] left-[30%] w-[350px] h-[350px] bg-[#6366F1]/10 rounded-full blur-[120px] pointer-events-none" />

        {/* Abstract Grid Backdrop Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b12_1px,transparent_1px),linear-gradient(to_bottom,#1e293b12_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

        {/* Top Header Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#06203D]/90 backdrop-blur-md border border-sky-400/30 flex items-center justify-center shadow-lg shadow-sky-950/50 group hover:border-sky-400/60 transition-all">
            <BrainCircuit className="w-6 h-6 text-sky-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold text-white tracking-tight">IntelliData ERP</span>
              <span className="text-[10px] font-semibold tracking-wide uppercase bg-sky-500/20 text-sky-300 border border-sky-400/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-sky-400" /> Multi-Tenant IA
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Gestão Comercial & Inteligência de Dados</p>
          </div>
        </div>

        {/* Center Artwork & Visual Highlights */}
        <div className="relative z-10 my-10 lg:my-0 space-y-8 max-w-2xl">
          
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15] text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-sky-200">
              Acelerando a Gestão <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-300">
                da sua Empresa com IA.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 font-normal leading-relaxed max-w-xl">
              Crie seu tenant corporativo em 1 minuto. Obtenha um ambiente completo e segregado com controle de estoque, PDV ágil, financeiro integrado e assistente inteligente.
            </p>
          </div>

          {/* Cards Showcase */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            
            {/* Card 1 */}
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-sky-500/20 backdrop-blur-md hover:border-sky-400/40 transition-all duration-300 group shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform">
                  <Zap className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-sky-300 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-md flex items-center gap-1">
                  Ativação Automática
                </span>
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Provisionamento Imediato</h3>
              <p className="text-xs text-slate-400">Banco de dados dedicado e esquemas configurados instantaneamente para a sua operação.</p>
            </div>

            {/* Card 2 */}
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-indigo-500/20 backdrop-blur-md hover:border-indigo-400/40 transition-all duration-300 group shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                  <Layers className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md">
                  Isolamento Total
                </span>
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Privacidade Multi-Tenant</h3>
              <p className="text-xs text-slate-400">Seus dados comerciais segregados por tenant, garantindo privacidade e compliance.</p>
            </div>

          </div>

          {/* Micro badges list */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-1 font-medium">
            <div className="flex items-center gap-1.5 bg-slate-800/40 px-3 py-1.5 rounded-lg border border-slate-700/50">
              <CheckCircle2 className="w-4 h-4 text-sky-400" />
              <span>Sem Taxa de Implantação</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-800/40 px-3 py-1.5 rounded-lg border border-slate-700/50">
              <CheckCircle2 className="w-4 h-4 text-sky-400" />
              <span>PDV & Estoque em Tempo Real</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-800/40 px-3 py-1.5 rounded-lg border border-slate-700/50">
              <Cpu className="w-4 h-4 text-indigo-400" />
              <span>Assistente IntelliData AI</span>
            </div>
          </div>

        </div>

        {/* Footer info in Hero panel */}
        <div className="relative z-10 pt-6 text-xs text-slate-400 flex items-center justify-between border-t border-slate-800/60">
          <span>&copy; {new Date().getFullYear()} IntelliData ERP Inc. Todos os direitos reservados.</span>
          <span className="flex items-center gap-1.5 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Criptografia de Ponta a Ponta
          </span>
        </div>

      </div>

      {/* RIGHT SIDE - FORM CONTAINER */}
      <div className="lg:w-6/12 xl:w-5/12 flex flex-col justify-center p-6 sm:p-10 lg:p-12 bg-[#051528] lg:border-l border-slate-800/80 relative z-20 shadow-2xl overflow-y-auto max-h-screen">
        
        <div className="w-full max-w-lg mx-auto space-y-6 my-auto">
          
          {/* Header text */}
          <div className="space-y-1.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 font-semibold mb-2 transition-colors group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Voltar para o início</span>
            </Link>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 bg-sky-500/10 border border-sky-400/20 px-2.5 py-1 rounded-full mb-1">
              <Sparkles className="w-3.5 h-3.5" /> Cadastro Corporativo
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Cadastre sua Empresa</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Preencha os dados abaixo para provisionar seu ambiente exclusivo.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-2.5 text-xs text-rose-300 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Register Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" autoComplete="off">
            
            {/* Bloco 1: Dados da Empresa */}
            <div className="space-y-3 pt-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400/90 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> Dados da Empresa
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Input
                  label="Nome da Empresa *"
                  placeholder="Ex: Tech Store Informática"
                  maxLength={100}
                  leftIcon={<Building2 className="w-4 h-4" />}
                  error={errors.nome_empresa?.message}
                  autoComplete="off"
                  {...register('nome_empresa', { onChange: handleNomeEmpresaChange })}
                />

                <Input
                  label="Código / Tenant ID *"
                  placeholder="Ex: techstore"
                  maxLength={30}
                  leftIcon={<Hash className="w-4 h-4" />}
                  error={errors.identificador?.message}
                  helperText="Código usado para login da equipe"
                  autoComplete="off"
                  {...register('identificador', { onChange: handleIdentificadorChange })}
                />
              </div>
            </div>

            {/* Bloco 2: Administrador da Conta */}
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400/90 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Administrador da Conta
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Input
                  label="Nome do Responsável *"
                  placeholder="Ex: Carlos Silva"
                  maxLength={80}
                  leftIcon={<User className="w-4 h-4" />}
                  error={errors.admin_nome?.message}
                  autoComplete="off"
                  {...register('admin_nome')}
                />

                <Input
                  label="Telefone / WhatsApp"
                  placeholder="(11) 99999-9999"
                  maxLength={15}
                  leftIcon={<Phone className="w-4 h-4" />}
                  error={errors.telefone?.message}
                  autoComplete="off"
                  {...register('telefone', { onChange: handleTelefoneChange })}
                />
              </div>
            </div>

            {/* Bloco 3: Credenciais de Acesso */}
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400/90 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Acesso ao Sistema
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Input
                  label="E-mail de Acesso *"
                  type="email"
                  placeholder="admin@suaempresa.com"
                  maxLength={100}
                  leftIcon={<Mail className="w-4 h-4" />}
                  error={errors.admin_email?.message}
                  autoComplete="off"
                  {...register('admin_email')}
                />

                <Input
                  label="Senha de Acesso *"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  maxLength={64}
                  leftIcon={<Lock className="w-4 h-4" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                      tabIndex={-1}
                      title={showPassword ? 'Ocultar senha' : 'Ver senha'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  }
                  error={errors.admin_senha?.message}
                  autoComplete="new-password"
                  {...register('admin_senha')}
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-4 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-sky-600/25 transition-all font-semibold"
              isLoading={isLoading}
              rightIcon={<Sparkles className="w-4 h-4" />}
            >
              Criar Minha Empresa & Acessar
            </Button>

            {/* Link para Login */}
            <div className="pt-2 text-center text-xs text-slate-400">
              <span>Já possui uma empresa cadastrada? </span>
              <Link
                to="/login"
                className="font-bold text-sky-400 hover:text-sky-300 transition-colors inline-flex items-center gap-1"
              >
                Acessar sua conta <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </form>

          {/* Footer info */}
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-center text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Isolamento Total de Dados Multi-Tenant
            </span>
          </div>

        </div>

      </div>

    </div>
  );
};
