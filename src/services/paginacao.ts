import { AxiosResponse } from 'axios';

/** Um recorte de uma listagem: os registros da página e o total que existe no banco. */
export interface Pagina<T> {
  itens: T[];
  total: number;
}

/**
 * O backend devolve a lista no corpo e o total no cabeçalho `X-Total-Count`
 * (exposto pelo CORS). Se o cabeçalho não vier — proxy antigo, resposta em
 * cache — caímos no tamanho da própria lista, que é o melhor palpite possível.
 */
export const extrairPagina = <T>(resposta: AxiosResponse<T[]>): Pagina<T> => {
  const cabecalho = resposta.headers['x-total-count'];
  const total = Number(cabecalho);

  return {
    itens: resposta.data,
    total: Number.isFinite(total) && cabecalho !== undefined ? total : resposta.data.length,
  };
};

/** Converte o número da página (1-based, como o usuário vê) em skip/limit. */
export const recorte = (pagina: number, porPagina: number) => ({
  skip: (pagina - 1) * porPagina,
  limit: porPagina,
});
