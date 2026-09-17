import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      retry: 1,
      staleTime: 1000 * 60 * 10, // 10 minutos de cache quente em memória
      gcTime: 1000 * 60 * 30, // 30 minutos de persistência na memória
    },
  },
});
