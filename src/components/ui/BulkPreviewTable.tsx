import { CheckCircle2, XCircle } from 'lucide-react';
import React from 'react';

export interface BulkRowBase {
  rowNumber: number;
  valido: boolean;
  error?: string;
}

export interface BulkPreviewColumn<T extends BulkRowBase> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
}

export function BulkPreviewTable<T extends BulkRowBase>({
  rows,
  columns,
}: {
  rows: T[];
  columns: BulkPreviewColumn<T>[];
}) {
  if (rows.length === 0) return null;
  const validCount = rows.filter((r) => r.valido).length;
  const invalidCount = rows.length - validCount;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-3 text-[13px] font-semibold">
        <span className="text-[#15803D] inline-flex items-center gap-1">
          <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
          Válidas: {validCount}
        </span>
        <span className="text-[#B91C1C] inline-flex items-center gap-1">
          <XCircle className="w-4 h-4" strokeWidth={1.75} />
          Con error: {invalidCount}
        </span>
      </div>
      <div className="border border-[#C7C9C8]/70 rounded-[10px] overflow-x-auto max-h-[240px] overflow-y-auto">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead className="bg-[#F4F5F7] text-[12px] text-[#55585E]">
            <tr>
              <th className="px-3 py-2">#</th>
              {columns.map((c) => (
                <th key={c.key} className="px-3 py-2">
                  {c.header}
                </th>
              ))}
              <th className="px-3 py-2">Validación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#C7C9C8]/50">
            {rows.map((row) => (
              <tr key={row.rowNumber} className={row.valido ? 'bg-white' : 'bg-[#B91C1C]/5'}>
                <td className="px-3 py-2 tabular-nums text-[#55585E]">{row.rowNumber}</td>
                {columns.map((c) => (
                  <td key={c.key} className="px-3 py-2">
                    {c.render(row)}
                  </td>
                ))}
                <td className="px-3 py-2 font-semibold">
                  {row.valido ? (
                    <span className="text-[#15803D]">Lista para importar</span>
                  ) : (
                    <span className="text-[#B91C1C]">{row.error}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
