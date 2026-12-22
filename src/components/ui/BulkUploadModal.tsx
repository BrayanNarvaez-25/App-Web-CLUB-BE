import { CheckCircle2, Download, FileSpreadsheet, Upload, XCircle } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { exportToCsv } from '../../constants';
import { exportToXlsx, parseCsvText, parseTableFile } from '../../utils/spreadsheet';
import { Modal } from './Modal';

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

interface BulkUploadModalProps<T extends BulkRowBase> {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  templateFilename: string;
  headers: string[];
  sampleRows: string[][];
  columns: BulkPreviewColumn<T>[];
  validateRows: (rows: string[][]) => T[];
  onImport: (validRows: T[]) => void;
}

export function BulkUploadModal<T extends BulkRowBase>({
  open,
  onClose,
  title,
  subtitle,
  templateFilename,
  headers,
  sampleRows,
  columns,
  validateRows,
  onImport,
}: BulkUploadModalProps<T>) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const defaultPaste = [headers.join(','), ...sampleRows.map((r) => r.join(','))].join('\n');
  const [mode, setMode] = useState<'archivo' | 'texto'>('archivo');
  const [pasteText, setPasteText] = useState(defaultPaste);
  const [fileName, setFileName] = useState('');
  const [dragging, setDragging] = useState(false);
  const [parseError, setParseError] = useState('');
  const [preview, setPreview] = useState<T[]>([]);

  const normalizeDataRows = (rawRows: string[][]): string[][] => {
    if (rawRows.length === 0) return [];
    const first = rawRows[0].map((c) => c.toLowerCase().trim());
    const expectedFirst = headers[0].toLowerCase().trim();
    return first[0] === expectedFirst ? rawRows.slice(1) : rawRows;
  };

  const processFile = async (file: File) => {
    setParseError('');
    try {
      const parsed = await parseTableFile(file);
      const dataRows = normalizeDataRows(parsed);
      setFileName(file.name);
      setPreview(validateRows(dataRows));
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'No se pudo leer el archivo seleccionado.');
      setPreview([]);
    }
  };

  const handleValidatePaste = () => {
    setParseError('');
    const parsed = parseCsvText(pasteText);
    const dataRows = normalizeDataRows(parsed);
    setFileName('');
    setPreview(validateRows(dataRows));
  };

  const validRows = preview.filter((r) => r.valido);
  const invalidCount = preview.length - validRows.length;

  const handleClose = () => {
    setPreview([]);
    setFileName('');
    setParseError('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      subtitle={subtitle}
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={validRows.length === 0}
            onClick={() => {
              onImport(validRows);
              handleClose();
            }}
            className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] disabled:opacity-40 text-white text-[16px] font-semibold cursor-pointer"
          >
            Importar válidos ({validRows.length})
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('archivo')}
              className={`min-h-[38px] px-3.5 rounded-[8px] text-[13px] font-semibold cursor-pointer ${
                mode === 'archivo'
                  ? 'bg-black text-white'
                  : 'bg-white border border-[#C7C9C8] text-black'
              }`}
            >
              Archivo (.csv / .xlsx)
            </button>
            <button
              type="button"
              onClick={() => setMode('texto')}
              className={`min-h-[38px] px-3.5 rounded-[8px] text-[13px] font-semibold cursor-pointer ${
                mode === 'texto'
                  ? 'bg-black text-white'
                  : 'bg-white border border-[#C7C9C8] text-black'
              }`}
            >
              Pegar texto
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportToCsv(`${templateFilename}.csv`, headers, sampleRows)}
              className="min-h-[38px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Plantilla CSV</span>
            </button>
            <button
              type="button"
              onClick={() => exportToXlsx(`${templateFilename}.xlsx`, headers, sampleRows)}
              className="min-h-[38px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Plantilla Excel</span>
            </button>
          </div>
        </div>

        {mode === 'archivo' ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files[0];
              if (file) void processFile(file);
            }}
            className={`rounded-[12px] border-2 border-dashed p-6 text-center transition-colors ${
              dragging ? 'border-[#E30613] bg-[#E30613]/5' : 'border-[#C7C9C8] bg-[#F4F5F7]/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void processFile(file);
                e.target.value = '';
              }}
            />
            <Upload className="w-8 h-8 text-[#55585E] mx-auto mb-2" strokeWidth={1.75} />
            <p className="text-[14px] font-semibold text-black">
              Arrastra un archivo .csv o .xlsx aquí, o selecciónalo desde tu equipo
            </p>
            <p className="text-[12px] text-[#55585E] mt-1">
              Columnas esperadas: {headers.join(', ')}
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 min-h-[40px] px-4 rounded-[8px] bg-black text-white text-[13px] font-semibold cursor-pointer"
            >
              Seleccionar archivo
            </button>
            {fileName && (
              <p className="text-[12px] font-semibold text-[#15803D] mt-2">
                Archivo cargado: {fileName}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <textarea
              rows={5}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              className="w-full p-3 rounded-[8px] border border-[#C7C9C8] font-mono text-[13px]"
            />
            <button
              type="button"
              onClick={handleValidatePaste}
              className="min-h-[40px] px-4 rounded-[8px] bg-black text-white text-[13px] font-semibold cursor-pointer"
            >
              Validar filas
            </button>
          </div>
        )}

        {parseError && (
          <div className="p-3 rounded-[8px] bg-[#B91C1C]/10 border border-[#B91C1C]/30 text-[13px] font-semibold text-[#B91C1C]">
            {parseError}
          </div>
        )}

        {preview.length > 0 && (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-3 text-[13px] font-semibold">
              <span className="text-[#15803D] inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                Válidas: {validRows.length}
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
                  {preview.map((row) => (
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
        )}
      </div>
    </Modal>
  );
}
