import { Edit3, Gift, Plus } from 'lucide-react';
import { useState } from 'react';
import { NIVEL_LABELS } from '../constants';
import { useApp } from '../store/AppContext';
import { BenefitMaster, NivelId } from '../types';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

export function BeneficiosModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BenefitMaster | null>(null);
  const [form, setForm] = useState<Omit<BenefitMaster, 'id'>>({
    nombre: '',
    categoria: 'Comercial',
    nivelMinimo: 'bronce',
    perfilesIds: [],
    descripcion: '',
    activo: true,
  });

  const openCreate = () => {
    if (!guardWrite('crear un beneficio')) return;
    setEditing(null);
    setForm({
      nombre: '',
      categoria: 'Comercial',
      nivelMinimo: 'bronce',
      perfilesIds: [state.profiles[0]?.id ?? 'perf-dep-est'],
      descripcion: '',
      activo: true,
    });
    setModalOpen(true);
  };

  const openEdit = (b: BenefitMaster) => {
    if (!guardWrite('editar un beneficio')) return;
    setEditing(b);
    setForm({
      nombre: b.nombre,
      categoria: b.categoria,
      nivelMinimo: b.nivelMinimo,
      perfilesIds: b.perfilesIds,
      descripcion: b.descripcion,
      activo: b.activo,
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.nombre.trim()) return;
    if (editing) {
      updateState((prev) => ({
        ...prev,
        benefits: prev.benefits.map((b) => (b.id === editing.id ? { ...form, id: editing.id } : b)),
      }));
      addAudit('Maestros · Beneficios', 'Edición', `Actualizado beneficio "${form.nombre}".`);
      showToast('exito', 'Beneficio actualizado', form.nombre);
    } else {
      updateState((prev) => ({
        ...prev,
        benefits: [{ ...form, id: `ben-${Date.now()}` }, ...prev.benefits],
      }));
      addAudit('Maestros · Beneficios', 'Alta', `Creado beneficio "${form.nombre}".`);
      showToast('exito', 'Beneficio creado', form.nombre);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Beneficios del programa"
        meta={`Maestros · ${state.benefits.length} beneficios`}
        description="Catálogo maestro por categoría, nivel mínimo requerido y perfiles que lo incluyen automáticamente."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={1.75} />
            <span>Nuevo beneficio</span>
          </button>
        }
      />

      <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                <th className="px-4 py-3">Beneficio</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Nivel mínimo</th>
                <th className="px-4 py-3">Perfiles incluidos</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/50">
              {state.benefits.map((b) => (
                <tr key={b.id} className="hover:bg-[#F4F5F7]/60">
                  <td className="px-4 py-3">
                    <div className="flex items-start gap-2.5">
                      <Gift className="w-4 h-4 text-[#E30613] mt-1 shrink-0" strokeWidth={1.75} />
                      <div>
                        <p className="font-semibold text-black">{b.nombre}</p>
                        <p className="text-[12px] text-[#55585E] max-w-sm">{b.descripcion}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-black">{b.categoria}</td>
                  <td className="px-4 py-3 font-bold text-black">{NIVEL_LABELS[b.nivelMinimo]}</td>
                  <td className="px-4 py-3 text-[13px] text-[#55585E]">
                    {b.perfilesIds
                      .map((id) => state.profiles.find((p) => p.id === id)?.nombre)
                      .filter(Boolean)
                      .join(', ') || 'Sin asignar'}
                  </td>
                  <td className="px-4 py-3">
                    <StatusLabel label={b.activo ? 'Activo' : 'Inactivo'} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(b)}
                      className="min-h-[36px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Editar</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar beneficio' : 'Nuevo beneficio'}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer">
              Cancelar
            </button>
            <button type="button" onClick={handleSave} className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer">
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
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Categoría</label>
              <select
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value as BenefitMaster['categoria'] })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
              >
                <option value="Comercial">Comercial</option>
                <option value="Capacitación">Capacitación</option>
                <option value="Premios">Premios</option>
                <option value="Soporte">Soporte</option>
                <option value="Reconocimiento">Reconocimiento</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Nivel mínimo</label>
              <select
                value={form.nivelMinimo}
                onChange={(e) => setForm({ ...form, nivelMinimo: e.target.value as NivelId })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
              >
                {state.levels.map((l) => (
                  <option key={l.nivelId} value={l.nivelId}>{l.nombre}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Descripción</label>
            <textarea
              rows={2}
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
            />
          </div>
          <div>
            <p className="text-[13px] font-semibold text-black mb-2">Perfiles que lo incluyen</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {state.profiles.map((p) => {
                const checked = form.perfilesIds.includes(p.id);
                return (
                  <label key={p.id} className="flex items-center gap-2.5 p-2.5 rounded-[8px] border border-[#C7C9C8]/70 cursor-pointer text-[13px]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setForm({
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
    </div>
  );
}
