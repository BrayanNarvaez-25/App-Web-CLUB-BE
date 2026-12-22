import { BENEFIT_CATEGORIES } from '../../domain/masters';
import { BenefitCategory, BenefitMaster, LevelRule, NivelId, ProfileMaster } from '../../types';
import { Modal } from '../ui/Modal';

export type BenefitFormState = Omit<BenefitMaster, 'id'>;

interface BenefitFormModalProps {
  open: boolean;
  isEditing: boolean;
  form: BenefitFormState;
  levels: LevelRule[];
  profiles: ProfileMaster[];
  onChange: (next: BenefitFormState) => void;
  onClose: () => void;
  onSave: () => void;
}

export function BenefitFormModal({
  open,
  isEditing,
  form,
  levels,
  profiles,
  onChange,
  onClose,
  onSave,
}: BenefitFormModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar beneficio' : 'Nuevo beneficio'}
      footer={
        <>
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
            Guardar
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="block text-[13px] font-semibold text-black mb-1">Nombre del beneficio</label>
          <input
            value={form.nombre}
            onChange={(e) => onChange({ ...form, nombre: e.target.value })}
            className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Categoría</label>
            <select
              value={form.categoria}
              onChange={(e) => onChange({ ...form, categoria: e.target.value as BenefitCategory })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
            >
              {BENEFIT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Nivel mínimo</label>
            <select
              value={form.nivelMinimo}
              onChange={(e) => onChange({ ...form, nivelMinimo: e.target.value as NivelId })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
            >
              {levels.map((l) => (
                <option key={l.nivelId} value={l.nivelId}>
                  {l.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-black mb-1">Descripción</label>
          <textarea
            rows={2}
            value={form.descripcion}
            onChange={(e) => onChange({ ...form, descripcion: e.target.value })}
            className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
          />
        </div>
        <div>
          <p className="text-[13px] font-semibold text-black mb-2">Perfiles que lo incluyen</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {profiles.map((p) => {
              const checked = form.perfilesIds.includes(p.id);
              return (
                <label
                  key={p.id}
                  className="flex items-center gap-2.5 p-2.5 rounded-[8px] border border-[#C7C9C8]/70 cursor-pointer text-[13px]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onChange({
                        ...form,
                        perfilesIds: checked
                          ? form.perfilesIds.filter((id) => id !== p.id)
                          : [...form.perfilesIds, p.id],
                      })
                    }
                    className="w-4 h-4 accent-[#E30613]"
                  />
                  <span className="font-medium text-black">{p.nombre}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
