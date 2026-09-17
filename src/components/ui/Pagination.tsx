import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
  itemsPerPageOptions?: number[];
  itemName?: string;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  itemsPerPageOptions = [10, 25, 50, 100],
  itemName = 'registros',
  className = '',
}) => {
  const safeTotalPages = Math.max(1, totalPages);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages);

  const startItem = totalItems === 0 ? 0 : (safeCurrentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(safeCurrentPage * itemsPerPage, totalItems);

  // Calcula lista de números de páginas visíveis com reticências
  const getPageNumbers = (): (number | string)[] => {
    if (safeTotalPages <= 7) {
      return Array.from({ length: safeTotalPages }, (_, i) => i + 1);
    }

    const pages: (number | string)[] = [];
    pages.push(1);

    if (safeCurrentPage > 3) {
      pages.push('...');
    }

    const start = Math.max(2, safeCurrentPage - 1);
    const end = Math.min(safeTotalPages - 1, safeCurrentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (safeCurrentPage < safeTotalPages - 2) {
      pages.push('...');
    }

    pages.push(safeTotalPages);
    return pages;
  };

  const pages = getPageNumbers();

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-[#002B5B]/8 dark:border-white/10 text-xs text-[#5E6878] dark:text-[#9BBEC8] transition-colors ${className}`}
    >
      {/* Resumo e Seletor de Itens por Página */}
      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
        <span>
          Mostrando <strong className="text-[#002B5B] dark:text-white">{startItem}</strong> a{' '}
          <strong className="text-[#002B5B] dark:text-white">{endItem}</strong> de{' '}
          <strong className="text-[#002B5B] dark:text-white">{totalItems}</strong> {itemName}
        </span>

        {onItemsPerPageChange && (
          <div className="flex items-center gap-1.5 pl-2 border-l border-[#002B5B]/10 dark:border-white/10">
            <span className="hidden md:inline text-[11px]">Exibir:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
              className="px-2 py-1 bg-white dark:bg-[#001C3E] border border-[#002B5B]/15 dark:border-white/15 rounded-lg text-xs font-semibold text-[#002B5B] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#427D9D] transition-colors cursor-pointer"
            >
              {itemsPerPageOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} / pág
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Controles de Navegação */}
      <div className="flex items-center gap-1">
        {/* Primeira Página */}
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={safeCurrentPage <= 1}
          className="p-1.5 rounded-lg text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white hover:bg-[#EDF1F6] dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          title="Primeira Página"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>

        {/* Página Anterior */}
        <button
          type="button"
          onClick={() => onPageChange(safeCurrentPage - 1)}
          disabled={safeCurrentPage <= 1}
          className="p-1.5 rounded-lg text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white hover:bg-[#EDF1F6] dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          title="Página Anterior"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Números das Páginas */}
        <div className="flex items-center gap-1 mx-1">
          {pages.map((p, idx) => {
            if (p === '...') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1.5 text-slate-400 dark:text-slate-500 select-none text-[11px]"
                >
                  ...
                </span>
              );
            }

            const pageNum = Number(p);
            const isActive = pageNum === safeCurrentPage;

            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                className={`min-w-7 h-7 px-1.5 rounded-lg font-bold text-xs transition-colors ${
                  isActive
                    ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-xs'
                    : 'text-[#2E3644] dark:text-slate-200 hover:bg-[#EDF1F6] dark:hover:bg-white/10'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        {/* Próxima Página */}
        <button
          type="button"
          onClick={() => onPageChange(safeCurrentPage + 1)}
          disabled={safeCurrentPage >= safeTotalPages}
          className="p-1.5 rounded-lg text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white hover:bg-[#EDF1F6] dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          title="Próxima Página"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Última Página */}
        <button
          type="button"
          onClick={() => onPageChange(safeTotalPages)}
          disabled={safeCurrentPage >= safeTotalPages}
          className="p-1.5 rounded-lg text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white hover:bg-[#EDF1F6] dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          title="Última Página"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
