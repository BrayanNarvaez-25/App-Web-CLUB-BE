import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { NIVEL_LABELS } from '../../constants';
import { BENEFIT_CATEGORIES } from '../../domain/masters';
import { BenefitMaster, Dependent } from '../../types';
import { Modal } from '../ui/Modal';

interface UserBenefitsModalProps {
  target: Dependent | null;
  subtitle: string;
  benefits: BenefitMaster[];
  selectedIds: string[];
  onToggleId: (id: string) => void;
  onResetDefaults: () => void;
  onClose: () => void;
  onSave: () => void;
}

export function UserBenefitsModal({
  target,
  subtitle,
  benefits,
  selectedIds,
  onToggleId,
  onResetDefaults,
  onClose,
  onSave,
}: UserBenefitsModalProps) {
  const [catFilter, setCatFilter] = useState<string>('Todas');
  const visible =
    catFilter === 'Todas' ? benefits : benefits.filter((b) => b.categoria === catFilter);

  return (
    <Modal
      open={Boolean(target)}
      onClose={onClose}
      title={target ? `Beneficios de ${target.nombre}` : 'Beneficios individuales'}
      subtitle={subtitle}
      size="lg"
      footer={
        <>
          {target && (
            <button
              type="button"
              onClick={onResetDefaults}
              className="min-h-[44px] px-3.5 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 mr-auto cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
              <span>Restaurar por perfil</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onSave}
            className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
          >
            Guardar cambios
          </button>
        </>
      }
    >
      {target && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] text-[#55585E]">
              Seleccionados: <strong className="text-black tabular-nums">{selectedIds.length}</strong> de {benefits.length}
            </span>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="min-h-[40px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[13px]"
            >
              <option value="Todas">Todas las categorías</option>
              {BENEFIT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[340px] overflow-y-auto pr-1">
            {visible.map((b) => {
              const checked = selectedIds.includes(b.id);
              return (
                <label
                  key={b.id}
                  className={`flex items-start gap-2.5 p-2.5 rounded-[8px] border text-[13px] cursor-pointer ${
                    checked ? 'bg-[#FDB71A]/15 border-[#FDB71A]' : 'border-[#C7C9C8]/70 bg-white'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleId(b.id)}
                    className="mt-0.5 w-4 h-4 accent-[#E30613]"
                  />
                  <span className="min-w-0">
                    <span className="block font-semibold text-black">{b.nombre}</span>
                    <span className="block text-[11px] text-[#55585E]">
                      {b.categoria} · Min. {NIVEL_LABELS[b.nivelMinimo]}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </Modal>
  );
}
