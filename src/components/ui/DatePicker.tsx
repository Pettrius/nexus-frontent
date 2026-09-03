import React, { useState, useRef, useEffect, useMemo } from 'react';
import { clsx } from 'clsx';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  RotateCcw,
} from 'lucide-react';

export interface DatePickerProps {
  label?: string;
  value?: string; // Formato ISO 'YYYY-MM-DD' ou 'DD/MM/YYYY' ou vazio ''
  onChange: (value: string) => void; // Emite no formato ISO 'YYYY-MM-DD' ou ''
  placeholder?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  clearable?: boolean;
  minDate?: string; // 'YYYY-MM-DD'
  maxDate?: string; // 'YYYY-MM-DD'
  className?: string;
}

/** Formata data ISO (YYYY-MM-DD) ou DD/MM/YYYY para exibição DD/MM/YYYY */
function formatToDisplay(val?: string): string {
  if (!val) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    const [y, m, d] = val.split('-');
    return `${d}/${m}/${y}`;
  }
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(val)) {
    return val;
  }
  return val;
}

/** Converte texto DD/MM/YYYY para ISO YYYY-MM-DD se for data válida */
function parseToISO(displayVal: string): string | null {
  if (!displayVal) return '';
  const match = displayVal.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const [, d, m, y] = match;
  const day = parseInt(d, 10);
  const month = parseInt(m, 10);
  const year = parseInt(y, 10);

  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 31) return null;
  if (year < 1900 || year > 2100) return null;

  const daysInMonth = new Date(year, month, 0).getDate();
  if (day > daysInMonth) return null;

  return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Aplica máscara estrita de DD/MM/YYYY */
function applyMask(rawVal: string): string {
  const digits = rawVal.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
}

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const MONTH_SHORT_NAMES = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

const WEEKDAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

type CalendarViewMode = 'days' | 'months' | 'years';

