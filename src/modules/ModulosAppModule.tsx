import { Blocks, Power } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

export function ModulosAppModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();

  const toggleModule = (id: string) => {
    if (!guardWrite('activar o desactivar módulos de la app')) return;
    const mod = state.appModules.find((m) => m.id === id);
    if (!mod) return;
    updateState((prev) => ({
      ...prev,
      appModules: prev.appModules.map((m) =>
        m.id === id ? { ...m, activo: !m.activo } : m
      ),
    }));
    addAudit(
      'Maestros · Módulos',
      mod.activo ? 'Desactivación' : 'Activación',
      `Módulo móvil "${mod.nombre}" ahora está ${mod.activo ? 'inactivo' : 'activo'}.`
    );
    showToast(
      'info',
      `${mod.nombre}: ${mod.activo ? 'Desactivado' : 'Activado'}`,
      'Este cambio se refleja en la asignación de Perfiles.'
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Catálogo de módulos de la app"
        meta={`Maestros · ${state.appModules.filter((m) => m.activo).length} de ${state.appModules.length} activos`}
        description="Activa o desactiva las secciones disponibles en la aplicación móvil. Solo los módulos activos pueden habilitarse en los perfiles."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {state.appModules.map((mod) => (
          <article
            key={mod.id}
            className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-[8px] bg-[#F4F5F7] text-black flex items-center justify-center shrink-0">
                  <Blocks className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <StatusLabel label={mod.activo ? 'Activo' : 'Inactivo'} />
              </div>
              <p className="text-[12px] font-bold text-[#55585E] mt-3">{mod.categoria}</p>
              <h3 className="font-display text-[22px] font-bold text-black leading-tight mt-0.5">
                {mod.nombre}
              </h3>
              <p className="text-[13px] text-[#55585E] mt-1.5 leading-relaxed">{mod.descripcion}</p>
            </div>
            <button
              type="button"
              onClick={() => toggleModule(mod.id)}
              className={`min-h-[42px] w-full rounded-[8px] text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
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
    </div>
  );
}
