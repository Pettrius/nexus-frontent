import React, { useState, useRef, useEffect, useMemo } from 'react';
import { clsx } from 'clsx';
import { Search, ChevronDown, X, Check } from 'lucide-react';

export interface SearchableSelectOption {
  value: string | number;
  label: string;
  subLabel?: string;
  badge?: string;
  badgeVariant?: 'success' | 'danger' | 'warning' | 'info' | 'default';
  extra?: string;
  disabled?: boolean;
}

export interface SearchableSelectProps {
  label?: string;
  error?: string;
  placeholder?: string;
  value?: string | number | null;
  onChange: (value: any) => void;
  options: SearchableSelectOption[];
  disabled?: boolean;
  clearable?: boolean;
  className?: string;
  emptyMessage?: string;
  /**
   * Quando informado, a busca é feita no servidor: o componente para de
   * filtrar localmente e apenas avisa o termo digitado. Use quando a lista for
   * grande demais para caber numa página só.
   */
  onSearchChange?: (termo: string) => void;
  /** Mostra "Buscando..." enquanto a consulta do servidor não volta. */
  loading?: boolean;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  label,
  error,
  placeholder = 'Selecione uma opção...',
  value,
  onChange,
  options,
  disabled = false,
  clearable = true,
  className,
  emptyMessage = 'Nenhum resultado encontrado.',
  onSearchChange,
  loading = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Encontra a opção atualmente selecionada
  const selectedOption = useMemo(() => {
    return options.find((opt) => String(opt.value) === String(value));
  }, [options, value]);

  // Com busca no servidor, as opções já chegam filtradas — filtrar de novo aqui
  // esconderia resultados que o servidor encontrou por outros campos.
  const buscaNoServidor = Boolean(onSearchChange);

  useEffect(() => {
    onSearchChange?.(searchQuery);
  }, [searchQuery, onSearchChange]);

  // Filtra as opções com base no termo de busca (busca em label, subLabel, extra e value)
  const filteredOptions = useMemo(() => {
    if (buscaNoServidor || !searchQuery.trim()) return options;
    const query = searchQuery.toLowerCase().trim();
    return options.filter((opt) => {
      const matchLabel = opt.label?.toLowerCase().includes(query);
      const matchSub = opt.subLabel?.toLowerCase().includes(query);
      const matchExtra = opt.extra?.toLowerCase().includes(query);
      const matchVal = String(opt.value).toLowerCase().includes(query);
      return matchLabel || matchSub || matchExtra || matchVal;
    });
  }, [options, searchQuery, buscaNoServidor]);

