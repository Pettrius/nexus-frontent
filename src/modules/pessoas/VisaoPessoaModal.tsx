import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  DollarSign,
  Loader2,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { clsx } from 'clsx';
import { vendaService } from '../../services/vendaService';
import { financeiroService } from '../../services/financeiroService';
import { Pessoa } from '../../types/pessoa';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { usePermissao } from '../../hooks/usePermissao';
import { P } from '../../types/permissao';
import { formatMoney, toNumber } from '../../utils/formatters';

interface Props {
  pessoa: Pessoa | null;
  onClose: () => void;
  abaInicial?: 'compras' | 'financeiro';
}

const formatarData = (valor?: string | null) => {
  if (!valor) return '—';
  const [ano, mes, dia] = valor.slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
};

/** Um título pendente cuja data de vencimento já passou (o status continua "pendente"). */
const estaVencido = (vencimento: string, status: string) => {
  if (status !== 'pendente') return false;
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const [a, m, d] = vencimento.slice(0, 10).split('-').map(Number);
  return new Date(a, m - 1, d, 23, 59, 59) < hoje;
};

/**
 * Visão consolidada de uma pessoa: o que ela comprou e o que está em aberto.
 *
 * Evita o caminho antigo de sair de Pessoas, abrir Financeiro e filtrar na mão.
 * As abas respeitam o papel do usuário — quem não tem acesso a uma área não a vê.
 */
