import { ProfileMaster } from '../../types';
import { Modal } from '../ui/Modal';

export interface ProfileFormState {
  nombre: string;
  segmento: ProfileMaster['segmento'];
  descripcion: string;
}

interface ProfileFormModalProps {
  open: boolean;
  isEditing: boolean;
  form: ProfileFormState;
  error: string;
  onChange: (next: ProfileFormState) => void;
  onClose: () => void;
  onSave: () => void;
}

export function ProfileFormModal({
  open,
  isEditing,
  form,
  error,
  onChange,
  onClose,
  onSave,
}: ProfileFormModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar perfil' : 'Nuevo perfil'}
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
            {isEditing ? 'Guardar cambios' : 'Crear perfil'}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="block text-[13px] font-semibold text-black mb-1">Nombre del perfil</label>
          <input
            value={form.nombre}
            onChange={(e) => onChange({ ...form, nombre: e.target.value })}
            placeholder="Ej.: Distribuidor regional"
            className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
          />
          {error && <p className="text-[12px] font-semibold text-[#B91C1C] mt-1">{error}</p>}
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-black mb-1">Segmento</label>
          <select
            value={form.segmento}
            onChange={(e) =>
              onChange({ ...form, segmento: e.target.value as ProfileMaster['segmento'] })
            }
            className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[16px]"
          >
            <option value="Dependientes">Dependientes</option>
            <option value="Clientes">Clientes</option>
          </select>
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
      </div>
    </Modal>
  );
}
