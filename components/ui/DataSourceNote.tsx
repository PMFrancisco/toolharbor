import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface DataSource {
  label: string;
  href: string;
}

export interface DataSourceNoteProps {
  /** Caveat shown before the date, e.g. "Estimates based on…". */
  children?: ReactNode;
  /** Human-readable date the data was last checked. */
  verifiedAt: string;
  sources?: DataSource[];
  className?: string;
}

/** Small print that states when third-party data was verified and where it came from. */
export function DataSourceNote({ children, verifiedAt, sources, className }: DataSourceNoteProps) {
  return (
    <p className={cn('text-xs text-zinc-500 dark:text-zinc-400', className)}>
      {children && <>{children} </>}
      Data verified {verifiedAt}.
      {sources && sources.length > 0 && (
        <>
          {' '}
          Sources:{' '}
          {sources.map((source, i) => (
            <span key={source.href}>
              <a
                href={source.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                {source.label}
              </a>
              {i < sources.length - 1 ? ', ' : '.'}
            </span>
          ))}
        </>
      )}
    </p>
  );
}
