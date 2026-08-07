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