  // Fechar ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
        setHighlightedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Foca no input de busca ao abrir
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Rola suavemente para o item destacado via teclado
  useEffect(() => {
    if (isOpen && highlightedIndex >= 0 && listRef.current) {
      const items = listRef.current.querySelectorAll('li');
      if (items[highlightedIndex]) {
        items[highlightedIndex].scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex, isOpen]);

  const handleSelect = (option: SearchableSelectOption) => {
    if (option.disabled) return;
    onChange(option.value);
    setIsOpen(false);
    setSearchQuery('');
    setHighlightedIndex(-1);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setSearchQuery('');
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex((prev) => (prev < filteredOptions.length - 1 ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : filteredOptions.length - 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
          handleSelect(filteredOptions[highlightedIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setSearchQuery('');
        setHighlightedIndex(-1);
        break;
      case 'Tab':
        setIsOpen(false);
        setSearchQuery('');
        setHighlightedIndex(-1);
        break;
    }
  };

  const getBadgeStyle = (variant?: string) => {
    switch (variant) {
      case 'success':
        return 'bg-[#E4F4EC] text-[#2F9E6D] border-[#2F9E6D]/20';
      case 'danger':
        return 'bg-[#FBE6E6] text-[#C63B3B] border-[#C63B3B]/20';
      case 'warning':
        return 'bg-[#FFF6E5] text-[#D97706] border-[#D97706]/20';
      case 'info':
        return 'bg-[#EDF1F6] text-[#427D9D] border-[#427D9D]/20';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div ref={containerRef} className={clsx('relative w-full flex flex-col gap-1.5', className)}>
      {label && (
        <label className="text-xs font-semibold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8]">
          {label}
        </label>
      )}

      {/* Trigger Button */}
      <div
        role="combobox"
        aria-expanded={isOpen}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={handleKeyDown}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={clsx(
          'w-full min-h-[42px] bg-white dark:bg-[#001C3E] text-sm rounded-xl border px-3.5 py-2 transition-all flex items-center justify-between gap-2',
          disabled ? 'bg-gray-100 dark:bg-white/5 cursor-not-allowed opacity-60' : 'cursor-pointer',
          error
            ? 'border-[#C63B3B] ring-1 ring-[#C63B3B]/20'
            : isOpen
            ? 'border-[#002B5B] dark:border-[#427D9D] ring-2 ring-[#002B5B]/10 dark:ring-[#427D9D]/20 shadow-sm'
            : 'border-[#002B5B]/14 dark:border-white/15 hover:border-[#002B5B]/30 dark:hover:border-white/30'
        )}
      >
        <div className="flex-1 flex items-center gap-2 overflow-hidden">
          {selectedOption ? (
            <div className="flex items-center gap-2 overflow-hidden truncate">
              <span className="font-semibold text-[#002B5B] dark:text-white truncate">{selectedOption.label}</span>
              {selectedOption.subLabel && (
                <span className="text-xs text-[#5E6878] dark:text-[#9BBEC8] mono bg-[#EDF1F6] dark:bg-white/10 px-1.5 py-0.5 rounded-lg border border-[#002B5B]/10 dark:border-white/10 shrink-0">
                  {selectedOption.subLabel}
                </span>
              )}
              {selectedOption.badge && (
                <span
                  className={clsx(
                    'text-xs px-2 py-0.5 rounded-lg font-medium border shrink-0',
                    getBadgeStyle(selectedOption.badgeVariant)
                  )}
                >
                  {selectedOption.badge}
                </span>
              )}
            </div>
          ) : (
            <span className="text-[#5E6878]/70 dark:text-[#9BBEC8]/60 text-sm select-none">{placeholder}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 text-[#5E6878] dark:text-[#9BBEC8]">
          {clearable && selectedOption && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 hover:bg-[#EDF1F6] dark:hover:bg-white/10 rounded-lg transition-colors text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#C63B3B]"
              title="Limpar seleção"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown
            className={clsx(
              'w-4 h-4 transition-transform duration-200 text-[#5E6878] dark:text-[#9BBEC8]',
              isOpen && 'rotate-180 text-[#002B5B] dark:text-white'
            )}
          />
        </div>
      </div>

      {/* Popover / Dropdown flutuante */}
      {isOpen && (
        <div className="absolute top-[calc(100%+4px)] left-0 right-0 z-50 bg-white dark:bg-[#00244D] text-[#002B5B] dark:text-white rounded-2xl shadow-xl border border-[#002B5B]/15 dark:border-white/15 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
          {/* Search Box */}
          <div className="p-2 border-b border-[#002B5B]/10 dark:border-white/10 bg-[#F8FAFC] dark:bg-[#001C3E]">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 absolute left-3 text-[#5E6878] dark:text-[#9BBEC8] pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setHighlightedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Pesquisar por nome, SKU, código..."
                className="w-full bg-white dark:bg-[#00244D] text-sm text-[#2E3644] dark:text-white pl-9 pr-3.5 py-2 rounded-xl border border-[#002B5B]/15 dark:border-white/15 outline-none focus:border-[#002B5B] dark:focus:border-[#427D9D] focus:ring-2 focus:ring-[#002B5B]/10 dark:focus:ring-[#427D9D]/20 transition-all placeholder:text-[#5E6878]/60 dark:placeholder:text-[#9BBEC8]/50"
              />
            </div>
          </div>

          {/* Options List */}
          <ul
            ref={listRef}
            tabIndex={-1}
            className="max-h-60 overflow-y-auto divide-y divide-[#002B5B]/6 dark:divide-white/5 p-1 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-white/10"
          >
            {loading && filteredOptions.length === 0 ? (
              <li className="py-6 px-4 text-center text-xs text-[#5E6878] dark:text-[#9BBEC8]">
                Buscando...
              </li>
            ) : filteredOptions.length === 0 ? (
              <li className="py-6 px-4 text-center text-xs text-[#5E6878] dark:text-[#9BBEC8] flex flex-col items-center gap-1.5">
                <Search className="w-5 h-5 text-[#5E6878]/40 dark:text-[#9BBEC8]/40" />
                <span>{emptyMessage}</span>
              </li>
            ) : (
              filteredOptions.map((option, index) => {
                const isSelected = String(option.value) === String(value);
                const isHighlighted = index === highlightedIndex;

                return (
                  <li
                    key={String(option.value)}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(option)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={clsx(
                      'p-2.5 rounded-xl text-sm cursor-pointer transition-all flex items-center justify-between gap-3',
                      option.disabled && 'opacity-40 cursor-not-allowed',
                      isSelected
                        ? 'bg-[#EDF1F6] dark:bg-white/15 text-[#002B5B] dark:text-white font-semibold'
                        : isHighlighted
                        ? 'bg-[#F4F7FA] dark:bg-white/10 text-[#002B5B] dark:text-white'
                        : 'text-[#2E3644] dark:text-slate-200 hover:bg-[#F4F7FA] dark:hover:bg-white/10'
                    )}
                  >
                    {/* Informações Principais */}
                    <div className="flex flex-col gap-0.5 overflow-hidden">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-[#002B5B] dark:text-white">{option.label}</span>
                        {option.subLabel && (
                          <span className="text-[11px] font-mono text-[#5E6878] dark:text-[#9BBEC8] bg-[#EDF1F6] dark:bg-white/10 px-1.5 py-0.5 rounded-lg border border-[#002B5B]/10 dark:border-white/10">
                            {option.subLabel}
                          </span>
                        )}
                        {option.badge && (
                          <span
                            className={clsx(
                              'text-[11px] px-2 py-0.5 rounded-lg font-medium border',
                              getBadgeStyle(option.badgeVariant)
                            )}
                          >
                            {option.badge}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Preço / Extra & Checkmark */}
                    <div className="flex items-center gap-2 shrink-0">
                      {option.extra && (
                        <span className="font-bold text-xs num-tabular text-[#002B5B] dark:text-white bg-[#EDF1F6]/70 dark:bg-white/10 px-2 py-1 rounded-lg border border-[#002B5B]/10 dark:border-white/10">
                          {option.extra}
                        </span>
                      )}
                      {isSelected && <Check className="w-4 h-4 text-[#002B5B] dark:text-white stroke-[2.5]" />}
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}

      {error && <span className="text-xs text-[#C63B3B] font-medium">{error}</span>}
    </div>
  );
};
