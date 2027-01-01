import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PaneProps {
  title: string;
  className?: string;
  children: ReactNode;
}

/** 見出し付きの区画。画面を構成する3つの領域で使う */
export function Pane({ title, className, children }: PaneProps) {
  return (
    <section aria-label={title} className={cn('flex flex-col', className)}>
      <h2 className="shrink-0 border-b bg-primary/15 px-4 py-1.5 text-sm font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}
