import { X } from 'lucide-react';
import { useState } from 'react';
import { canRegisterExecution } from '../../domain/benefitsRules';
import type { RoleId } from '../../types';
import {
  ALL_CATEGORIAS,
  CATEGORIA_LABELS,
  type Campana,
  type Categoria,
  type Ejecucion,
  type Local,
  type Periodo,
} from '../../types/benefitsContract';

interface EjecucionFormModalProps {
  clienteId: string;
  periodo: Periodo;
  locales: Local[];
  campanas: Campana[];
  saldo: number;
  role: RoleId;
  onSave: (payload: Omit<Ejecucion, 'id' | 'estado' | 'registradoPor'>, overrideReason?: string) => void;
  onClose: () => void;
}

export function EjecucionFormModal({
  clienteId,
  periodo,
  locales,
  campanas,
  saldo,
  role,
  onSave,
  onClose,
}: EjecucionFormModalProps) {
  const [localId, setLocalId] = useState(locales[0]?.id ?? '');
  const [categoria, setCategoria] = useState<Categoria>('branding');
  const [campanaId, setCampanaId] = useState('');
  const [fecha, setFecha] = useState('2026-12-22');
  const [descripcion, setDescripcion] = useState('');
  const [monto, setMonto] = useState('');
  const [evidencia, setEvidencia] = useState<{ nombre: string; tipo: 'imagen' | 'pdf' } | undefined>();
  const [overrideReason, setOverrideReason] = useState('');

  const numericMonto = Number(monto) || 0;
  const check = canRegisterExecution({
    periodo,
    saldo,
    monto: numericMonto,
    role,
    overrideReason,
  });
  const isOverdraft = numericMonto > 0 && saldo - numericMonto < 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!check.ok || !localId || !descripcion.trim()) return;
    onSave(
      {
        periodoId: periodo.id,
        clienteId,
        localId,
        campanaId: campanaId || undefined,
        categoria,
        fecha,
        descripcion: descripcion.trim().slice(0, 140),
        monto: numericMonto,
        evidencia,
      },
      isOverdraft ? overrideReason.trim() : undefined
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg space-y-3.5 overflow-y-auto rounded-[12px] border border-[#C7C9C8] bg-white p-5"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-[24px] font-bold text-black">Registrar ejecución</h3>
            <p className="text-[12px] text-[#55585E]">
              {periodo.nombre} · Saldo disponible: USD {saldo.toLocaleString('es-EC')}
            </p>
          </div>
          <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-[8px] text-[#55585E] hover:bg-[#F4F5F7]" aria-label="Cerrar">
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-black">Local</label>
            <select value={localId} onChange={(e) => setLocalId(e.target.value)} className="min-h-[44px] w-full rounded-[8px] border border-[#C7C9C8] bg-white px-3 text-[14px]">
              {locales.map((l) => (
                <option key={l.id} value={l.id}>{l.nombre} ({l.ciudad})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-black">Categoría</label>
            <select value={categoria} onChange={(e) => setCategoria(e.target.value as Categoria)} className="min-h-[44px] w-full rounded-[8px] border border-[#C7C9C8] bg-white px-3 text-[14px]">
              {ALL_CATEGORIAS.map((c) => (
                <option key={c} value={c}>{CATEGORIA_LABELS[c]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-black">Campaña (opcional)</label>
            <select value={campanaId} onChange={(e) => setCampanaId(e.target.value)} className="min-h-[44px] w-full rounded-[8px] border border-[#C7C9C8] bg-white px-3 text-[14px]">
              <option value="">Sin campaña</option>
              {campanas.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-black">Fecha</label>
            <input type="date" required value={fecha} onChange={(e) => setFecha(e.target.value)} className="min-h-[44px] w-full rounded-[8px] border border-[#C7C9C8] px-3 text-[14px]" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-black">Monto (USD)</label>
            <input type="number" min={1} required value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="Ej: 150" className="min-h-[44px] w-full rounded-[8px] border border-[#C7C9C8] px-3 text-[15px] tabular-nums" />
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-black">Evidencia (imagen o PDF)</label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setEvidencia({
                    nombre: file.name,
                    tipo: file.name.toLowerCase().endsWith('.pdf') ? 'pdf' : 'imagen',
                  });
                }
              }}
              className="min-h-[44px] w-full rounded-[8px] border border-[#C7C9C8] px-2 py-2 text-[13px]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[13px] font-semibold text-black">Descripción (máx. 140 caracteres)</label>
          <input type="text" required maxLength={140} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Ej: Instalación de rótulo oficial en fachada" className="min-h-[44px] w-full rounded-[8px] border border-[#C7C9C8] px-3 text-[14px]" />
        </div>

        {isOverdraft && role === 'administrador' && (
          <div className="rounded-[8px] border border-[#B45309] bg-[#FEF3C7] p-3">
            <label className="mb-1 block text-[12px] font-bold text-[#92400E]">
              Autorización de sobregiro (motivo obligatorio, mínimo 10 caracteres)
            </label>
            <input type="text" value={overrideReason} onChange={(e) => setOverrideReason(e.target.value)} placeholder="Justificación de gerencia para superar el saldo" className="min-h-[40px] w-full rounded-[6px] border border-[#B45309] bg-white px-3 text-[13px]" />
          </div>
        )}

        {numericMonto > 0 && !check.ok && (
          <p className="rounded-[8px] bg-[#FEE2E2] px-3 py-2 text-[13px] font-medium text-[#B91C1C]">
            {check.error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="min-h-[44px] rounded-[8px] border border-[#C7C9C8] px-4 text-[14px] font-semibold cursor-pointer">
            Cancelar
          </button>
          <button type="submit" disabled={!check.ok || !descripcion.trim()} className="min-h-[44px] rounded-[8px] bg-[#E30613] px-5 text-[14px] font-semibold text-white hover:bg-[#BC0510] disabled:opacity-40 cursor-pointer">
            Guardar ejecución
          </button>
        </div>
      </form>
    </div>
  );
}
