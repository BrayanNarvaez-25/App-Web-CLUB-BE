import { Edit3, PauseCircle, PlayCircle, Plus, Star } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../store/AppContext';
import { Accelerator } from '../types';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

export function AceleradoresModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Accelerator | null>(null);
  const [form, setForm] = useState<Omit<Accelerator, 'id'>>({
    nombre: '',
    condicion: '',
    dirigidoA: 'Todos los participantes',
    multiplicador: 2.0,
    vigenciaInicio: '2026-12-22',
    vigenciaFin: '2027-01-31',
    estado: 'Programado',
    destacado: false,
  });
  const [audienceMode, setAudienceMode] = useState<'todos' | 'tipo' | 'perfil' | 'nivel' | 'cedula'>('todos');
  const [audienceValue, setAudienceValue] = useState('');
  const [error, setError] = useState('');

  const computeReach = (mode: typeof audienceMode, value: string): number => {
    const activeDeps = state.dependents.filter((d) => d.estado === 'Activo');
    if (mode === 'todos') return activeDeps.length;
    if (mode === 'tipo') return activeDeps.filter((d) => d.tipo === value).length;
    if (mode === 'perfil') return activeDeps.filter((d) => d.perfilId === value).length;
    if (mode === 'nivel') {
      const bizIds = new Set(state.businesses.filter((b) => b.nivelId === value).map((b) => b.id));
      return activeDeps.filter((d) => bizIds.has(d.negocioId)).length;
    }
    const cedulas = value
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    return activeDeps.filter((d) => cedulas.includes(d.cedula)).length;
  };

  const estimatedReach = computeReach(audienceMode, audienceValue);

  const openCreate = () => {
    if (!guardWrite('crear un acelerador')) return;
    setEditing(null);
    setForm({
      nombre: '',
      condicion: '',
      dirigidoA: 'Dependientes y Subdistribuidores',
      multiplicador: 2.0,
      vigenciaInicio: '2026-12-22',
      vigenciaFin: '2027-01-31',
      estado: 'Programado',
      destacado: false,
    });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (acc: Accelerator) => {
    if (!guardWrite('editar un acelerador')) return;
    setEditing(acc);
    setForm({
      nombre: acc.nombre,
      condicion: acc.condicion,
      dirigidoA: acc.dirigidoA,
      multiplicador: acc.multiplicador,
      vigenciaInicio: acc.vigenciaInicio,
      vigenciaFin: acc.vigenciaFin,
      estado: acc.estado,
      destacado: acc.destacado,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.nombre.trim() || !form.condicion.trim()) {
      setError('Ingresa el nombre y la condición del acelerador.');
      return;
    }
    if (editing) {
      updateState((prev) => ({
        ...prev,
        accelerators: prev.accelerators.map((a) =>
          a.id === editing.id ? { ...form, id: editing.id } : a
        ),
      }));
      addAudit('Aceleradores', 'Edición', `Actualizado "${form.nombre}" (${form.multiplicador}x).`);
      showToast('exito', 'Acelerador actualizado', form.nombre);
    } else {
      const nuevo: Accelerator = { ...form, id: `ace-${Date.now()}` };
      updateState((prev) => ({ ...prev, accelerators: [nuevo, ...prev.accelerators] }));
      addAudit('Aceleradores', 'Alta', `Creado acelerador "${nuevo.nombre}" (${nuevo.multiplicador}x).`);
      showToast('exito', 'Acelerador creado', nuevo.nombre);
    }
    setModalOpen(false);
  };

  const toggleEstado = (acc: Accelerator) => {
    if (!guardWrite('cambiar el estado del acelerador')) return;
    const next = acc.estado === 'Activo' ? 'Pausado' : 'Activo';
    updateState((prev) => ({
      ...prev,
      accelerators: prev.accelerators.map((a) =>
        a.id === acc.id ? { ...a, estado: next } : a
      ),
    }));
    addAudit('Aceleradores', next === 'Activo' ? 'Activación' : 'Pausa', `${acc.nombre} ahora está ${next}.`);
    showToast('info', `Acelerador ${next.toLowerCase()}`, acc.nombre);
  };

  const toggleDestacado = (acc: Accelerator) => {
    if (!guardWrite('destacar un acelerador')) return;
    updateState((prev) => ({
      ...prev,
      accelerators: prev.accelerators.map((a) =>
        a.id === acc.id ? { ...a, destacado: !a.destacado } : a
      ),
    }));
    addAudit('Aceleradores', 'Destacado', `${acc.nombre} marcado como ${!acc.destacado ? 'destacado' : 'normal'}.`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Aceleradores de puntos"
        meta={`Programa de puntos · ${state.accelerators.length} campañas`}
        description="Multiplicadores temporales para impulsar líneas estratégicas, zonas geográficas o segmentos específicos."
        actions={
          <button
            type="button"
            data-tour="btn-nuevo-acelerador"
            onClick={openCreate}
            className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={1.75} />
            <span>Nuevo acelerador</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {state.accelerators.map((acc) => (
          <article
            key={acc.id}
            className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <StatusLabel label={acc.estado} />
                <span className="font-display text-[28px] font-extrabold text-black bg-[#FDB71A] px-2.5 py-0.5 rounded-[8px] leading-tight tabular-nums">
                  {acc.multiplicador}x
                </span>
              </div>
              <h3 className="font-display text-[24px] font-bold text-black leading-tight mt-3">
                {acc.nombre}
              </h3>
              <p className="text-[14px] text-[#55585E] mt-1.5 leading-relaxed">{acc.condicion}</p>

              <dl className="mt-4 pt-3 border-t border-[#C7C9C8]/50 space-y-1 text-[13px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#55585E]">Dirigido a:</dt>
                  <dd className="font-semibold text-black text-right">{acc.dirigidoA}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#55585E]">Vigencia:</dt>
                  <dd className="font-medium text-black tabular-nums">
                    {acc.vigenciaInicio} al {acc.vigenciaFin}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#C7C9C8]/50">
              <button
                type="button"
                onClick={() => toggleDestacado(acc)}
                className={`min-h-[38px] px-3 rounded-[8px] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  acc.destacado
                    ? 'bg-[#FDB71A] text-black'
                    : 'border border-[#C7C9C8] bg-white text-[#55585E] hover:text-black'
                }`}
              >
                <Star className="w-4 h-4" strokeWidth={1.75} fill={acc.destacado ? 'currentColor' : 'none'} />
                <span>{acc.destacado ? 'Destacado' : 'Destacar'}</span>
              </button>
              <div className="flex items-center gap-1.5">
                {acc.estado !== 'Finalizado' && (
                  <button
                    type="button"
                    onClick={() => toggleEstado(acc)}
                    title={acc.estado === 'Activo' ? 'Pausar' : 'Activar'}
                    className="w-9 h-9 rounded-[8px] border border-[#C7C9C8] hover:bg-[#F4F5F7] flex items-center justify-center text-black cursor-pointer"
                  >
                    {acc.estado === 'Activo' ? (
                      <PauseCircle className="w-4 h-4" strokeWidth={1.75} />
                    ) : (
                      <PlayCircle className="w-4 h-4" strokeWidth={1.75} />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openEdit(acc)}
                  title="Editar"
                  className="w-9 h-9 rounded-[8px] border border-[#C7C9C8] hover:bg-[#F4F5F7] flex items-center justify-center text-black cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar acelerador' : 'Nuevo acelerador'}
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              Guardar
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Nombre</label>
            <input
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej.: Bono Línea EFB Verano"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Condición</label>
            <textarea
              rows={2}
              value={form.condicion}
              onChange={(e) => setForm({ ...form, condicion: e.target.value })}
              placeholder="Describe cómo se activa el multiplicador..."
              className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Segmentación de público</label>
              <select
                value={audienceMode}
                onChange={(e) => {
                  const mode = e.target.value as typeof audienceMode;
                  setAudienceMode(mode);
                  if (mode === 'todos') {
                    setAudienceValue('');
                    setForm({ ...form, dirigidoA: 'Todos los participantes activos' });
                  } else if (mode === 'tipo') {
                    setAudienceValue('Dependiente');
                    setForm({ ...form, dirigidoA: 'Tipo: Dependiente' });
                  } else if (mode === 'perfil') {
                    const first = state.profiles[0];
                    setAudienceValue(first?.id ?? '');
                    setForm({ ...form, dirigidoA: `Perfil: ${first?.nombre ?? ''}` });
                  } else if (mode === 'nivel') {
                    setAudienceValue('oro');
                    setForm({ ...form, dirigidoA: 'Nivel: Oro' });
                  } else {
                    setAudienceValue('');
                    setForm({ ...form, dirigidoA: 'Por cédula específica' });
                  }
                }}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
              >
                <option value="todos">Todos los participantes</option>
                <option value="tipo">Por tipo</option>
                <option value="perfil">Por perfil</option>
                <option value="nivel">Por nivel</option>
                <option value="cedula">Por cédula(s)</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Valor de público</label>
              {audienceMode === 'todos' && (
                <input
                  value={form.dirigidoA}
                  onChange={(e) => setForm({ ...form, dirigidoA: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px]"
                />
              )}
              {audienceMode === 'tipo' && (
                <select
                  value={audienceValue}
                  onChange={(e) => {
                    setAudienceValue(e.target.value);
                    setForm({ ...form, dirigidoA: `Tipo: ${e.target.value}` });
                  }}
                  className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
                >
                  <option value="Dependiente">Dependiente</option>
                  <option value="Subdistribuidor">Subdistribuidor</option>
                </select>
              )}
              {audienceMode === 'perfil' && (
                <select
                  value={audienceValue}
                  onChange={(e) => {
                    setAudienceValue(e.target.value);
                    const p = state.profiles.find((item) => item.id === e.target.value);
                    setForm({ ...form, dirigidoA: `Perfil: ${p?.nombre ?? e.target.value}` });
                  }}
                  className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
                >
                  {state.profiles.map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              )}
              {audienceMode === 'nivel' && (
                <select
                  value={audienceValue}
                  onChange={(e) => {
                    setAudienceValue(e.target.value);
                    const l = state.levels.find((item) => item.nivelId === e.target.value);
                    setForm({ ...form, dirigidoA: `Nivel: ${l?.nombre ?? e.target.value}` });
                  }}
                  className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
                >
                  {state.levels.map((l) => (
                    <option key={l.nivelId} value={l.nivelId}>{l.nombre}</option>
                  ))}
                </select>
              )}
              {audienceMode === 'cedula' && (
                <input
                  value={audienceValue}
                  onChange={(e) => {
                    setAudienceValue(e.target.value);
                    setForm({ ...form, dirigidoA: `Cédulas: ${e.target.value}` });
                  }}
                  placeholder="9900001000, 9900001001"
                  className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px] tabular-nums"
                />
              )}
            </div>
            <div className="sm:col-span-2 p-3 rounded-[10px] bg-[#FDB71A]/20 text-black text-[13px] font-semibold">
              Alcance estimado en tiempo real: <span className="tabular-nums font-extrabold">{estimatedReach}</span> participantes activos.
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Multiplicador</label>
              <input
                type="number"
                step={0.25}
                min={1.1}
                value={form.multiplicador}
                onChange={(e) => setForm({ ...form, multiplicador: Number(e.target.value) })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Fecha inicio</label>
              <input
                type="date"
                value={form.vigenciaInicio}
                onChange={(e) => setForm({ ...form, vigenciaInicio: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Fecha fin</label>
              <input
                type="date"
                value={form.vigenciaFin}
                onChange={(e) => setForm({ ...form, vigenciaFin: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Estado</label>
              <select
                value={form.estado}
                onChange={(e) => setForm({ ...form, estado: e.target.value as Accelerator['estado'] })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[16px]"
              >
                <option value="Programado">Programado</option>
                <option value="Activo">Activo</option>
                <option value="Pausado">Pausado</option>
                <option value="Finalizado">Finalizado</option>
              </select>
            </div>
            <label className="flex items-center gap-2.5 pt-6 cursor-pointer">
              <input
                type="checkbox"
                checked={form.destacado}
                onChange={(e) => setForm({ ...form, destacado: e.target.checked })}
                className="w-4 h-4 accent-[#E30613]"
              />
              <span className="text-[14px] font-semibold text-black">Mostrar como destacado</span>
            </label>
          </div>
          {error && <p className="text-[13px] font-semibold text-[#B91C1C]">{error}</p>}
        </div>
      </Modal>
    </div>
  );
}
