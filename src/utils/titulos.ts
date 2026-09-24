import { TituloFinanceiro } from '../types/financeiro';

/**
 * Título em aberto cujo vencimento já passou (o dia do vencimento ainda conta
 * como em dia). "Vencido" não é um status gravado: é pendente fora do prazo —
 * a mesma regra que o backend usa no filtro status=vencido.
 */
export const estaVencido = (titulo: Pick<TituloFinanceiro, 'status' | 'data_vencimento'>): boolean => {
  if (titulo.status !== 'pendente') return false;
  const [ano, mes, dia] = (titulo.data_vencimento || '').split('-').map(Number);
  if (!ano || !mes || !dia) return false;

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return new Date(ano, mes - 1, dia) < hoje;
};
