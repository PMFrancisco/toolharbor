import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface FieldProps {
  /** Id of the control the label points to. */
  htmlFor: string;
  label: ReactNode;
  /** Optional help text shown under the control. */
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Label + control + optional hint, for controls without a built-in label. */
export function Field({ htmlFor, label, hint, className, children }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>}
    </div>
  );
}
