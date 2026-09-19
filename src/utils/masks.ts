/**
 * Utilitários para aplicação e remoção de máscaras em formulários brasileiros.
 */

/**
 * Remove qualquer caractere que não seja dígito numérico.
 */
export const unmask = (value?: string | null): string => {
  if (!value) return '';
  return String(value).replace(/\D/g, '');
};

/**
 * Aplica máscara dinâmica de CPF (000.000.000-00) ou CNPJ (00.000.000/0000-00).
 */
export const maskCpfCnpj = (value?: string | null): string => {
  const digits = unmask(value).slice(0, 14);
  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
};

/**
 * Aplica máscara de CNPJ (00.000.000/0000-00) desde o primeiro dígito.
 */
export const maskCnpj = (value?: string | null): string => {
  return unmask(value)
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
};

/**
 * Aplica máscara de Telefone fixo (00) 0000-0000 ou Celular (00) 00000-0000.
 */
export const maskPhone = (value?: string | null): string => {
  const digits = unmask(value).slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d{1,4})$/, '$1-$2');
  }
  return digits
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})$/, '$1-$2');
};

/**
 * Aplica máscara de CEP (00000-000).
 */
export const maskCep = (value?: string | null): string => {
  const digits = unmask(value).slice(0, 8);
  return digits.replace(/^(\d{5})(\d{1,3})$/, '$1-$2');
};