export const VisaoPessoaModal: React.FC<Props> = ({ pessoa, onClose, abaInicial = 'compras' }) => {
  const { pode } = usePermissao();
  const podeVerCompras = pode(P.VENDAS_LER);
  const podeVerFinanceiro = pode(P.FINANCEIRO_LER);

  const [aba, setAba] = useState<'compras' | 'financeiro'>(abaInicial);
  const abaAtiva = aba === 'compras' && !podeVerCompras ? 'financeiro' : aba;
  const aberto = !!pessoa;

  const { data: vendas = [], isLoading: carregandoVendas } = useQuery({
    queryKey: ['vendas-da-pessoa', pessoa?.id],
    queryFn: () => vendaService.listar({ cliente_id: pessoa!.id, limit: 200 }),
    enabled: aberto && podeVerCompras,
  });

  const { data: titulos = [], isLoading: carregandoTitulos } = useQuery({
    queryKey: ['titulos-da-pessoa', pessoa?.id],
    queryFn: () => financeiroService.listarTitulos({ pessoa_id: pessoa!.id, limit: 200 }),
    enabled: aberto && podeVerFinanceiro,
  });

  const resumoCompras = useMemo(() => {
    const concluidas = vendas.filter((v) => v.status === 'concluida');
    const total = concluidas.reduce((acc, v) => acc + toNumber(v.valor_liquido), 0);
    return {
      concluidas: concluidas.length,
      total,
      ticketMedio: concluidas.length ? total / concluidas.length : 0,
      emAberto: vendas.filter((v) => v.status === 'prospecto').length,
    };
  }, [vendas]);

  const resumoFinanceiro = useMemo(() => {
    let aReceber = 0;
    let aPagar = 0;
    let vencido = 0;
    let liquidado = 0;
    titulos.forEach((t) => {
      const valor = toNumber(t.valor);
      if (t.status === 'pago') liquidado += valor;
      else if (t.status === 'pendente') {
        if (t.tipo === 'receita') aReceber += valor;
        else aPagar += valor;
        if (estaVencido(t.data_vencimento, t.status)) vencido += valor;
      }
    });
    return { aReceber, aPagar, vencido, liquidado };
  }, [titulos]);

  if (!pessoa) return null;

  const abas: { id: 'compras' | 'financeiro'; rotulo: string; icone: React.ReactNode; visivel: boolean }[] = [
    { id: 'compras', rotulo: 'Compras', icone: <ShoppingCart className="w-4 h-4" />, visivel: podeVerCompras },
    { id: 'financeiro', rotulo: 'Financeiro', icone: <DollarSign className="w-4 h-4" />, visivel: podeVerFinanceiro },
  ];

  return (
    <Modal
      isOpen={aberto}
      onClose={onClose}
      title={pessoa.nome}
      description="Histórico de compras e situação financeira desta pessoa."
      maxWidth="2xl"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-1.5">
          {pessoa.is_cliente && <Badge variant="info">Cliente</Badge>}
          {pessoa.is_fornecedor && <Badge variant="warning">Fornecedor</Badge>}
          {pessoa.is_funcionario && <Badge variant="success">Colaborador</Badge>}
        </div>

        {/* Abas */}
        <div className="flex border-b border-[#002B5B]/10 dark:border-white/10 gap-2">
          {abas.filter((a) => a.visivel).map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAba(a.id)}
              className={clsx(
                'flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold transition-colors border-b-2 -mb-px',
                abaAtiva === a.id
                  ? 'border-[#427D9D] text-[#002B5B] dark:text-white'
                  : 'border-transparent text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white'
              )}
            >
              {a.icone}
              {a.rotulo}
            </button>
          ))}
        </div>

        {/* ABA: COMPRAS */}
        {abaAtiva === 'compras' && podeVerCompras && (
          carregandoVendas ? (
            <Carregando />
          ) : vendas.length === 0 ? (
            <Vazio texto="Esta pessoa ainda não tem vendas registradas." />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Indicador rotulo="Compras concluídas" valor={String(resumoCompras.concluidas)} />
                <Indicador rotulo="Total comprado" valor={`R$ ${formatMoney(resumoCompras.total)}`} destaque />
                <Indicador rotulo="Ticket médio" valor={`R$ ${formatMoney(resumoCompras.ticketMedio)}`} />
                <Indicador rotulo="Orçamentos em aberto" valor={String(resumoCompras.emAberto)} />
              </div>

              <Tabela cabecalho={['Venda', 'Data', 'Status', 'Valor']}>
                {vendas.map((v) => (
                  <tr key={v.id} className="hover:bg-[#F4F7FA] dark:hover:bg-white/5 transition-colors">
                    <td className="p-3 font-bold text-[#002B5B] dark:text-white">#{v.numero_venda || v.id}</td>
                    <td className="p-3 text-[#5E6878] dark:text-slate-300">
                      {v.data_venda ? new Date(v.data_venda).toLocaleDateString('pt-BR') : '—'}
                    </td>
                    <td className="p-3">
                      {v.status === 'concluida' ? (
                        <Badge variant="success">Concluída</Badge>
                      ) : v.status === 'cancelada' ? (
                        <Badge variant="neutral">Cancelada</Badge>
                      ) : (
                        <Badge variant="warning">Em aberto</Badge>
                      )}
                    </td>
                    <td className="p-3 num-tabular font-bold text-[#002B5B] dark:text-white">
                      R$ {formatMoney(v.valor_liquido)}
                    </td>
                  </tr>
                ))}
              </Tabela>
            </>
          )
        )}

        {/* ABA: FINANCEIRO */}
        {abaAtiva === 'financeiro' && podeVerFinanceiro && (
          carregandoTitulos ? (
            <Carregando />
          ) : titulos.length === 0 ? (
            <Vazio texto="Nenhum lançamento financeiro vinculado a esta pessoa." />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Indicador rotulo="A receber" valor={`R$ ${formatMoney(resumoFinanceiro.aReceber)}`} destaque />
                <Indicador rotulo="A pagar" valor={`R$ ${formatMoney(resumoFinanceiro.aPagar)}`} />
                <Indicador
                  rotulo="Vencido"
                  valor={`R$ ${formatMoney(resumoFinanceiro.vencido)}`}
                  alerta={resumoFinanceiro.vencido > 0}
                />
                <Indicador rotulo="Já liquidado" valor={`R$ ${formatMoney(resumoFinanceiro.liquidado)}`} />
              </div>

              <Tabela cabecalho={['Descrição', 'Vencimento', 'Status', 'Valor']}>
                {titulos.map((t) => {
                  const vencido = estaVencido(t.data_vencimento, t.status);
                  return (
                    <tr key={t.id} className="hover:bg-[#F4F7FA] dark:hover:bg-white/5 transition-colors">
                      <td className="p-3">
                        <span className="font-semibold text-[#002B5B] dark:text-white block">
                          {t.descricao || 'Sem descrição'}
                        </span>
                        <span className="text-[11px] text-[#5E6878] dark:text-[#9BBEC8]">
                          {t.tipo === 'receita' ? 'A receber' : 'A pagar'}
                        </span>
                      </td>
                      <td className="p-3 text-[#5E6878] dark:text-slate-300">
                        {formatarData(t.data_vencimento)}
                      </td>
                      <td className="p-3">
                        {t.status === 'pago' ? (
                          <Badge variant="success">Pago</Badge>
                        ) : t.status === 'cancelado' ? (
                          <Badge variant="neutral">Cancelado</Badge>
                        ) : vencido ? (
                          <Badge variant="danger">Vencido</Badge>
                        ) : (
                          <Badge variant="warning">Em aberto</Badge>
                        )}
                      </td>
                      <td
                        className={clsx(
                          'p-3 num-tabular font-bold',
                          vencido ? 'text-[#C63B3B] dark:text-rose-400' : 'text-[#002B5B] dark:text-white'
                        )}
                      >
                        R$ {formatMoney(t.valor)}
                      </td>
                    </tr>
                  );
                })}
              </Tabela>
            </>
          )
        )}
      </div>
    </Modal>
  );
};

