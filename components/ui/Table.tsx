import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Align = 'left' | 'right' | 'center';
/** Hide the column below this breakpoint. */
type HideBelow = 'sm' | 'md';

const alignClass: Record<Align, string> = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center',
};

const hideClass: Record<HideBelow, string> = {
  sm: 'hidden sm:table-cell',
  md: 'hidden md:table-cell',
};

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  /** Extra classes for the scroll container, e.g. a max height. */
  containerClassName?: string;
}

export function Table({ className, containerClassName, children, ...props }: TableProps) {
  return (
    <div
      className={cn(
        'overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800',
        containerClassName
      )}
    >
      <table className={cn('w-full text-sm', className)} {...props}>
        {children}
      </table>
    </div>
  );
}

export function TableHead({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead {...props}>
      <tr
        className={cn(
          'border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50',
          className
        )}
      >
        {children}
      </tr>
    </thead>
  );
}

export function TableBody({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody
      className={cn(
        '[&>tr:not(:last-child)]:border-b [&>tr:not(:last-child)]:border-zinc-100 dark:[&>tr:not(:last-child)]:border-zinc-800/50',
        className
      )}
      {...props}
    />
  );
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  muted?: boolean;
}

export function TableRow({ className, muted, ...props }: TableRowProps) {
  return <tr className={cn(muted && 'opacity-50', className)} {...props} />;
}

export interface TableHeaderCellProps extends ThHTMLAttributes<HTMLTableCellElement> {
  align?: Align;
  hideBelow?: HideBelow;
}

export function TableHeaderCell({
  className,
  align = 'left',
  hideBelow,
  ...props
}: TableHeaderCellProps) {
  return (
    <th
      className={cn(
        'px-3 py-2 font-medium text-zinc-600 dark:text-zinc-400',
        alignClass[align],
        hideBelow && hideClass[hideBelow],
        className
      )}
      {...props}
    />
  );
}

export type TableCellTone = 'strong' | 'default' | 'muted';

const toneClass: Record<TableCellTone, string> = {
  strong: 'text-zinc-900 dark:text-zinc-100',
  default: 'text-zinc-700 dark:text-zinc-300',
  muted: 'text-zinc-500 dark:text-zinc-400',
};

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  align?: Align;
  hideBelow?: HideBelow;
  /** Monospace font, for numbers and code. */
  mono?: boolean;
  tone?: TableCellTone;
}

export function TableCell({
  className,
  align = 'left',
  hideBelow,
  mono,
  tone = 'default',
  ...props
}: TableCellProps) {
  return (
    <td
      className={cn(
        'px-3 py-2',
        alignClass[align],
        hideBelow && hideClass[hideBelow],
        mono && 'font-mono',
        toneClass[tone],
        className
      )}
      {...props}
    />
  );
}