export const DatePicker: React.FC<DatePickerProps> = ({
  label,
  value = '',
  onChange,
  placeholder = 'DD/MM/AAAA',
  error,
  helperText,
  disabled = false,
  clearable = true,
  minDate,
  maxDate,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [calendarView, setCalendarView] = useState<CalendarViewMode>('days');
  const [displayValue, setDisplayValue] = useState(() => formatToDisplay(value));
  const [internalError, setInternalError] = useState<string | null>(null);

  // Data atual da visualização do calendário (mês/ano)
  const [viewDate, setViewDate] = useState<Date>(() => {
    if (value) {
      const iso = parseToISO(formatToDisplay(value));
      if (iso) {
        const [y, m, d] = iso.split('-').map(Number);
        return new Date(y, m - 1, d);
      }
    }
    return new Date();
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sincroniza estado de exibição quando a prop `value` externa mudar
  useEffect(() => {
    const formatted = formatToDisplay(value);
    setDisplayValue(formatted);
    if (formatted.length === 10) {
      const iso = parseToISO(formatted);
      if (iso) {
        const [y, m, d] = iso.split('-').map(Number);
        setViewDate(new Date(y, m - 1, d));
        setInternalError(null);
      }
    } else if (!formatted) {
      setInternalError(null);
    }
  }, [value]);

  // Fechar ao clicar fora e resetar visualização para 'days'
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setCalendarView('days');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Manipulação da digitação com máscara
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = applyMask(e.target.value);
    setDisplayValue(masked);

    if (!masked) {
      onChange('');
      setInternalError(null);
      return;
    }

    if (masked.length === 10) {
      const iso = parseToISO(masked);
      if (iso) {
        if (minDate && iso < minDate) {
          setInternalError(`Data mínima: ${formatToDisplay(minDate)}`);
          return;
        }
        if (maxDate && iso > maxDate) {
          setInternalError(`Data máxima: ${formatToDisplay(maxDate)}`);
          return;
        }

        setInternalError(null);
        onChange(iso);
        const [y, m, d] = iso.split('-').map(Number);
        setViewDate(new Date(y, m - 1, d));
      } else {
        setInternalError('Data inválida (DD/MM/AAAA)');
      }
    } else {
      setInternalError(null);
    }
  };

  const handleBlur = () => {
    if (displayValue && displayValue.length < 10) {
      setInternalError('Digite a data completa (DD/MM/AAAA)');
    }
  };

  // Navegação do cabeçalho
  const handlePrev = () => {
    if (calendarView === 'days') {
      setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
    } else if (calendarView === 'months') {
      setViewDate(new Date(viewDate.getFullYear() - 1, viewDate.getMonth(), 1));
    } else if (calendarView === 'years') {
      setViewDate(new Date(viewDate.getFullYear() - 12, viewDate.getMonth(), 1));
    }
  };

  const handleNext = () => {
    if (calendarView === 'days') {
      setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
    } else if (calendarView === 'months') {
      setViewDate(new Date(viewDate.getFullYear() + 1, viewDate.getMonth(), 1));
    } else if (calendarView === 'years') {
      setViewDate(new Date(viewDate.getFullYear() + 12, viewDate.getMonth(), 1));
    }
  };

  // Seleção de um mês na grade
  const handleSelectMonth = (monthIndex: number) => {
    setViewDate(new Date(viewDate.getFullYear(), monthIndex, 1));
    setCalendarView('days');
  };

  // Seleção de um ano na grade
  const handleSelectYear = (year: number) => {
    setViewDate(new Date(year, viewDate.getMonth(), 1));
    setCalendarView('months');
  };

  // Seleção de um dia pelo calendário
  const handleSelectDay = (dayDate: Date) => {
    const year = dayDate.getFullYear();
    const month = String(dayDate.getMonth() + 1).padStart(2, '0');
    const day = String(dayDate.getDate()).padStart(2, '0');
    const iso = `${year}-${month}-${day}`;

    if (minDate && iso < minDate) return;
    if (maxDate && iso > maxDate) return;

    onChange(iso);
    setDisplayValue(`${day}/${month}/${year}`);
    setInternalError(null);
    setIsOpen(false);
    setCalendarView('days');
  };

  // Botão Hoje
  const handleSelectToday = () => {
    const today = new Date();
    handleSelectDay(today);
  };

  // Botão Limpar
  const handleClear = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    onChange('');
    setDisplayValue('');
    setInternalError(null);
  };

  // Grade de dias do mês
  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Domingo
    const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const days: {
      date: Date;
      isCurrentMonth: boolean;
      isoString: string;
      disabled: boolean;
    }[] = [];

    // Dias do mês anterior para preenchimento inicial
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const date = new Date(year, month - 1, d);
      const isoString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isDisabled = Boolean(
        (minDate && isoString < minDate) || (maxDate && isoString > maxDate)
      );
      days.push({ date, isCurrentMonth: false, isoString, disabled: isDisabled });
    }

    // Dias do mês atual
    for (let d = 1; d <= daysInCurrentMonth; d++) {
      const date = new Date(year, month, d);
      const isoString = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isDisabled = Boolean(
        (minDate && isoString < minDate) || (maxDate && isoString > maxDate)
      );
      days.push({ date, isCurrentMonth: true, isoString, disabled: isDisabled });
    }

    // Dias do próximo mês para completar grade
    const totalCells = days.length > 35 ? 42 : 35;
    const remaining = totalCells - days.length;
    for (let d = 1; d <= remaining; d++) {
      const date = new Date(year, month + 1, d);
      const isoString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isDisabled = Boolean(
        (minDate && isoString < minDate) || (maxDate && isoString > maxDate)
      );
      days.push({ date, isCurrentMonth: false, isoString, disabled: isDisabled });
    }

    return days;
  }, [viewDate, minDate, maxDate]);

  // Grade de 12 anos para a visualização de anos
  const yearRange = useMemo(() => {
    const currentYear = viewDate.getFullYear();
    const startYear = Math.floor(currentYear / 12) * 12;
    const years: number[] = [];
    for (let i = 0; i < 12; i++) {
      years.push(startYear + i);
    }
    return { startYear, endYear: startYear + 11, years };
  }, [viewDate]);

  // Data atual de hoje formatada em ISO
  const todayISO = useMemo(() => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  }, []);

  // Data selecionada em ISO
  const selectedISO = useMemo(() => {
    return parseToISO(displayValue);
  }, [displayValue]);

  const hasError = Boolean(error || internalError);
  const errorMessage = error || internalError;

  return (
    <div ref={containerRef} className={clsx('w-full flex flex-col gap-1.5 relative', className)}>
      {label && (
        <label className="text-xs font-semibold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8]">
          {label}
        </label>
      )}

      {/* Input de Data */}
      <div className="relative flex items-center">
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          disabled={disabled}
          placeholder={placeholder}
          value={displayValue}
          onChange={handleInputChange}
          onBlur={handleBlur}
          className={clsx(
            'w-full bg-white dark:bg-[#001C3E] text-[#2E3644] dark:text-white placeholder:text-[#8B95A3] dark:placeholder:text-[#9BBEC8]/50 text-sm rounded-xl border border-[#002B5B]/14 dark:border-white/15 px-3.5 py-2.5 transition-all outline-none pr-16 mono font-medium',
            'focus:border-[#002B5B] dark:focus:border-[#427D9D] focus:ring-2 focus:ring-[#002B5B]/10 dark:focus:ring-[#427D9D]/20',
            hasError && 'border-[#C63B3B] focus:border-[#C63B3B] focus:ring-[#C63B3B]/10',
            disabled && 'bg-[#EDF1F6]/60 dark:bg-white/5 cursor-not-allowed text-[#8B95A3]'
          )}
        />

        {/* Ações da direita (Limpar + Abrir Calendário) */}
        <div className="absolute right-2 flex items-center gap-1">
          {clearable && displayValue && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              title="Limpar data"
              className="p-1 text-[#8B95A3] hover:text-[#C63B3B] hover:bg-[#FBE6E6] dark:hover:bg-[#C63B3B]/20 rounded-md transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              setIsOpen((prev) => !prev);
              setCalendarView('days');
            }}
            title="Abrir calendário"
            className={clsx(
              'p-1.5 rounded-md transition-all text-[#427D9D] hover:text-[#002B5B] dark:hover:text-white hover:bg-[#EDF1F6] dark:hover:bg-white/10',
              isOpen && 'bg-[#EDF1F6] dark:bg-white/10 text-[#002B5B] dark:text-white'
            )}
          >
            <CalendarIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mensagem de Erro / Helper */}
      {hasError ? (
        <span className="text-xs text-[#C63B3B] font-medium">{errorMessage}</span>
      ) : helperText ? (
        <span className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">{helperText}</span>
      ) : null}

      {/* Popover do Calendário Customizado */}
      {isOpen && (
        <div className="absolute top-full mt-2 right-0 sm:left-0 z-50 bg-white dark:bg-[#00244D] text-[#002B5B] dark:text-white rounded-2xl border border-[#002B5B]/12 dark:border-white/15 shadow-2xl p-4 w-72 sm:w-80 animate-in fade-in zoom-in-95 duration-150">
          {/* Cabeçalho de Navegação de Mês/Ano */}
          <div className="flex items-center justify-between gap-1 pb-3 border-b border-[#002B5B]/8 dark:border-white/10">
            <button
              type="button"
              onClick={handlePrev}
              className="p-1.5 rounded-lg text-[#002B5B] dark:text-white hover:bg-[#EDF1F6] dark:hover:bg-white/10 transition-colors"
              title="Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Botões Estilizados de Mês e Ano (substitui selects nativos) */}
            <div className="flex items-center gap-1.5">
              {/* Botão Seleção de Mês */}
              <button
                type="button"
                onClick={() => setCalendarView((curr) => (curr === 'months' ? 'days' : 'months'))}
                className={clsx(
                  'flex items-center gap-1 font-bold text-xs px-2.5 py-1.5 rounded-lg transition-all',
                  calendarView === 'months'
                    ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-sm'
                    : 'bg-[#EDF1F6] dark:bg-white/10 text-[#002B5B] dark:text-white hover:bg-[#002B5B]/10 dark:hover:bg-white/20'
                )}
                title="Alterar mês"
              >
                <span>{MONTH_NAMES[viewDate.getMonth()]}</span>
                <ChevronDown
                  className={clsx(
                    'w-3 h-3 transition-transform duration-150',
                    calendarView === 'months' && 'rotate-180'
                  )}
                />
              </button>

              {/* Botão Seleção de Ano */}
              <button
                type="button"
                onClick={() => setCalendarView((curr) => (curr === 'years' ? 'days' : 'years'))}
                className={clsx(
                  'flex items-center gap-1 font-bold text-xs px-2.5 py-1.5 rounded-lg transition-all mono',
                  calendarView === 'years'
                    ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-sm'
                    : 'bg-[#EDF1F6] dark:bg-white/10 text-[#002B5B] dark:text-white hover:bg-[#002B5B]/10 dark:hover:bg-white/20'
                )}
                title="Alterar ano"
              >
                <span>
                  {calendarView === 'years'
                    ? `${yearRange.startYear} - ${yearRange.endYear}`
                    : viewDate.getFullYear()}
                </span>
                <ChevronDown
                  className={clsx(
                    'w-3 h-3 transition-transform duration-150',
                    calendarView === 'years' && 'rotate-180'
                  )}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="p-1.5 rounded-lg text-[#002B5B] dark:text-white hover:bg-[#EDF1F6] dark:hover:bg-white/10 transition-colors"
              title="Próximo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* 1. VISUALIZAÇÃO: GRADE DE MESES */}
          {calendarView === 'months' && (
            <div className="py-3">
              <span className="text-[11px] font-bold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider block mb-2 text-center">
                Selecione o Mês ({viewDate.getFullYear()})
              </span>
              <div className="grid grid-cols-3 gap-2">
                {MONTH_NAMES.map((name, idx) => {
                  const isCurrent = viewDate.getMonth() === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectMonth(idx)}
                      className={clsx(
                        'py-2 px-1 rounded-xl text-xs font-bold transition-all text-center',
                        isCurrent
                          ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-sm'
                          : 'bg-[#EDF1F6]/60 dark:bg-white/5 text-[#002B5B] dark:text-white hover:bg-[#EDF1F6] dark:hover:bg-white/10'
                      )}
                    >
                      {MONTH_SHORT_NAMES[idx]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. VISUALIZAÇÃO: GRADE DE ANOS */}
          {calendarView === 'years' && (
            <div className="py-3">
              <span className="text-[11px] font-bold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider block mb-2 text-center">
                Selecione o Ano
              </span>
              <div className="grid grid-cols-3 gap-2">
                {yearRange.years.map((year) => {
                  const isCurrent = viewDate.getFullYear() === year;
                  return (
                    <button
                      key={year}
                      type="button"
                      onClick={() => handleSelectYear(year)}
                      className={clsx(
                        'py-2 px-1 rounded-xl text-xs font-bold mono transition-all text-center',
                        isCurrent
                          ? 'bg-[#002B5B] dark:bg-[#427D9D] text-white shadow-sm'
                          : 'bg-[#EDF1F6]/60 dark:bg-white/5 text-[#002B5B] dark:text-white hover:bg-[#EDF1F6] dark:hover:bg-white/10'
                      )}
                    >
                      {year}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. VISUALIZAÇÃO: GRADE DE DIAS DO MÊS */}
          {calendarView === 'days' && (
            <>
              {/* Cabeçalho dos Dias da Semana */}
              <div className="grid grid-cols-7 gap-1 pt-3 pb-1 text-center">
                {WEEKDAY_NAMES.map((w, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] font-bold text-[#5E6878] dark:text-[#9BBEC8] uppercase tracking-wider"
                  >
                    {w}
                  </span>
                ))}
              </div>

              {/* Grade de Dias */}
              <div className="grid grid-cols-7 gap-1 py-1">
                {calendarDays.map((item, idx) => {
                  const isSelected = selectedISO === item.isoString;
                  const isToday = todayISO === item.isoString;

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={item.disabled}
                      onClick={() => handleSelectDay(item.date)}
                      className={clsx(
                        'h-8 w-full rounded-lg text-xs font-semibold flex items-center justify-center transition-all mono relative',
                        item.disabled && 'opacity-30 cursor-not-allowed',
                        !item.isCurrentMonth && !isSelected && 'text-[#8B95A3]/50 dark:text-white/30 hover:bg-[#EDF1F6]/50 dark:hover:bg-white/5',
                        item.isCurrentMonth && !isSelected && 'text-[#002B5B] dark:text-white hover:bg-[#EDF1F6] dark:hover:bg-white/10',
                        isToday && !isSelected && 'border border-[#427D9D] text-[#427D9D] dark:text-sky-300 font-bold bg-[#ECF3F6]/50 dark:bg-sky-500/10',
                        isSelected && 'bg-[#002B5B] dark:bg-[#427D9D] text-white font-extrabold shadow-sm hover:bg-[#002B5B]/90'
                      )}
                    >
                      {item.date.getDate()}
                      {isToday && !isSelected && (
                        <span className="w-1 h-1 bg-[#427D9D] dark:bg-sky-400 rounded-full absolute bottom-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Rodapé de Ações Rápidas */}
          <div className="flex items-center justify-between pt-3 mt-2 border-t border-[#002B5B]/8 dark:border-white/10 text-xs">
            <button
              type="button"
              onClick={handleSelectToday}
              className="font-bold text-[#427D9D] dark:text-sky-300 hover:text-[#002B5B] dark:hover:text-white hover:bg-[#EDF1F6] dark:hover:bg-white/10 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Hoje
            </button>

            <div className="flex items-center gap-1.5">
              {displayValue && (
                <button
                  type="button"
                  onClick={() => handleClear()}
                  className="font-semibold text-[#C63B3B] dark:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20 px-2.5 py-1 rounded-lg transition-colors"
                >
                  Limpar
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setCalendarView('days');
                }}
                className="font-medium text-[#5E6878] dark:text-[#9BBEC8] hover:bg-[#EDF1F6] dark:hover:bg-white/10 px-2.5 py-1 rounded-lg transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
