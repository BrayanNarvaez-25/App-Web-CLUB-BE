import { IdCard, Plus } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../store/AppContext';
import { ProfileMaster } from '../types';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';

export function PerfilesModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    nombre: '',
    segmento: 'Dependientes' as ProfileMaster['segmento'],
    descripcion: '',
  });

  const toggleModuleInProfile = (profileId: string, moduleId: string) => {
    if (!guardWrite('modificar permisos de un perfil')) return;
    const profile = state.profiles.find((p) => p.id === profileId);
    const mod = state.appModules.find((m) => m.id === moduleId);
    if (!profile || !mod) return;
    const exists = profile.modulosIds.includes(moduleId);
    updateState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === profileId
          ? {
              ...p,
              modulosIds: exists
                ? p.modulosIds.filter((id) => id !== moduleId)
                : [...p.modulosIds, moduleId],
            }
          : p
      ),
    }));
    addAudit(
      'Maestros · Perfiles',
      exists ? 'Quitar módulo' : 'Asignar módulo',
      `${mod.nombre} ${exists ? 'removido de' : 'asignado a'} "${profile.nombre}".`
    );
  };

  const handleCreate = () => {
    if (!form.nombre.trim()) return;
    const nuevo: ProfileMaster = {
      id: `perf-${Date.now()}`,
      nombre: form.nombre.trim(),
      segmento: form.segmento,
      descripcion: form.descripcion.trim() || 'Perfil personalizado del Club de la Energía.',
      modulosIds: ['mod-inicio'],
      activo: true,
    };
    updateState((prev) => ({ ...prev, profiles: [...prev.profiles, nuevo] }));
    addAudit('Maestros · Perfiles', 'Alta perfil', `Creado perfil "${nuevo.nombre}" (${nuevo.segmento}).`);
    showToast('exito', 'Perfil creado', `${nuevo.nombre} ya puede asignarse a participantes y negocios.`);
    setModalOpen(false);
    setForm({ nombre: '', segmento: 'Dependientes', descripcion: '' });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Perfiles y visibilidad de módulos"
        meta={`Maestros · ${state.profiles.length} perfiles`}
        description="Crea perfiles por segmento y selecciona qué módulos activos de la app visualiza cada uno."
        actions={
          <button
            type="button"
            onClick={() => {
              if (!guardWrite('crear un perfil')) return;
              setModalOpen(true);
            }}
            className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={1.75} />
            <span>Nuevo perfil</span>
          </button>
        }
      />

      <div className="space-y-4">
        {state.profiles.map((profile) => (
          <section key={profile.id} className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-[#C7C9C8]/50">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-[8px] bg-black text-[#FDB71A] flex items-center justify-center shrink-0">
                  <IdCard className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-[24px] font-bold text-black leading-tight">
                    {profile.nombre}
                  </h3>
                  <p className="text-[13px] text-[#55585E]">
                    Segmento {profile.segmento} · {profile.descripcion}
                  </p>
                </div>
              </div>
              <span className="text-[13px] font-bold text-black tabular-nums whitespace-nowrap">
                {profile.modulosIds.length} módulos habilitados
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-4">
              {state.appModules.map((mod) => {
                const checked = profile.modulosIds.includes(mod.id);
                return (
                  <label
                    key={mod.id}
                    className={`flex items-start gap-2.5 p-3 rounded-[8px] border text-[13px] transition-colors ${
                      !mod.activo
                        ? 'opacity-50 bg-[#F4F5F7] border-[#C7C9C8]/50 cursor-not-allowed'
                        : checked
                        ? 'bg-[#FDB71A]/15 border-[#FDB71A] cursor-pointer'
                        : 'bg-white border-[#C7C9C8]/70 hover:bg-[#F4F5F7]/60 cursor-pointer'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!mod.activo}
                      checked={checked}
                      onChange={() => toggleModuleInProfile(profile.id, mod.id)}
                      className="mt-0.5 w-4 h-4 accent-[#E30613]"
                    />
                    <span className="min-w-0">
                      <span className="block font-semibold text-black leading-snug">{mod.nombre}</span>
                      <span className="block text-[11px] text-[#55585E]">
                        {mod.activo ? mod.categoria : 'Inactivo en maestro'}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nuevo perfil"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer">
              Cancelar
            </button>
            <button type="button" onClick={handleCreate} className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer">
              Crear perfil
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Nombre del perfil</label>
            <input
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej.: Dependiente especialista AGM"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Segmento</label>
            <select
              value={form.segmento}
              onChange={(e) => setForm({ ...form, segmento: e.target.value as ProfileMaster['segmento'] })}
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
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
