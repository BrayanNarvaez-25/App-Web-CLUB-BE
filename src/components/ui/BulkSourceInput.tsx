import { Upload } from 'lucide-react';
import { useRef, useState } from 'react';

interface BulkSourceInputProps {
  mode: 'archivo' | 'texto';
  headers: string[];
  fileName: string;
  pasteText: string;
  onPasteChange: (value: string) => void;
  onValidatePaste: () => void;
  onFileSelected: (file: File) => void;
}

export function BulkSourceInput({
  mode,
  headers,
  fileName,
  pasteText,
  onPasteChange,
  onValidatePaste,
  onFileSelected,
}: BulkSourceInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  if (mode === 'texto') {
    return (
      <div className="space-y-2">
        <textarea
          rows={5}
          value={pasteText}
          onChange={(e) => onPasteChange(e.target.value)}
          className="w-full p-3 rounded-[8px] border border-[#C7C9C8] font-mono text-[13px]"
        />
        <button
          type="button"
          onClick={onValidatePaste}
          className="min-h-[40px] px-4 rounded-[8px] bg-black text-white text-[13px] font-semibold cursor-pointer"
        >
          Validar filas
        </button>
      </div>
    );
  }

  return (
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
        if (file) onFileSelected(file);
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
          if (file) onFileSelected(file);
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
  );
}
