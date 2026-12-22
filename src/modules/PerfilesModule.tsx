import { Copy, Edit3, IdCard, Plus, Power } from 'lucide-react';
import { useState } from 'react';
import { ProfileFormModal, ProfileFormState } from '../components/masters/ProfileFormModal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';
import {
  APP_MODULE_GROUPS,
  canAssignModuleToProfile,
  canDeactivateProfile,
  countProfileUsers,
  hasDuplicateProfileName,
} from '../domain/masters';
import { useApp } from '../store/AppContext';
import { ProfileMaster } from '../types';

export function PerfilesModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProfileMaster | null>(null);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState<ProfileFormState>({
    nombre: '',
    segmento: 'Dependientes',
    descripcion: '',
  });

  const openCreate = () => {
    if (!guardWrite('crear un perfil')) return;
    setEditing(null);
    setFormError('');
    setForm({ nombre: '', segmento: 'Dependientes', descripcion: '' });
    setModalOpen(true);
  };

  const openEdit = (profile: ProfileMaster) => {
    if (!guardWrite('editar un perfil')) return;
    setEditing(profile);
    setFormError('');
    setForm({
      nombre: profile.nombre,
      segmento: profile.segmento,
      descripcion: profile.descripcion,
    });
    setModalOpen(true);
  };

  const toggleModuleInProfile = (profileId: string, moduleId: string) => {
    if (!guardWrite('modificar permisos de un perfil')) return;
    const profile = state.profiles.find((p) => p.id === profileId);
    const mod = state.appModules.find((m) => m.id === moduleId);
    if (!profile || !mod) return;

    const exists = profile.modulosIds.includes(moduleId);
    if (!exists && !canAssignModuleToProfile(state.appModules, moduleId)) {
      showToast('advertencia', 'Módulo inactivo', `"${mod.nombre}" está desactivado en Maestros y no puede asignarse.`);
      return;
    }

    const prevCount = profile.modulosIds.length;
    const nextIds = exists
      ? profile.modulosIds.filter((id) => id !== moduleId)
      : [...profile.modulosIds, moduleId];

    updateState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === profileId ? { ...p, modulosIds: nextIds } : p)),
    }));
    addAudit(
      'Maestros · Perfiles',
      exists ? 'Quitar módulo' : 'Asignar módulo',
      `Perfil "${profile.nombre}": "${mod.nombre}" ${exists ? 'removido' : 'asignado'} (módulos: ${prevCount} -> ${nextIds.length}).`
    );
  };

  const handleSave = () => {
    const trimmed = form.nombre.trim();
    if (!trimmed) {
      setFormError('Ingresa un nombre para el perfil.');
      return;
    }
    if (hasDuplicateProfileName(state.profiles, trimmed, editing?.id)) {
      setFormError('Ya existe un perfil con ese nombre.');
      return;
    }
    if (editing) {
      const prevSummary = `${editing.nombre} (${editing.segmento})`;
      updateState((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === editing.id
            ? {
                ...p,
                nombre: trimmed,
                segmento: form.segmento,
                descripcion: form.descripcion.trim() || p.descripcion,
              }
            : p
        ),
      }));
      addAudit(
        'Maestros · Perfiles',
        'Edición perfil',
        `Perfil actualizado: previo "${prevSummary}" -> nuevo "${trimmed} (${form.segmento})".`
      );
      showToast('exito', 'Perfil actualizado', trimmed);
    } else {
      const defaultMod = canAssignModuleToProfile(state.appModules, 'inicio') ? ['inicio'] : [];
      const nuevo: ProfileMaster = {
        id: `perf-${Date.now()}`,
        nombre: trimmed,
        segmento: form.segmento,
        descripcion: form.descripcion.trim() || 'Perfil configurado para el Club de la Energía.',
        modulosIds: defaultMod,
        activo: true,
      };
      updateState((prev) => ({ ...prev, profiles: [...prev.profiles, nuevo] }));
      addAudit('Maestros · Perfiles', 'Alta perfil', `Creado perfil "${nuevo.nombre}" (${nuevo.segmento}).`);
      showToast('exito', 'Perfil creado', `${nuevo.nombre} ya puede asignarse a participantes y negocios.`);
    }
    setModalOpen(false);
  };

  const handleDuplicate = (profile: ProfileMaster) => {
    if (!guardWrite('duplicar un perfil')) return;
    let copyIndex = 1;
    let candidate = `${profile.nombre} copia`;
    while (hasDuplicateProfileName(state.profiles, candidate)) {
      copyIndex += 1;
      candidate = `${profile.nombre} copia ${copyIndex}`;
    }
    const activeModules = profile.modulosIds.filter((id) => canAssignModuleToProfile(state.appModules, id));
    const duplicated: ProfileMaster = {
      id: `perf-${Date.now()}`,
      nombre: candidate,
      segmento: profile.segmento,
      descripcion: profile.descripcion,
      modulosIds: activeModules,
      activo: true,
    };
    updateState((prev) => ({ ...prev, profiles: [...prev.profiles, duplicated] }));
    addAudit(
      'Maestros · Perfiles',
      'Duplicación perfil',
      `Duplicado "${profile.nombre}" -> "${duplicated.nombre}" con ${activeModules.length} módulos activos.`
    );
    showToast('exito', 'Perfil duplicado', duplicated.nombre);
  };

  const handleToggleActive = (profile: ProfileMaster) => {
    if (!guardWrite('cambiar el estado de un perfil')) return;
    const assignedCount = countProfileUsers(profile.id, state.dependents, state.businesses);
    if (profile.activo && !canDeactivateProfile(profile.id, state.dependents, state.businesses)) {
      showToast(
        'error',
        'No se puede desactivar el perfil',
        `"${profile.nombre}" tiene ${assignedCount} usuarios o negocios asignados.`
      );
      return;
    }
    const nextActive = !profile.activo;
    updateState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === profile.id ? { ...p, activo: nextActive } : p)),
    }));
    addAudit(
      'Maestros · Perfiles',
      nextActive ? 'Activación perfil' : 'Desactivación perfil',
      `Perfil "${profile.nombre}": estado previo ${profile.activo ? 'Activo' : 'Inactivo'} -> nuevo ${nextActive ? 'Activo' : 'Inactivo'}.`
    );
    showToast('info', `${profile.nombre}: ${nextActive ? 'Activo' : 'Inactivo'}`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Perfiles y visibilidad de módulos"
        meta={`Maestros · ${state.profiles.length} perfiles`}
        description="Administra los perfiles por tipo y define qué módulos activos de la app visualiza cada uno."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={1.75} />
            <span>Nuevo perfil</span>
          </button>
        }
      />

      <div className="space-y-4">
        {state.profiles.map((profile) => {
          const userCount = countProfileUsers(profile.id, state.dependents, state.businesses);
          return (
            <section key={profile.id} className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-4 border-b border-[#C7C9C8]/50">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-[8px] bg-black text-[#FDB71A] flex items-center justify-center shrink-0">
                    <IdCard className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-[24px] font-bold text-black leading-tight">
                        {profile.nombre}
                      </h3>
                      <StatusLabel label={profile.activo ? 'Activo' : 'Inactivo'} />
                    </div>
                    <p className="text-[13px] text-[#55585E]">
                      Segmento {profile.segmento} · {userCount} asignados · {profile.modulosIds.length} módulos habilitados
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(profile)}
                    className="min-h-[40px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" strokeWidth={1.75} />
                    <span>Editar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(profile)}
                    className="min-h-[40px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-4 h-4" strokeWidth={1.75} />
                    <span>Duplicar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(profile)}
                    className={`min-h-[40px] px-3 rounded-[8px] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      profile.activo
                        ? 'border border-[#C7C9C8] bg-white text-black hover:bg-[#F4F5F7]'
                        : 'bg-[#FDB71A] text-black hover:bg-[#e5a616]'
                    }`}
                  >
                    <Power className="w-4 h-4" strokeWidth={1.75} />
                    <span>{profile.activo ? 'Desactivar' : 'Activar'}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                {APP_MODULE_GROUPS.map((group) => {
                  const groupModules = state.appModules.filter((m) => m.categoria === group);
                  return (
                    <div key={group}>
                      <p className="text-[12px] font-bold text-[#55585E] uppercase tracking-wide mb-2">
                        {group}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                        {groupModules.map((mod) => {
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
                                  {mod.activo ? mod.id : 'Inactivo en maestro'}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <ProfileFormModal
        open={modalOpen}
        isEditing={Boolean(editing)}
        form={form}
        error={formError}
        onChange={(next) => {
          setForm(next);
          if (formError) setFormError('');
        }}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
}
