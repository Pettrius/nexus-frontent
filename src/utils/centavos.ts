/**
 * Contas de dinheiro da venda em centavos inteiros, com as mesmas regras do
 * backend (app/modules/vendas/service.py):
 *
 * - quantidade com 3 casas, preço, desconto em reais e pagamento com 2,
 *   percentual de desconto com 2 — a precisão das colunas do banco;
 * - arredondamento comercial: meio centavo sobe (4,525 vira 4,53).
 *
 * Em ponto flutuante, 45,25 × 10% dá 4,52499…: a tela mostrava um desconto e o
 * banco gravava outro. E como o backend confere se os pagamentos fecham com o
 * total ao centavo, a tela precisa chegar exatamente no mesmo número.
 */

/** Divisão inteira com meio para cima (afastando do zero, como o ROUND_HALF_UP do Python). */
const dividirArredondando = (numerador: bigint, divisor: bigint): bigint => {
  const metade = divisor / 2n;
  return numerador >= 0n ? (numerador + metade) / divisor : -((-numerador + metade) / divisor);
};

/**
 * Número da tela como inteiro na escala pedida, arredondado como no backend.
 * Vai pelo texto: 3,335 em binário é 3,33499…, e multiplicar por 1000 erraria.
 */
const escalar = (valor: number, casas: number): bigint => {
  if (!Number.isFinite(valor)) return 0n;
  const [inteiro, fracao] = valor.toFixed(10).split('.');
  const emDezBilionesimos = BigInt(`${inteiro}${fracao}`); // valor × 10^10, com sinal
  return dividirArredondando(emDezBilionesimos, 10n ** BigInt(10 - casas));
};

/** R$ → centavos inteiros (R$ 40,72 → 4072). */
export const paraCentavos = (reais: number): number => Number(escalar(reais, 2));

/** Subtotal de um item: quantidade × preço, arredondado no centavo. */
export const centavosDoItem = (quantidade: number, precoUnitario: number): number =>
  Number(dividirArredondando(escalar(quantidade, 3) * escalar(precoUnitario, 2), 1000n));

/** Desconto da venda em centavos — nunca maior que o subtotal. */
export const centavosDoDesconto = (
  subtotalCentavos: number,
  tipo: 'percentual' | 'valor',
  percentual: number,
  valorEmReais: number
): number => {
  if (subtotalCentavos <= 0) return 0;
  const desconto =
    tipo === 'valor'
      ? escalar(valorEmReais, 2)
      : // subtotal × (percentual com 2 casas) / 100 → divide por 100 × 100
        dividirArredondando(BigInt(subtotalCentavos) * escalar(percentual, 2), 10_000n);
  return Math.min(Number(desconto), subtotalCentavos);
};
