import { Award, Edit3, Plus, Save } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { formatNumber } from '../constants';
import { validatePointAdjustment } from '../domain/participants';
import { useApp } from '../store/AppContext';
import { BatteryPointRule, PointCategory } from '../types';

export function PuntosModule() {
  const { state, updateState, addAudit, showToast, guardWrite, usuarioActual } = useApp();
  const [editingRule, setEditingRule] = useState<BatteryPointRule | null>(null);
  const [rulePuntos, setRulePuntos] = useState(10);
  const [ruleFactor, setRuleFactor] = useState(1);

  const [editingCat, setEditingCat] = useState<PointCategory | null>(null);
  const [catLimite, setCatLimite] = useState<string>('');
  const [catDesc, setCatDesc] = useState('');

  const [adjOpen, setAdjOpen] = useState(false);
  const [adjCedula, setAdjCedula] = useState(state.dependents[0]?.cedula ?? '');
  const [adjDepId, setAdjDepId] = useState(state.dependents[0]?.id ?? 'dep-01');
  const [adjPuntos, setAdjPuntos] = useState(100);
  const [adjMotivo, setAdjMotivo] = useState('');
  const [adjError, setAdjError] = useState('');
  const [fechaVenc, setFechaVenc] = useState(state.settings.fechaVencimientoPuntos);
  const [fechaReinicio, setFechaReinicio] = useState(state.settings.fechaReinicioMetas);

  const saveCycleDates = () => {
    if (!guardWrite('editar fechas de vigencia y reinicio')) return;
    const prevVenc = state.settings.fechaVencimientoPuntos;
    const prevReinicio = state.settings.fechaReinicioMetas;
    updateState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        fechaVencimientoPuntos: fechaVenc,
        fechaReinicioMetas: fechaReinicio,
      },
    }));
    addAudit(
      'Puntos y categorías',
      'Fechas de ciclo',
      `Vencimiento puntos: ${prevVenc} -> ${fechaVenc}; Reinicio de metas: ${prevReinicio} -> ${fechaReinicio}.`
    );
    showToast('exito', 'Fechas actualizadas', 'El cambio aplica desde la siguiente activación.');
  };

  const selectedAdjDep =
    state.dependents.find((d) => d.cedula === adjCedula.trim()) ??
    state.dependents.find((d) => d.id === adjDepId);

  const openRule = (r: BatteryPointRule) => {
    if (!guardWrite('editar puntos por batería')) return;
    setEditingRule(r);
    setRulePuntos(r.puntosBase);
    setRuleFactor(r.factor);
  };

  const saveRule = () => {
    if (!editingRule) return;
    const base = Math.max(0, Number(rulePuntos) || 0);
    const factor = Math.max(0.5, Number(ruleFactor) || 1);
    updateState((prev) => ({
      ...prev,
      batteryRules: prev.batteryRules.map((b) =>
        b.codigo === editingRule.codigo
          ? { ...b, puntosBase: base, factor, actualizadoEn: '2026-12-21' }
          : b
      ),
    }));
    addAudit(
      'Puntos y categorías',
      'Edición regla batería',
      `${editingRule.codigo}: base ${base} pts, factor ${factor}x (${Math.round(base * factor)} pts finales).`
    );
    showToast('exito', `Regla ${editingRule.codigo} actualizada`, `Valor final: ${Math.round(base * factor)} pts.`);
    setEditingRule(null);
  };

  const openCat = (c: PointCategory) => {
    if (!guardWrite('editar rangos de categoría')) return;
    setEditingCat(c);
    setCatLimite(c.limiteSuperior === null ? '' : String(c.limiteSuperior));
    setCatDesc(c.descripcion);
  };

  const saveCat = () => {
    if (!editingCat) return;
    const parsed = catLimite.trim() === '' ? null : Math.max(100, Number(catLimite) || 0);
    updateState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === editingCat.id ? { ...c, limiteSuperior: parsed, descripcion: catDesc.trim() } : c
      ),
    }));
    addAudit(
      'Puntos y categorías',
      'Edición categoría',
      `${editingCat.nombre} actualizada (tope: ${parsed === null ? 'Sin tope' : formatNumber(parsed)} pts).`
    );
    showToast('exito', 'Categoría actualizada', editingCat.nombre);
    setEditingCat(null);
  };

  const submitAdjustment = () => {
    const dep = selectedAdjDep;
    if (!dep) {
      setAdjError('No se encontró un participante con esa cédula.');
      return;
    }
    const pts = Number(adjPuntos);
    const check = validatePointAdjustment(dep, pts, adjMotivo);
    if (!check.ok || check.nextSaldo === undefined || check.nextPeriodo === undefined) {
      setAdjError(check.error ?? 'Ajuste inválido.');
      return;
    }

    const prevSaldo = dep.saldo;
    const nuevoAjuste = {
      id: `aju-${Date.now()}`,
      fecha: '2026-12-21',
      dependienteId: dep.id,
      dependienteNombre: dep.nombre,
      puntos: pts,
      motivo: adjMotivo.trim(),
      usuario: usuarioActual,
    };

    updateState((prev) => ({
      ...prev,
      dependents: prev.dependents.map((d) =>
        d.id === dep.id
          ? { ...d, saldo: check.nextSaldo!, puntosPeriodo: check.nextPeriodo! }
          : d
      ),
      adjustments: [nuevoAjuste, ...prev.adjustments],
    }));

    addAudit(
      'Puntos y categorías',
      'Ajuste manual',
      `${dep.nombre} (${dep.cedula}): ${pts > 0 ? '+' : ''}${pts} pts (saldo previo ${prevSaldo} -> nuevo ${check.nextSaldo}). Motivo: ${adjMotivo.trim()}`
    );
    showToast(
      'exito',
      'Ajuste manual registrado',
      `${pts > 0 ? '+' : ''}${pts} pts aplicados a ${dep.nombre}.`
    );
    setAdjMotivo('');
    setAdjPuntos(100);
    setAdjError('');
    setAdjOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Puntos y categorías"
        meta="Programa de puntos"
        description="Configuración de puntos base y factor por tipo de batería, rangos de categorías del Club y ajustes manuales con respaldo."
        actions={
          <button
            type="button"
            onClick={() => {
              if (!guardWrite('aplicar un ajuste manual')) return;
              setAdjError('');
              setAdjOpen(true);
            }}
            className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={1.75} />
            <span>Nuevo ajuste manual</span>
          </button>
        }
      />

      {/* Puntos por batería */}
      <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            <div>
              <label className="block text-[12px] font-semibold text-[#55585E] mb-1">
                Fecha de vencimiento de puntos
              </label>
              <input
                type="date"
                value={fechaVenc}
                onChange={(e) => setFechaVenc(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#55585E] mb-1">
                Fecha de reinicio de metas
              </label>
              <input
                type="date"
                value={fechaReinicio}
                onChange={(e) => setFechaReinicio(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={saveCycleDates}
            className="min-h-[42px] px-4 rounded-[8px] bg-black hover:bg-[#1C1C20] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4 text-[#FDB71A]" strokeWidth={1.75} />
            <span>Guardar fechas</span>
          </button>
        </div>
        <p className="text-[12px] text-[#55585E] mt-2">
          Aviso: cualquier cambio de parámetros en puntos o fechas aplica desde la siguiente activación.
        </p>
      </section>

      <section
        data-tour="puntos-baterias"
        className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#C7C9C8]/60 flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-[24px] font-bold text-black leading-tight">
              Puntos por tipo de batería
            </h3>
            <p className="text-[13px] text-[#55585E]">
              Los valores editados aplican a las nuevas garantías registradas en el sistema.
            </p>
          </div>
          <Award className="w-5 h-5 text-[#B45309] shrink-0" strokeWidth={1.75} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:gap-px bg-[#C7C9C8]/40">
          {state.batteryRules.map((rule) => (
            <div key={rule.codigo} className="bg-white p-4 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-display text-[24px] font-extrabold text-black leading-none">
                    {rule.codigo}
                  </span>
                  <p className="text-[13px] text-[#55585E] mt-0.5">{rule.nombre}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openRule(rule)}
                  aria-label={`Editar ${rule.codigo}`}
                  className="w-9 h-9 rounded-[8px] border border-[#C7C9C8]/80 hover:bg-[#F4F5F7] flex items-center justify-center text-black cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
              <div className="flex items-end justify-between border-t border-[#C7C9C8]/40 pt-2.5">
                <div className="text-[12px] text-[#55585E] tabular-nums">
                  <p>Base: {rule.puntosBase} pts</p>
                  <p>Factor: {rule.factor}x</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-[#55585E] font-semibold">Total</p>
                  <p className="font-display text-[30px] font-extrabold text-[#E30613] leading-none tabular-nums">
                    {Math.round(rule.puntosBase * rule.factor)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rangos de categorías */}
      <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[#C7C9C8]/60">
          <h3 className="font-display text-[24px] font-bold text-black leading-tight">
            Rangos de categorías del Club
          </h3>
          <p className="text-[13px] text-[#55585E]">
            Escala progresiva según puntos acumulados del participante.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                <th className="px-5 py-3">Categoría</th>
                <th className="px-5 py-3">Descripción</th>
                <th className="px-5 py-3 text-right">Límite superior</th>
                <th className="px-5 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/50 text-[14px]">
              {state.categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#F4F5F7]/60">
                  <td className="px-5 py-3 font-bold text-black">{cat.nombre}</td>
                  <td className="px-5 py-3 text-[#55585E]">{cat.descripcion}</td>
                  <td className="px-5 py-3 text-right font-bold tabular-nums text-black whitespace-nowrap">
                    {cat.limiteSuperior === null ? 'Sin tope' : `Hasta ${formatNumber(cat.limiteSuperior)} pts`}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openCat(cat)}
                      className="min-h-[36px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold text-black inline-flex items-center gap-1.5 cursor-pointer"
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
      </section>

      {/* Ajustes manuales recientes */}
      <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[#C7C9C8]/60">
          <h3 className="font-display text-[24px] font-bold text-black leading-tight">
            Historial de ajustes manuales
          </h3>
          <p className="text-[13px] text-[#55585E]">
            Todo ajuste manual exige motivo y queda registrado en Auditoría.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                <th className="px-5 py-3">Fecha</th>
                <th className="px-5 py-3">Participante</th>
                <th className="px-5 py-3 text-right">Puntos</th>
                <th className="px-5 py-3">Motivo</th>
                <th className="px-5 py-3">Responsable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/50 text-[14px]">
              {state.adjustments.map((a) => (
                <tr key={a.id}>
                  <td className="px-5 py-3 tabular-nums text-[#55585E] whitespace-nowrap">{a.fecha}</td>
                  <td className="px-5 py-3 font-semibold text-black whitespace-nowrap">{a.dependienteNombre}</td>
                  <td
                    className={`px-5 py-3 text-right font-bold tabular-nums whitespace-nowrap ${
                      a.puntos >= 0 ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {a.puntos > 0 ? `+${formatNumber(a.puntos)}` : formatNumber(a.puntos)}
                  </td>
                  <td className="px-5 py-3 text-[#55585E]">{a.motivo}</td>
                  <td className="px-5 py-3 text-black whitespace-nowrap">{a.usuario}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal editar regla batería */}
      <Modal
        open={Boolean(editingRule)}
        onClose={() => setEditingRule(null)}
        title={`Editar regla · ${editingRule?.codigo ?? ''}`}
        subtitle={editingRule?.nombre}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingRule(null)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={saveRule}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" strokeWidth={1.75} />
              <span>Guardar</span>
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Puntos base</label>
            <input
              type="number"
              min={0}
              value={rulePuntos}
              onChange={(e) => setRulePuntos(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Factor multiplicador</label>
            <input
              type="number"
              step={0.1}
              min={0.5}
              value={ruleFactor}
              onChange={(e) => setRuleFactor(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
            />
          </div>
          <div className="p-3 rounded-[8px] bg-[#FDB71A]/20 text-black text-[14px] font-semibold tabular-nums">
            Puntos acreditados por garantía: {Math.round(rulePuntos * ruleFactor)} pts
          </div>
          <p className="text-[12px] font-semibold text-[#55585E]">
            Este cambio aplica desde la siguiente activación (no modifica puntos ya acreditados).
          </p>
        </div>
      </Modal>

      {/* Modal editar categoría */}
      <Modal
        open={Boolean(editingCat)}
        onClose={() => setEditingCat(null)}
        title={`Editar categoría · ${editingCat?.nombre ?? ''}`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingCat(null)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={saveCat}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              Guardar
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">
              Límite superior (dejar vacío para sin tope)
            </label>
            <input
              type="number"
              value={catLimite}
              onChange={(e) => setCatLimite(e.target.value)}
              placeholder="Sin tope"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Descripción</label>
            <textarea
              rows={3}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
            />
          </div>
        </div>
      </Modal>

      {/* Modal ajuste manual */}
      <Modal
        open={adjOpen}
        onClose={() => setAdjOpen(false)}
        title="Aplicar ajuste manual de puntos"
        subtitle="Usa valores positivos para acreditar o negativos para descontar."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAdjOpen(false)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={
                !adjMotivo.trim() ||
                !selectedAdjDep ||
                !Number(adjPuntos) ||
                selectedAdjDep.saldo + Number(adjPuntos) < 0
              }
              onClick={submitAdjustment}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] disabled:opacity-40 text-white text-[16px] font-semibold cursor-pointer disabled:cursor-not-allowed"
            >
              Aplicar ajuste
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">
              Buscar por cédula
            </label>
            <input
              value={adjCedula}
              onChange={(e) => {
                const val = e.target.value;
                setAdjCedula(val);
                const match = state.dependents.find((d) => d.cedula === val.trim());
                if (match) setAdjDepId(match.id);
              }}
              placeholder="Ej.: 9900001000"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Participante</label>
            <select
              value={selectedAdjDep?.id ?? adjDepId}
              onChange={(e) => {
                setAdjDepId(e.target.value);
                const match = state.dependents.find((d) => d.id === e.target.value);
                if (match) setAdjCedula(match.cedula);
              }}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[16px]"
            >
              {state.dependents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.cedula} · {d.nombre} (Saldo: {formatNumber(d.saldo)} pts)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Puntos (+ / -)</label>
            <input
              type="number"
              value={adjPuntos}
              onChange={(e) => setAdjPuntos(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
            />
            {selectedAdjDep && selectedAdjDep.saldo + Number(adjPuntos) < 0 && (
              <p className="text-[12px] font-semibold text-[#B91C1C] mt-1">
                El saldo no puede quedar negativo (saldo actual: {formatNumber(selectedAdjDep.saldo)} pts).
              </p>
            )}
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Motivo obligatorio</label>
            <textarea
              rows={3}
              value={adjMotivo}
              onChange={(e) => setAdjMotivo(e.target.value)}
              placeholder="Ej.: Reconocimiento por error de lectura en lote..."
              className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
            />
          </div>
          {adjError && <p className="text-[13px] font-semibold text-[#B91C1C]">{adjError}</p>}
        </div>
      </Modal>
    </div>
  );
}
