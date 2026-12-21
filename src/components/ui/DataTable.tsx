import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Inbox,
  Search,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { exportToCsv } from '../../constants';

export interface ColumnDef<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  csvValue?: (row: T) => string | number | boolean;
  render: (row: T) => React.ReactNode;
  hideOnCard?: boolean;
}

interface DataTableProps<T extends { id: string }> {
  data: T[];
  columns: ColumnDef<T>[];
  searchPlaceholder?: string;
  searchKeys?: (row: T) => string;
  filterSlot?: React.ReactNode;
  csvFilename?: string;
  onExportCsv?: () => void;
  pageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  cardTitle: (row: T) => React.ReactNode;
  cardSubtitle?: (row: T) => React.ReactNode;
  cardActions?: (row: T) => React.ReactNode;
  rowActions?: (row: T) => React.ReactNode;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  searchPlaceholder = 'Buscar en la tabla...',
  searchKeys,
  filterSlot,
  csvFilename,
  onExportCsv,
  pageSize = 8,
  emptyTitle = 'Sin registros para mostrar',
  emptyDescription = 'Ajusta los filtros o el término de búsqueda para ver resultados.',
  emptyAction,
  cardTitle,
  cardSubtitle,
  cardActions,
  rowActions,
  loading = false,
  error = null,
  onRetry,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = data;
    if (q && searchKeys) {
      list = list.filter((row) => searchKeys(row).toLowerCase().includes(q));
    }
    if (sortKey) {
      const col = columns.find((c) => c.key === sortKey);
      if (col?.sortValue) {
        const getter = col.sortValue;
        list = [...list].sort((a, b) => {
          const av = getter(a);
          const bv = getter(b);
          if (typeof av === 'number' && typeof bv === 'number') {
            return sortDir === 'asc' ? av - bv : bv - av;
          }
          return sortDir === 'asc'
            ? String(av).localeCompare(String(bv), 'es-EC')
            : String(bv).localeCompare(String(av), 'es-EC');
        });
      }
    }
    return list;
  }, [data, query, searchKeys, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const handleCsv = () => {
    if (csvFilename) {
      const exportCols = columns.filter((c) => c.csvValue);
      exportToCsv(
        csvFilename,
        exportCols.map((c) => c.header),
        filtered.map((row) => exportCols.map((c) => c.csvValue!(row)))
      );
      onExportCsv?.();
    }
  };

  return (
    <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-[#C7C9C8]/60 flex flex-col lg:flex-row lg:items-center gap-3">
        {searchKeys && (
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-[#55585E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-3.5 rounded-[8px] border border-[#C7C9C8] bg-white text-[16px] sm:text-[14px] text-black placeholder:text-[#55585E] focus:border-black"
            />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {filterSlot}
          {csvFilename && (
            <button
              type="button"
              onClick={handleCsv}
              className="min-h-[44px] px-3.5 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold text-black hover:bg-[#F4F5F7] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Exportar CSV</span>
            </button>
          )}
        </div>
      </div>

      {/* States */}
      {loading ? (
        <div className="p-5 space-y-3" aria-busy="true" aria-label="Cargando datos">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-11 rounded-[8px] bg-[#F4F5F7] animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="p-10 text-center be-stripe-pattern">
          <AlertTriangle className="w-10 h-10 text-[#B91C1C] mx-auto mb-3" strokeWidth={1.75} />
          <h3 className="font-display text-[22px] font-bold text-black">Error al cargar la vista</h3>
          <p className="text-[14px] text-[#55585E] mt-1 max-w-md mx-auto">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              Reintentar
            </button>
          )}
        </div>
      ) : slice.length === 0 ? (
        <div className="p-10 text-center be-stripe-pattern">
          <Inbox className="w-10 h-10 text-[#55585E] mx-auto mb-3" strokeWidth={1.75} />
          <h3 className="font-display text-[22px] font-bold text-black">{emptyTitle}</h3>
          <p className="text-[14px] text-[#55585E] mt-1 max-w-md mx-auto">{emptyDescription}</p>
          {emptyAction && <div className="mt-4 flex justify-center">{emptyAction}</div>}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/70">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className={`px-4 py-3 text-[12px] font-bold text-[#55585E] whitespace-nowrap ${
                        col.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {col.sortable && col.sortValue ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col.key)}
                          className={`inline-flex items-center gap-1 hover:text-black transition-colors cursor-pointer ${
                            col.align === 'right' ? 'flex-row-reverse' : ''
                          }`}
                        >
                          <span>{col.header}</span>
                          {sortKey === col.key ? (
                            sortDir === 'asc' ? (
                              <ArrowUp className="w-3.5 h-3.5 text-[#E30613]" strokeWidth={1.75} />
                            ) : (
                              <ArrowDown className="w-3.5 h-3.5 text-[#E30613]" strokeWidth={1.75} />
                            )
                          ) : (
                            <ArrowUpDown className="w-3.5 h-3.5 opacity-60" strokeWidth={1.75} />
                          )}
                        </button>
                      ) : (
                        col.header
                      )}
                    </th>
                  ))}
                  {rowActions && (
                    <th className="px-4 py-3 text-[12px] font-bold text-[#55585E] text-right whitespace-nowrap">
                      Acciones
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C7C9C8]/50">
                {slice.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F4F5F7]/60 transition-colors">
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 py-3 text-[14px] text-black align-middle ${
                          col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                        }`}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                    {rowActions && (
                      <td className="px-4 py-3 text-right align-middle whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">{rowActions(row)}</div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile card layout (< 768px) */}
          <div className="md:hidden divide-y divide-[#C7C9C8]/60">
            {slice.map((row) => (
              <div key={row.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-black">{cardTitle(row)}</div>
                    {cardSubtitle && (
                      <div className="text-[13px] text-[#55585E] mt-0.5">{cardSubtitle(row)}</div>
                    )}
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-2 pt-1">
                  {columns
                    .filter((c) => !c.hideOnCard)
                    .map((col) => (
                      <div key={col.key} className="min-w-0">
                        <dt className="text-[12px] text-[#55585E] font-medium">{col.header}</dt>
                        <dd className="text-[13px] text-black mt-0.5 tabular-nums">{col.render(row)}</dd>
                      </div>
                    ))}
                </dl>
                {(cardActions || rowActions) && (
                  <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-[#C7C9C8]/40">
                    {cardActions ? cardActions(row) : rowActions?.(row)}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-[#C7C9C8]/60 bg-[#F4F5F7]/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[13px] text-[#55585E]">
            <span className="tabular-nums">
              Mostrando {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} de{' '}
              {filtered.length} registros
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Página anterior"
                className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded-[8px] border border-[#C7C9C8] bg-white text-black flex items-center justify-center disabled:opacity-40 hover:bg-[#F4F5F7] cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
              </button>
              <span className="tabular-nums font-semibold text-black px-1">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Página siguiente"
                className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded-[8px] border border-[#C7C9C8] bg-white text-black flex items-center justify-center disabled:opacity-40 hover:bg-[#F4F5F7] cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
