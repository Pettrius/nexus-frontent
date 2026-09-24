/**
 Converts any number, string, decimal or null/undefined to a safe JavaScript number.
 */
export const toNumber = (val: any, fallback = 0): number => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'number') return isNaN(val) ? fallback : val;
  const parsed = parseFloat(String(val));
  return isNaN(parsed) ? fallback : parsed;
};

/**
 * Formats any numeric value safely to 2 decimal places string (e.g. "120.00").
 */
export const formatMoney = (val: any): string => {
  return toNumber(val).toFixed(2);
};

const REAIS = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/**
 * Valor em reais no padrão brasileiro: "R$ 750.670,82".
 * Negativo sai como "-R$ 151.785,19" (e não "R$ -151785.19").
 */
export const formatCurrency = (val: unknown): string => REAIS.format(toNumber(val));

/** Quantidade com milhar e até 3 casas, sem zeros à toa: "1.250", "2,5". */
export const formatQuantity = (val: unknown): string =>
  toNumber(val).toLocaleString('pt-BR', { maximumFractionDigits: 3 });

/** Percentual no padrão brasileiro, sem zeros à toa: "20,2%", "10%". */
export const formatPercent = (val: unknown, casas = 1): string =>
  `${toNumber(val).toLocaleString('pt-BR', { maximumFractionDigits: casas })}%`;

/**
 * Formats any date string (ISO or YYYY-MM-DD) to Brazilian date format "DD/MM/AAAA".
 */
export const formatDate = (val?: string | null): string => {
  if (!val) return '-';
  try {
    if (val.includes('T')) {
      return new Date(val).toLocaleDateString('pt-BR');
    }
    const [y, m, d] = val.split('-');
    if (y && m && d) {
      return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
    }
    return new Date(val).toLocaleDateString('pt-BR');
  } catch {
    return val;
  }
};

/**
 * Formats any date string (ISO or timestamp) to Brazilian date & time format "DD/MM/AAAA HH:mm".
 */
export const formatDateTime = (val?: string | null): string => {
  if (!val) return '-';
  try {
    const d = new Date(val);
    if (isNaN(d.getTime())) return val;
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return val;
  }
};

