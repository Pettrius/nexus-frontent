import { create } from 'zustand';

export type PresetPeriodo =
  | 'todos'
  | 'hoje'
  | 'ontem'
  | 'estaSemana'
  | 'semanaPassada'
  | 'esteMes'
  | 'mesPassado'
  | 'anoAtual'
  | 'personalizado';

export type StatusVendaFilter = 'all' | 'concluida' | 'prospecto' | 'cancelada';
export type TipoTituloFilter = 'all' | 'receita' | 'despesa';
export type StatusTituloFilter = 'all' | 'pendente' | 'pago' | 'vencido' | 'cancelado';
export type DataTipoTituloFilter = 'qualquer' | 'vencimento' | 'pagamento';

export const formatYMD = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getEsteMesRange = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    dataInicio: formatYMD(start),
    dataFim: formatYMD(end),
  };
};

interface OverviewFilters {
  presetPeriodo: PresetPeriodo;
  statusVenda: StatusVendaFilter;
  dataInicio: string;
  dataFim: string;
}

interface FinanceiroFilters {
  tipoTab: TipoTituloFilter;
  statusFilter: StatusTituloFilter;
  dataTipo: DataTipoTituloFilter;
  dataInicio: string;
  dataFim: string;
  searchTerm: string;
}

interface VendasFilters {
  searchTerm: string;
  dataInicio: string;
  dataFim: string;
}

interface FilterState {
  overview: OverviewFilters;
  financeiro: FinanceiroFilters;
  vendas: VendasFilters;
  
  // Actions
  setOverviewFilters: (filters: Partial<OverviewFilters>) => void;
  resetOverviewFilters: () => void;
  
  setFinanceiroFilters: (filters: Partial<FinanceiroFilters>) => void;
  resetFinanceiroFilters: () => void;
  
  setVendasFilters: (filters: Partial<VendasFilters>) => void;
  resetVendasFilters: () => void;
}

const STORAGE_KEY = 'nexus_filters_state';

const getInitialState = (): {
  overview: OverviewFilters;
  financeiro: FinanceiroFilters;
  vendas: VendasFilters;
} => {
  const defaultMonth = getEsteMesRange();

  const defaults = {
    overview: {
      presetPeriodo: 'esteMes' as PresetPeriodo,
      statusVenda: 'all' as StatusVendaFilter,
      dataInicio: defaultMonth.dataInicio,
      dataFim: defaultMonth.dataFim,
    },
    financeiro: {
      tipoTab: 'all' as TipoTituloFilter,
      statusFilter: 'all' as StatusTituloFilter,
      dataTipo: 'qualquer' as DataTipoTituloFilter,
      dataInicio: '',
      dataFim: '',
      searchTerm: '',
    },
    vendas: {
      searchTerm: '',
      dataInicio: '',
      dataFim: '',
    },
  };

  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        overview: { ...defaults.overview, ...(parsed.overview || {}) },
        financeiro: { ...defaults.financeiro, ...(parsed.financeiro || {}) },
        vendas: { ...defaults.vendas, ...(parsed.vendas || {}) },
      };
    }
  } catch (e) {
    console.error('Erro ao ler filtros do sessionStorage', e);
  }

  return defaults;
};

const saveToSession = (state: {
  overview: OverviewFilters;
  financeiro: FinanceiroFilters;
  vendas: VendasFilters;
}) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Erro ao salvar filtros no sessionStorage', e);
  }
};

const initial = getInitialState();

export const useFilterStore = create<FilterState>((set) => ({
  overview: initial.overview,
  financeiro: initial.financeiro,
  vendas: initial.vendas,

  setOverviewFilters: (newFilters) => {
    set((state) => {
      const updated = {
        ...state,
        overview: { ...state.overview, ...newFilters },
      };
      saveToSession({
        overview: updated.overview,
        financeiro: updated.financeiro,
        vendas: updated.vendas,
      });
      return updated;
    });
  },

  resetOverviewFilters: () => {
    const defaultMonth = getEsteMesRange();
    set((state) => {
      const updated = {
        ...state,
        overview: {
          presetPeriodo: 'esteMes' as PresetPeriodo,
          statusVenda: 'all' as StatusVendaFilter,
          dataInicio: defaultMonth.dataInicio,
          dataFim: defaultMonth.dataFim,
        },
      };
      saveToSession({
        overview: updated.overview,
        financeiro: updated.financeiro,
        vendas: updated.vendas,
      });
      return updated;
    });
  },

  setFinanceiroFilters: (newFilters) => {
    set((state) => {
      const updated = {
        ...state,
        financeiro: { ...state.financeiro, ...newFilters },
      };
      saveToSession({
        overview: updated.overview,
        financeiro: updated.financeiro,
        vendas: updated.vendas,
      });
      return updated;
    });
  },

  resetFinanceiroFilters: () => {
    set((state) => {
      const updated = {
        ...state,
        financeiro: {
          tipoTab: 'all' as TipoTituloFilter,
          statusFilter: 'all' as StatusTituloFilter,
          dataTipo: 'qualquer' as DataTipoTituloFilter,
          dataInicio: '',
          dataFim: '',
          searchTerm: '',
        },
      };
      saveToSession({
        overview: updated.overview,
        financeiro: updated.financeiro,
        vendas: updated.vendas,
      });
      return updated;
    });
  },

  setVendasFilters: (newFilters) => {
    set((state) => {
      const updated = {
        ...state,
        vendas: { ...state.vendas, ...newFilters },
      };
      saveToSession({
        overview: updated.overview,
        financeiro: updated.financeiro,
        vendas: updated.vendas,
      });
      return updated;
    });
  },

  resetVendasFilters: () => {
    set((state) => {
      const updated = {
        ...state,
        vendas: {
          searchTerm: '',
          dataInicio: '',
          dataFim: '',
        },
      };
      saveToSession({
        overview: updated.overview,
        financeiro: updated.financeiro,
        vendas: updated.vendas,
      });
      return updated;
    });
  },
}));
