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

/**
 * Formats any numeric value safely to Brazilian Real currency format (e.g. "R$ 120,00").
 */
export const formatCurrency = (val: any): string => {
  const num = toNumber(val);
  return `R$ ${num.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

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

