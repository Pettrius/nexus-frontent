import React from 'react';

/* ==========================================================================
   TableContainer
   ========================================================================== */
export interface TableContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const TableContainer: React.FC<TableContainerProps> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`bg-white dark:bg-[#00244D] rounded-xl border border-[#002B5B]/10 dark:border-white/15 overflow-hidden shadow-xs transition-colors ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

/* ==========================================================================
   Table
   ========================================================================== */
export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  children: React.ReactNode;
  className?: string;
}

export const Table: React.FC<TableProps> = ({ children, className = '', ...props }) => {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full text-left border-collapse text-sm ${className}`} {...props}>
        {children}
      </table>
    </div>
  );
};

/* ==========================================================================
   TableHeader & TableHead
   ========================================================================== */
export interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children: React.ReactNode;
  className?: string;
}

export const TableHeader: React.FC<TableHeaderProps> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <thead {...props}>
      <tr
        className={`bg-[#F8FAFC] dark:bg-white/5 text-[#002B5B] dark:text-white border-b border-[#002B5B]/10 dark:border-white/10 text-xs font-bold uppercase tracking-wider ${className}`}
      >
        {children}
      </tr>
    </thead>
  );
};

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  children?: React.ReactNode;
  className?: string;
  align?: 'left' | 'center' | 'right';
}

export const TableHead: React.FC<TableHeadProps> = ({
  children,
  className = '',
  align = 'left',
  ...props
}) => {
  const alignClass =
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';

  return (
    <th className={`py-3.5 px-4 ${alignClass} ${className}`} {...props}>
      {children}
    </th>
  );
};

/* ==========================================================================
   TableBody
   ========================================================================== */
export interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children: React.ReactNode;
  className?: string;
}

export const TableBody: React.FC<TableBodyProps> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <tbody
      className={`divide-y divide-[#002B5B]/6 dark:divide-white/5 bg-white dark:bg-[#00244D] ${className}`}
      {...props}
    >
      {children}
    </tbody>
  );
};

/* ==========================================================================
   TableRow & TableCell
   ========================================================================== */
export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children: React.ReactNode;
  className?: string;
}

export const TableRow: React.FC<TableRowProps> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <tr
      className={`hover:bg-[#F8FAFC] dark:hover:bg-white/5 transition-colors group ${className}`}
      {...props}
    >
      {children}
    </tr>
  );
};

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  children?: React.ReactNode;
  className?: string;
  align?: 'left' | 'center' | 'right';
}

export const TableCell: React.FC<TableCellProps> = ({
  children,
  className = '',
  align = 'left',
  ...props
}) => {
  const alignClass =
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';

  return (
    <td className={`py-3.5 px-4 ${alignClass} ${className}`} {...props}>
      {children}
    </td>
  );
};

/* ==========================================================================
   TableLoading & TableEmpty
   ========================================================================== */
export interface TableLoadingProps {
  colSpan: number;
  message?: string;
}

export const TableLoading: React.FC<TableLoadingProps> = ({
  colSpan,
  message = 'Carregando registros...',
}) => {
  return (
    <tr>
      <td colSpan={colSpan} className="py-12 text-center text-[#5E6878] dark:text-slate-400">
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="w-6 h-6 border-2 border-[#427D9D] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium">{message}</span>
        </div>
      </td>
    </tr>
  );
};

export interface TableEmptyProps {
  colSpan: number;
  message?: string;
  action?: React.ReactNode;
}

export const TableEmpty: React.FC<TableEmptyProps> = ({
  colSpan,
  message = 'Nenhum registro encontrado.',
  action,
}) => {
  return (
    <tr>
      <td colSpan={colSpan} className="py-12 text-center text-[#5E6878] dark:text-slate-400">
        <div className="flex flex-col items-center justify-center gap-3 max-w-sm mx-auto">
          <p className="text-sm font-medium">{message}</p>
          {action}
        </div>
      </td>
    </tr>
  );
};

/* ==========================================================================
   TableActions & TableActionButton
   ========================================================================== */
export interface TableActionsProps {
  children: React.ReactNode;
  className?: string;
}

export const TableActions: React.FC<TableActionsProps> = ({ children, className = '' }) => {
  return <div className={`flex items-center justify-end gap-1 ${className}`}>{children}</div>;
};

export type TableActionVariant =
  | 'edit'
  | 'delete'
  | 'success'
  | 'warning'
  | 'info'
  | 'custom';

export interface TableActionButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  title: string;
  variant?: TableActionVariant;
  isLoading?: boolean;
}

export const TableActionButton: React.FC<TableActionButtonProps> = ({
  icon,
  title,
  variant = 'custom',
  isLoading = false,
  className = '',
  disabled,
  ...props
}) => {
  const variantStyles: Record<TableActionVariant, string> = {
    // Editar: Marinho no modo claro, branco no escuro
    edit: 'text-[#002B5B] dark:text-white hover:bg-[#002B5B]/5 dark:hover:bg-white/10 hover:text-[#002B5B] dark:hover:text-white',
    // Excluir: Vermelho suave
    delete: 'text-[#C63B3B] dark:text-rose-400 hover:bg-[#FBE6E6] dark:hover:bg-rose-500/20 hover:text-[#A72B2B]',
    // Sucesso / Quitar: Verde esmeralda
    success: 'text-[#2F9E6D] dark:text-emerald-400 hover:bg-[#E4F4EC] dark:hover:bg-emerald-500/20 hover:text-[#237852]',
    // Alerta / Cancelar: Cinza neutro / Laranja sutil
    warning: 'text-[#5E6878] dark:text-[#9BBEC8] hover:bg-[#EDF1F6] dark:hover:bg-white/10 hover:text-[#002B5B]',
    // Info / Detalhes: Ciano / Azul médio
    info: 'text-[#427D9D] dark:text-sky-300 hover:bg-[#ECF3F6] dark:hover:bg-sky-500/10 hover:text-[#1F5472]',
    // Custom: Neutro com boa transição
    custom: 'text-[#427D9D] dark:text-sky-300 hover:bg-[#ECF3F6] dark:hover:bg-white/10',
  };

  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled || isLoading}
      className={`p-1.5 rounded-lg transition-colors flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        icon
      )}
    </button>
  );
};
