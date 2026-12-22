import { Blocks, Power } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';
import { APP_MODULE_GROUPS, toggleAppModuleState } from '../domain/masters';
import { useApp } from '../store/AppContext';

export function ModulosAppModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();

  const toggleModule = (id: string) => {
    if (!guardWrite('activar o desactivar módulos de la app')) return;
    const mod = state.appModules.find((m) => m.id === id);
    if (!mod) return;

    const prevStatus = mod.activo ? 'Activo' : 'Inactivo';
    const result = toggleAppModuleState(state.appModules, state.profiles, id);
    const nextStatus = result.nextActive ? 'Activo' : 'Inactivo';

    updateState((prev) => {
      const updated = toggleAppModuleState(prev.appModules, prev.profiles, id);
      return { ...prev, appModules: updated.appModules, profiles: updated.profiles };
    });

    const removedDetail =
      result.removedFromProfiles.length > 0
        ? ` Removido de perfiles: ${result.removedFromProfiles.join(', ')}.`
        : '';

    addAudit(
      'Maestros · Módulos',
      result.nextActive ? 'Activación' : 'Desactivación',
      `Módulo "${mod.nombre}" (${mod.id}): estado previo ${prevStatus} -> nuevo ${nextStatus}.${removedDetail}`
    );
    showToast(
      'info',
      `${mod.nombre}: ${nextStatus}`,
      result.removedFromProfiles.length > 0
        ? `Se quitó automáticamente de ${result.removedFromProfiles.length} perfiles.`
        : 'Este cambio se refleja en la asignación de Perfiles.'
    );
  };

  const activeCount = state.appModules.filter((m) => m.activo).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Catálogo de módulos de la app"
        meta={`Maestros · ${activeCount} de ${state.appModules.length} activos en ${APP_MODULE_GROUPS.length} grupos`}
        description="Activa o desactiva las secciones disponibles en la aplicación móvil. Al desactivar un módulo se quita de los perfiles y no puede asignarse."
      />

      {APP_MODULE_GROUPS.map((group) => {
        const items = state.appModules.filter((m) => m.categoria === group);
        const groupActive = items.filter((m) => m.activo).length;
        return (
          <section key={group} className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[#C7C9C8]/70 pb-2">
              <h2 className="font-display text-[22px] font-bold text-black leading-tight">{group}</h2>
              <span className="text-[12px] font-bold text-[#55585E] tabular-nums">
                {groupActive} de {items.length} activos
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {items.map((mod) => (
                <article
                  key={mod.id}
                  className={`bg-white rounded-[14px] border p-5 shadow-sm flex flex-col justify-between gap-4 ${
                    mod.activo ? 'border-[#C7C9C8]/70' : 'border-[#C7C9C8]/50 bg-[#F4F5F7]/60'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-10 h-10 rounded-[8px] bg-[#F4F5F7] text-black flex items-center justify-center shrink-0">
                        <Blocks className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <StatusLabel label={mod.activo ? 'Activo' : 'Inactivo'} />
                    </div>
                    <p className="text-[11px] font-bold text-[#55585E] mt-3 uppercase tracking-wide">
                      ID: {mod.id}
                    </p>
                    <h3 className="font-display text-[22px] font-bold text-black leading-tight mt-0.5">
                      {mod.nombre}
                    </h3>
                    <p className="text-[13px] text-[#55585E] mt-1.5 leading-relaxed">{mod.descripcion}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleModule(mod.id)}
                    className={`min-h-[44px] w-full rounded-[8px] text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      mod.activo
                        ? 'border border-[#C7C9C8] bg-white text-black hover:bg-[#F4F5F7]'
                        : 'bg-[#FDB71A] text-black hover:bg-[#e5a616]'
                    }`}
                  >
                    <Power className="w-4 h-4" strokeWidth={1.75} />
                    <span>{mod.activo ? 'Desactivar módulo' : 'Activar módulo'}</span>
                  </button>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
