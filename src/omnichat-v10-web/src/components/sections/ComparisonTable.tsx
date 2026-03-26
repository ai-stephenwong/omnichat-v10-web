'use client';

import { useTranslations } from 'next-intl';
import { Check, X as XIcon, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ComparisonTableProps {
  data: Record<string, unknown>;
}

type CellValue = boolean | string;

export function ComparisonTable({ data }: ComparisonTableProps) {
  const t = useTranslations('common');
  const title = data.title as string | undefined;
  const columns = (data.columns as string[]) || [];
  const rows = (data.rows as Array<{ feature: string; values: CellValue[] }>) || [];

  if (rows.length === 0 || columns.length === 0) return null;

  function renderCell(value: CellValue) {
    if (value === true) return <Check className="mx-auto h-5 w-5 text-success" aria-label="Included" />;
    if (value === false) return <XIcon className="mx-auto h-5 w-5 text-foreground-muted/40" aria-label="Not included" />;
    if (value === '-') return <Minus className="mx-auto h-5 w-5 text-foreground-muted/40" aria-label="Not applicable" />;
    return <span>{value}</span>;
  }

  return (
    <section className="section-padding bg-surface" aria-labelledby={title ? 'comparison-title' : undefined}>
      <div className="container-page">
        {title && (
          <h2 id="comparison-title" className="mb-12 text-center text-3xl font-bold text-foreground sm:text-4xl">
            {title}
          </h2>
        )}

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="sticky left-0 bg-surface px-4 py-3 text-left font-semibold text-foreground">
                  {t('comparison.feature')}
                </th>
                {columns.map((col, i) => (
                  <th key={i} className={cn(
                    'px-4 py-3 text-center font-semibold',
                    i === 0 ? 'text-brand-primary' : 'text-foreground'
                  )}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className="border-t border-border">
                  <td className="sticky left-0 bg-surface px-4 py-3 font-medium text-foreground">
                    {row.feature}
                  </td>
                  {row.values.map((val, vi) => (
                    <td key={vi} className="px-4 py-3 text-center">
                      {renderCell(val)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
