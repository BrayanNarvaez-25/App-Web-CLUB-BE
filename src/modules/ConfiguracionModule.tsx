import { RotateCcw, Save } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../store/AppContext';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PageHeader } from '../components/ui/PageHeader';

export function ConfiguracionModule() {
  const { state, updateState, addAudit, showToast, guardWrite, resetDemo } = useApp();
  const [form, setForm] = useState(state.settings);
  const [estadosText, setEstadosText] = useState(state.settings.estadosCanje.join(', '));
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardWrite('guardar configuración global')) return;
    const prev = state.settings;
    const estadosCanje = estadosText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const nextSettings = {
      ...form,
      estadosCanje: estadosCanje.length > 0 ? estadosCanje : prev.estadosCanje,
    };
    updateState((s) => ({ ...s, settings: nextSettings }));
    addAudit(
      'Configuración',
      'Actualización',
      `Valor punto: $${prev.valorPuntoUsd} -> $${nextSettings.valorPuntoUsd}; Entrega: ${prev.plazoEntregaDias} -> ${nextSettings.plazoEntregaDias} d; Reintentos: ${prev.reintentosExamen} -> ${nextSettings.reintentosExamen}; Bloqueo: ${prev.intentosFallidosBloqueo} -> ${nextSettings.intentosFallidosBloqueo} intentos; Sesión: ${prev.duracionSesionMin} -> ${nextSettings.duracionSesionMin} min.`
    );
    showToast(
      'exito',
      'Configuración guardada',
      'Los nuevos parámetros ya se reflejan en Capacitaciones, Canjes, Dependientes y Contenidos.'
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Configuración general"
        meta="Sistema · Solo Administrador"
        description="Parámetros globales de entrega de premios, reintentos de exámenes, vencimiento de puntos y canales de contacto."
      />

      <form
        onSubmit={handleSave}
        className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-6 shadow-sm space-y-6 max-w-3xl"
      >
        <div>
          <h3 className="font-display text-[24px] font-bold text-black mb-3">
            Reglas operativas del programa
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">
                Valor del punto (USD)
              </label>
              <input
                type="number"
                step={0.01}
                min={0.01}
                value={form.valorPuntoUsd}
                onChange={(e) => setForm({ ...form, valorPuntoUsd: Number(e.target.value) || 0.01 })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">
                Plazo de entrega (días)
              </label>
              <input
                type="number"
                min={1}
                value={form.plazoEntregaDias}
                onChange={(e) => setForm({ ...form, plazoEntregaDias: Number(e.target.value) || 1 })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">
                Reintentos de examen
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={form.reintentosExamen}
                onChange={(e) => setForm({ ...form, reintentosExamen: Number(e.target.value) || 1 })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">
                Vencimiento puntos (meses)
              </label>
              <input
                type="number"
                min={6}
                max={48}
                value={form.vencimientoPuntosMeses}
                onChange={(e) => setForm({ ...form, vencimientoPuntosMeses: Number(e.target.value) || 12 })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">
                Intentos fallidos antes del bloqueo
              </label>
              <input
                type="number"
                min={1}
                max={15}
                value={form.intentosFallidosBloqueo}
                onChange={(e) =>
                  setForm({ ...form, intentosFallidosBloqueo: Number(e.target.value) || 3 })
                }
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">
                Duración de sesión (min)
              </label>
              <input
                type="number"
                min={5}
                max={480}
                value={form.duracionSesionMin}
                onChange={(e) =>
                  setForm({ ...form, duracionSesionMin: Number(e.target.value) || 30 })
                }
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[13px] font-semibold text-black mb-1">
                Estados del canje (separados por coma)
              </label>
              <input
                value={estadosText}
                onChange={(e) => setEstadosText(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px]"
              />
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-[#C7C9C8]/50">
          <h3 className="font-display text-[24px] font-bold text-black mb-3">
            Datos oficiales de contacto
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Correo de soporte</label>
              <input
                type="email"
                value={form.correoSoporte}
                onChange={(e) => setForm({ ...form, correoSoporte: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Teléfono</label>
              <input
                value={form.telefonoSoporte}
                onChange={(e) => setForm({ ...form, telefonoSoporte: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">WhatsApp soporte</label>
              <input
                value={form.whatsappSoporte}
                onChange={(e) => setForm({ ...form, whatsappSoporte: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Horario de atención</label>
              <input
                value={form.horarioAtencion}
                onChange={(e) => setForm({ ...form, horarioAtencion: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[13px] font-semibold text-black mb-1">Dirección matriz</label>
              <input
                value={form.direccionMatriz}
                onChange={(e) => setForm({ ...form, direccionMatriz: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#C7C9C8]/50 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[14px] font-semibold text-black inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#55585E]" strokeWidth={1.75} />
            <span>Reiniciar demo</span>
          </button>
          <button
            type="submit"
            className="min-h-[44px] px-6 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" strokeWidth={1.75} />
            <span>Guardar configuración</span>
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          resetDemo();
        }}
        title="Reiniciar datos de demostración"
        description="Se restaurarán todos los registros de ejemplo (40 dependientes, 12 negocios, 40 garantías, 18 mantenimientos y 8 canjes). Los cambios locales actuales se perderán."
        confirmLabel="Reiniciar demo"
      />
    </div>
  );
}
