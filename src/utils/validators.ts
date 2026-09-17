import { unmask } from './masks';

/**
 * Valida CPF de acordo com o algoritmo oficial da Receita Federal.
 */
export const validateCpf = (cpf: string): boolean => {
  const digits = unmask(cpf);
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;

  // Primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(digits[i], 10) * (10 - i);
  }
  let rest = (sum * 10) % 11;
  const d1 = rest === 10 || rest === 11 ? 0 : rest;
  if (d1 !== parseInt(digits[9], 10)) return false;

  // Segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(digits[i], 10) * (11 - i);
  }
  rest = (sum * 10) % 11;
  const d2 = rest === 10 || rest === 11 ? 0 : rest;
  if (d2 !== parseInt(digits[10], 10)) return false;

  return true;
};

/**
 * Valida CNPJ de acordo com o algoritmo oficial da Receita Federal.
 */
export const validateCnpj = (cnpj: string): boolean => {
  const digits = unmask(cnpj);
  if (digits.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(digits)) return false;

  const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  let sum1 = 0;
  for (let i = 0; i < 12; i++) {
    sum1 += parseInt(digits[i], 10) * weights1[i];
  }
  const rest1 = sum1 % 11;
  const d1 = rest1 < 2 ? 0 : 11 - rest1;
  if (d1 !== parseInt(digits[12], 10)) return false;

  const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  let sum2 = 0;
  for (let i = 0; i < 13; i++) {
    sum2 += parseInt(digits[i], 10) * weights2[i];
  }
  const rest2 = sum2 % 11;
  const d2 = rest2 < 2 ? 0 : 11 - rest2;
  if (d2 !== parseInt(digits[13], 10)) return false;

  return true;
};

/**
 * Valida CPF ou CNPJ com base no comprimento dos dígitos numéricos.
 * Retorna true se vazio (pois o campo é opcional).
 */
export const validateCpfCnpj = (doc?: string | null): boolean => {
  if (!doc) return true;
  const trimmed = doc.trim();
  if (!trimmed) return true;
  const digits = unmask(trimmed);
  if (!digits) return false;
  if (digits.length === 11) return validateCpf(digits);
  if (digits.length === 14) return validateCnpj(digits);
  return false;
};

/**
 * Valida telefone celular (11 dígitos) ou fixo (10 dígitos) no Brasil.
 * Retorna true se vazio (pois o campo é opcional).
 */
export const validatePhone = (phone?: string | null): boolean => {
  if (!phone) return true;
  const trimmed = phone.trim();
  if (!trimmed) return true;
  const digits = unmask(trimmed);
  if (!digits) return false;
  if (digits.length !== 10 && digits.length !== 11) return false;

  // DDD válido (11 a 99)
  const ddd = parseInt(digits.slice(0, 2), 10);
  if (ddd < 11 || ddd > 99) return false;

  // Celular (11 dígitos) deve ter 9 como terceiro dígito
  if (digits.length === 11 && digits[2] !== '9') return false;

  return true;
};

/**
 * Valida CEP brasileiro (8 dígitos).
 * Retorna true se vazio (pois o campo é opcional).
 */
export const validateCep = (cep?: string | null): boolean => {
  if (!cep) return true;
  const trimmed = cep.trim();
  if (!trimmed) return true;
  const digits = unmask(trimmed);
  if (!digits) return false;
  return digits.length === 8;
};

/**
 * Valida formato básico de e-mail.
 * Retorna true se vazio (pois o campo é opcional).
 */
export const validateEmail = (email?: string | null): boolean => {
  if (!email) return true;
  const trimmed = email.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
};
