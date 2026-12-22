import { Download, FileSpreadsheet } from 'lucide-react';
import { useState } from 'react';
import { exportToCsv } from '../../constants';
import { exportToXlsx, parseCsvText, parseTableFile } from '../../utils/spreadsheet';
import { BulkPreviewColumn, BulkPreviewTable, BulkRowBase } from './BulkPreviewTable';
import { BulkSourceInput } from './BulkSourceInput';
import { Modal } from './Modal';

export type { BulkPreviewColumn, BulkRowBase } from './BulkPreviewTable';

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
  const defaultPaste = [headers.join(','), ...sampleRows.map((r) => r.join(','))].join('\n');
  const [mode, setMode] = useState<'archivo' | 'texto'>('archivo');
  const [pasteText, setPasteText] = useState(defaultPaste);
  const [fileName, setFileName] = useState('');
  const [parseError, setParseError] = useState('');
  const [preview, setPreview] = useState<T[]>([]);

  const stripHeader = (rawRows: string[][]): string[][] => {
    if (rawRows.length === 0) return [];
    const first = rawRows[0][0]?.toLowerCase().trim();
    return first === headers[0].toLowerCase().trim() ? rawRows.slice(1) : rawRows;
  };

  const processFile = async (file: File) => {
    setParseError('');
    try {
      const parsed = await parseTableFile(file);
      setFileName(file.name);
      setPreview(validateRows(stripHeader(parsed)));
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'No se pudo leer el archivo.');
      setPreview([]);
    }
  };

  const validRows = preview.filter((r) => r.valido);
  const handleClose = () => { setPreview([]); setFileName(''); setParseError(''); onClose(); };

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
            {(['archivo', 'texto'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`min-h-[38px] px-3.5 rounded-[8px] text-[13px] font-semibold cursor-pointer ${
                  mode === m ? 'bg-black text-white' : 'bg-white border border-[#C7C9C8] text-black'
                }`}
              >
                {m === 'archivo' ? 'Archivo (.csv / .xlsx)' : 'Pegar texto'}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => exportToCsv(`${templateFilename}.csv`, headers, sampleRows)} className="min-h-[38px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Plantilla CSV</span>
            </button>
            <button type="button" onClick={() => exportToXlsx(`${templateFilename}.xlsx`, headers, sampleRows)} className="min-h-[38px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <FileSpreadsheet className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Plantilla Excel</span>
            </button>
          </div>
        </div>

        <BulkSourceInput
          mode={mode}
          headers={headers}
          fileName={fileName}
          pasteText={pasteText}
          onPasteChange={setPasteText}
          onValidatePaste={() => {
            setParseError('');
            setFileName('');
            setPreview(validateRows(stripHeader(parseCsvText(pasteText))));
          }}
          onFileSelected={(file) => void processFile(file)}
        />

        {parseError && (
          <div className="p-3 rounded-[8px] bg-[#B91C1C]/10 border border-[#B91C1C]/30 text-[13px] font-semibold text-[#B91C1C]">
            {parseError}
          </div>
        )}

        <BulkPreviewTable rows={preview} columns={columns} />
      </div>
    </Modal>
  );
}
