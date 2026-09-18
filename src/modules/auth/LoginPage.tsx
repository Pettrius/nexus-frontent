import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { authService } from '../../services/authService';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { 
  Building,
  Building2, 
  Mail, 
  Lock, 
  ShieldCheck, 
  Sparkles, 
  AlertCircle,
  TrendingUp,
  Cpu,
  Layers,
  CheckCircle2,
  BarChart3,
  BrainCircuit,
  ArrowLeft
} from 'lucide-react';

const loginSchema = z.object({
  identificador: z.string().min(1, 'Informe o nome ou código da empresa'),
  email: z.string().email('Digite um e-mail válido'),
  senha: z.string().min(4, 'A senha deve conter no mínimo 4 caracteres'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identificador: 'demo',
      email: 'admin@demo.com',
      senha: 'admin123',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const response = await authService.login({
        identificador: data.identificador,
        email: data.email,
        senha: data.senha,
      });

      setAuth({
        accessToken: response.access_token,
        refreshToken: response.refresh_token,
        tenantId: data.identificador,
        user: {
          email: data.email,
          identificador: data.identificador,
          nome: data.email.split('@')[0],
        },
      });

      navigate('/dashboard');
    } catch (err: any) {
      console.error('Erro no login', err);
      const detail = err?.response?.data?.detail;
      setErrorMessage(
        typeof detail === 'string'
          ? detail
          : 'Empresa ou credenciais incorretas. Tente novamente.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="dark min-h-screen w-full flex flex-col lg:flex-row bg-[#030B15] text-white relative overflow-hidden font-sans">
      
      {/* LEFT SIDE - CREATIVE ENTERPRISE HERO & ARTWORK */}
      <div className="lg:w-7/12 xl:w-2/3 relative flex flex-col justify-between p-8 sm:p-12 lg:p-16 overflow-hidden bg-gradient-to-br from-[#031326] via-[#06203D] to-[#020B18]">
        
        {/* Glow ambient lights */}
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
              Controle Inteligente. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-300">
                Escala Ilimitada.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 font-normal leading-relaxed max-w-xl">
              Plataforma empresarial integrada com suporte a múltiplos tenants, módulos fiscais, controle financeiro em tempo real e assistente preditivo com Inteligência Artificial.
            </p>
          </div>

          {/* Creative Enterprise Graphics Showcase */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            
            {/* Card 1: Vendas & Preditivo */}
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-sky-500/20 backdrop-blur-md hover:border-sky-400/40 transition-all duration-300 group shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md flex items-center gap-1">
                  +34.8% <BarChart3 className="w-3 h-3" />
                </span>
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Previsão Comercial com IA</h3>
              <p className="text-xs text-slate-400">Análise contínua de fluxo de caixa e comportamento de vendas por unidade.</p>
            </div>

            {/* Card 2: Multi-Tenant Architecture */}
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-indigo-500/20 backdrop-blur-md hover:border-indigo-400/40 transition-all duration-300 group shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                  <Layers className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md">
                  Isolamento Total
                </span>
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Arquitetura Multi-Empresa</h3>
              <p className="text-xs text-slate-400">Gestão centralizada com total controle de acesso, dados segregados e alta segurança.</p>
            </div>

          </div>

          {/* Micro badges list */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-2 font-medium">
            <div className="flex items-center gap-1.5 bg-slate-800/40 px-3 py-1.5 rounded-lg border border-slate-700/50">
              <CheckCircle2 className="w-4 h-4 text-sky-400" />
              <span>Múltiplos CNPJs</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-800/40 px-3 py-1.5 rounded-lg border border-slate-700/50">
              <CheckCircle2 className="w-4 h-4 text-sky-400" />
              <span>Painel Financeiro Unificado</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-800/40 px-3 py-1.5 rounded-lg border border-slate-700/50">
              <Cpu className="w-4 h-4 text-indigo-400" />
              <span>Assistente Virtual IntelliData AI</span>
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

      {/* RIGHT SIDE - FULL SCREEN FORM CONTAINER */}
      <div className="lg:w-5/12 xl:w-1/3 flex flex-col justify-center p-8 sm:p-12 lg:p-16 bg-[#051528] lg:border-l border-slate-800/80 relative z-20 shadow-2xl">
        
        <div className="w-full max-w-sm mx-auto space-y-8">
          
          {/* Header text */}
          <div className="space-y-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 font-semibold mb-2 transition-colors group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Voltar para o início</span>
            </Link>
            <h2 className="text-2xl font-bold text-white tracking-tight">Entrar no Sistema</h2>
            <p className="text-xs text-slate-400">
              Informe as credenciais da sua empresa para continuar.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-2.5 text-xs text-rose-300 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Empresa"
              placeholder="Digite o código da empresa (ex: demo)"
              leftIcon={<Building className="w-4 h-4" />}
              error={errors.identificador?.message}
              {...register('identificador')}
            />

            <Input
              label="E-mail de Acesso"
              type="email"
              placeholder="seu.email@empresa.com"
              leftIcon={<Mail className="w-4 h-4" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Senha"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
              error={errors.senha?.message}
              {...register('senha')}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-sky-600/25 transition-all font-semibold"
              isLoading={isLoading}
              rightIcon={<Sparkles className="w-4 h-4" />}
            >
              Acessar Plataforma IntelliData
            </Button>

            {/* Link para Auto-Cadastro */}
            <div className="pt-2 text-center text-xs text-slate-400">
              <span>Não possui uma conta? </span>
              <Link
                to="/register"
                className="font-bold text-sky-400 hover:text-sky-300 transition-colors inline-flex items-center gap-1"
              >
                Cadastre sua empresa
              </Link>
            </div>
          </form>

          {/* Footer info */}
          <div className="pt-6 border-t border-slate-800/80 flex items-center justify-center text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Autenticação JWT
            </span>
          </div>

        </div>

      </div>

    </div>
  );
};

