import { QueryClient, MutationCache } from '@tanstack/react-query';
import { parseApiError } from '../utils/apiError';
import { toast } from '../store/useToastStore';

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error: unknown, _variables, _context, mutation) => {
      // Permite que mutações suprimam o Toast global se desejado definindo meta: { suppressGlobalToast: true }
      if (mutation.meta?.suppressGlobalToast) return;

      const parsed = parseApiError(error);
      toast.error(parsed.message);
    },
  }),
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
