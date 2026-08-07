import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { authService } from '../../services/authService';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Building, Mail, Lock, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';

const loginSchema = z.object({
  identificador: z.string().min(1, 'O identificador da empresa é obrigatório'),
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
          : 'Identificador do Tenant ou credenciais incorretas. Tente novamente.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#002B5B] flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background ambient glow circles */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#427D9D]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#9BBEC8]/15 rounded-full blur-3xl pointer-events-none" />

      {/* Main Login Box */}
      <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_28px_60px_rgba(0,43,91,0.3)] border border-white/20 p-8 sm:p-10 relative z-10">
        {/* Brand */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#002B5B] to-[#427D9D] flex items-center justify-center shadow-md mb-3">
            <span className="font-extrabold text-white text-2xl tracking-tight">N</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#002B5B] tracking-tight">NEXUS ERP</h1>
          <p className="text-xs text-[#5E6878] mt-1 font-medium">
            Gestão Comercial Multi-Tenant & Inteligência Artificial
          </p>
        </div>

        {/* Test Credentials Helper Box */}
        <div className="mb-6 p-3.5 bg-[#ECF3F6] border border-[#427D9D]/20 rounded-2xl text-xs space-y-1">
          <span className="font-bold text-[#002B5B] block">Credenciais Padrão do Tenant (Demo):</span>
          <div className="flex justify-between text-[#5E6878]">
            <span>Tenant (Identificador): <strong className="text-[#002B5B]">demo</strong></span>
            <span>E-mail: <strong className="text-[#002B5B]">admin@demo.com</strong></span>
          </div>
          <div className="text-[#5E6878]">
            <span>Senha: <strong className="text-[#002B5B]">admin123</strong></span>
          </div>
        </div>

        {errorMessage && (
          <div className="mb-6 p-3.5 bg-[#FBE6E6] border border-[#C63B3B]/20 rounded-xl flex items-start gap-2.5 text-xs text-[#C63B3B] font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Identificador do Tenant (Empresa)"
            placeholder="Ex: demo"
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
            className="w-full mt-2"
            isLoading={isLoading}
            rightIcon={<Sparkles className="w-4 h-4" />}
          >
            Acessar Plataforma NEXUS
          </Button>
        </form>

        {/* Footer info */}
        <div className="mt-8 pt-5 border-t border-[#002B5B]/8 flex items-center justify-between text-[11px] text-[#5E6878]">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2F9E6D]" /> Conexão JWT Segura
          </span>
          <span>FastAPI + MySQL Backend</span>
        </div>
      </div>
    </div>
  );
};
