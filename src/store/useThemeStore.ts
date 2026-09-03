import { create } from 'zustand';

export type Theme = 'light' | 'dark';

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const STORAGE_KEY = 'intellidata_theme';

const getInitialTheme = (): Theme => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch (e) {
    console.error('Erro ao ler tema do localStorage', e);
  }
  return 'light';
};

export const applyThemeToDOM = (theme: Theme) => {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    const body = document.body;
    
    // Temporarily disable CSS transitions across all elements for 0ms lag-free theme switch
    root.classList.add('disable-transitions');

    if (theme === 'dark') {
      root.classList.add('dark');
      if (body) body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      if (body) body.classList.remove('dark');
    }

    // Force flush styles and safely re-enable transitions on next animation frame
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        root.classList.remove('disable-transitions');
      });
    });
  }
};

// Immediate DOM update
if (typeof window !== 'undefined') {
  const initial = getInitialTheme();
  applyThemeToDOM(initial);
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: getInitialTheme(),

  toggleTheme: () => {
    set((state) => {
      const nextTheme = state.theme === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem(STORAGE_KEY, nextTheme);
      } catch (e) {
        console.error('Erro ao salvar tema no localStorage', e);
      }
      applyThemeToDOM(nextTheme);
      return { theme: nextTheme };
    });
  },

  setTheme: (theme: Theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      console.error('Erro ao salvar tema no localStorage', e);
    }
    applyThemeToDOM(theme);
    set({ theme });
  },
}));
