import { useEffect, useState } from 'react';

/**
 * Segura um valor até ele parar de mudar.
 *
 * A busca das listagens agora vai ao servidor: sem isto, cada tecla digitada
 * viraria uma requisição.
 */
export const useDebounce = <T>(valor: T, milissegundos = 350): T => {
  const [atrasado, setAtrasado] = useState(valor);

  useEffect(() => {
    const id = setTimeout(() => setAtrasado(valor), milissegundos);
    return () => clearTimeout(id);
  }, [valor, milissegundos]);

  return atrasado;
};
