import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { empresaService } from '../../services/empresaService';
import { useAuthStore } from '../../store/useAuthStore';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Building2, Mail, Phone, MapPin } from 'lucide-react';

export const EmpresaPage: React.FC = () => {
  const { tenantId } = useAuthStore();
  const { data: empresa } = useQuery({
    queryKey: ['empresaPerfil'],
    queryFn: () => empresaService.obterPerfil(),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#002B5B] tracking-tight flex items-center gap-2">
          <Building2 className="w-7 h-7 text-[#002B5B]" />
          Configurações da Empresa (Tenant Multi-Empresa)
        </h1>
        <p className="text-sm text-[#5E6878] mt-1">
          Dados da empresa cadastrada sob o identificador do tenant logado.
        </p>
      </div>

      <Card padding="lg" className="max-w-2xl space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#002B5B]/8">
          <div>
            <h2 className="text-xl font-bold text-[#002B5B]">
              {empresa?.nome || 'INTELLIDATA TECNOLOGIA LTDA'}
            </h2>
            <p className="text-xs text-[#5E6878] mt-0.5">Perfil de Operação Comercial</p>
          </div>
          <Badge variant="primary" size="md">
            Empresa: {tenantId || 'demo'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="flex items-center gap-2 text-[#2E3644] p-3 bg-[#F4F7FA] rounded-xl">
            <Mail className="w-4 h-4 text-[#427D9D]" />
            <div>
              <span className="text-[#5E6878] block text-[10px] uppercase font-bold">E-mail:</span>
              <span className="font-semibold">{empresa?.email || 'contato@intellidata.com'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[#2E3644] p-3 bg-[#F4F7FA] rounded-xl">
            <Phone className="w-4 h-4 text-[#2F9E6D]" />
            <div>
              <span className="text-[#5E6878] block text-[10px] uppercase font-bold">Telefone:</span>
              <span className="font-semibold">{empresa?.telefone || '(11) 99999-9999'}</span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-[#F4F7FA] rounded-xl space-y-1 text-xs">
          <span className="text-[#5E6878] text-[10px] uppercase font-bold flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#002B5B]" /> Endereço Cadastrado:
          </span>
          <p className="font-semibold text-[#002B5B]">
            {empresa?.logradouro || 'Rua Exemplo, 123'} - {empresa?.cidade || 'São Paulo'} / {empresa?.estado || 'SP'} - CEP {empresa?.cep || '01000-000'}
          </p>
        </div>
      </Card>
    </div>
  );
};
