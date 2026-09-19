import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
  createdAt: number;
}

interface ToastState {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id' | 'createdAt'>) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  addToast: (toastData) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newToast: ToastItem = {
      ...toastData,
      id,
      createdAt: Date.now(),
      duration: toastData.duration ?? (toastData.type === 'error' ? 6500 : 4500),
    };

    set((state) => {
      // Limita a 5 toasts simultâneos para não poluir a tela
      const updated = [newToast, ...state.toasts.slice(0, 4)];
      return { toasts: updated };
    });

    return id;
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },
}));

/**
 * Objeto auxiliar para disparar Toasts diretamente em qualquer lugar
 * do código sem precisar do hook `useToastStore`.
 */
export const toast = {
  success: (message: string, title?: string, duration?: number) => {
    return useToastStore.getState().addToast({
      type: 'success',
      message,
      title: title || 'Sucesso',
      duration,
    });
  },

  error: (message: string, title?: string, duration?: number) => {
    return useToastStore.getState().addToast({
      type: 'error',
      message,
      title: title || 'Atenção / Erro',
      duration,
    });
  },

  warning: (message: string, title?: string, duration?: number) => {
    return useToastStore.getState().addToast({
      type: 'warning',
      message,
      title: title || 'Aviso',
      duration,
    });
  },

  info: (message: string, title?: string, duration?: number) => {
    return useToastStore.getState().addToast({
      type: 'info',
      message,
      title: title || 'Informação',
      duration,
    });
  },

  dismiss: (id: string) => {
    useToastStore.getState().removeToast(id);
  },
};