const Indicador: React.FC<{ rotulo: string; valor: string; destaque?: boolean; alerta?: boolean }> = ({
  rotulo,
  valor,
  destaque,
  alerta,
}) => (
  <div
    className={clsx(
      'p-3 rounded-xl border text-xs',
      alerta
        ? 'bg-[#FBE6E6] dark:bg-rose-500/10 border-[#C63B3B]/30'
        : 'bg-[#F4F7FA] dark:bg-[#001C3E] border-transparent dark:border-white/10'
    )}
  >
    <span className="text-[10px] uppercase font-bold text-[#5E6878] dark:text-[#9BBEC8] flex items-center gap-1">
      {alerta && <AlertTriangle className="w-3 h-3 text-[#C63B3B] dark:text-rose-400" />}
      {rotulo}
    </span>
    <span
      className={clsx(
        'font-bold num-tabular block mt-0.5',
        alerta
          ? 'text-[#C63B3B] dark:text-rose-400'
          : destaque
          ? 'text-base text-[#002B5B] dark:text-white'
          : 'text-[#2E3644] dark:text-slate-200'
      )}
    >
      {valor}
    </span>
  </div>
);

const Tabela: React.FC<{ cabecalho: string[]; children: React.ReactNode }> = ({ cabecalho, children }) => (
  <div className="border border-[#002B5B]/10 dark:border-white/15 rounded-xl overflow-hidden max-h-80 overflow-y-auto">
    <table className="w-full text-left text-xs">
      <thead className="bg-[#EDF1F6] dark:bg-white/10 text-[#002B5B] dark:text-white font-bold sticky top-0">
        <tr>
          {cabecalho.map((c) => (
            <th key={c} className="p-3">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-[#002B5B]/8 dark:divide-white/10 bg-white dark:bg-[#00244D]">
        {children}
      </tbody>
    </table>
  </div>
);

const Carregando: React.FC = () => (
  <div className="flex items-center justify-center py-12">
    <Loader2 className="w-5 h-5 animate-spin text-[#427D9D]" />
  </div>
);

const Vazio: React.FC<{ texto: string }> = ({ texto }) => (
  <div className="flex flex-col items-center gap-2 py-12 text-center">
    <TrendingUp className="w-8 h-8 text-[#8B95A3] dark:text-[#9BBEC8]/50" />
    <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8]">{texto}</p>
  </div>
);
