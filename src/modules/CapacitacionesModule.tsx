import { Award, GraduationCap, Plus, Video } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../store/AppContext';
import { Training } from '../types';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

export function CapacitacionesModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [certPreview, setCertPreview] = useState<Training | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    titulo: '',
    mes: 'Febrero 2027',
    duracionMin: 15,
    preguntas: 6,
    puntajeMinimo: 80,
    descripcion: '',
  });

  const togglePublish = (t: Training) => {
    if (!guardWrite('publicar o despublicar capacitaciones')) return;
    const next: Training['estado'] = t.estado === 'Publicada' ? 'Borrador' : 'Publicada';
    updateState((prev) => ({
      ...prev,
      trainings: prev.trainings.map((item) =>
        item.id === t.id ? { ...item, estado: next } : item
      ),
    }));
    addAudit('Capacitaciones', next === 'Publicada' ? 'Publicación' : 'A borrador', `${t.titulo} pasó a ${next}.`);
    showToast('exito', `Capacitación ${next.toLowerCase()}`, t.titulo);
  };

  const handleCreate = () => {
    if (!form.titulo.trim()) return;
    const nueva: Training = {
      id: `cap-${Date.now()}`,
      titulo: form.titulo.trim(),
      mes: form.mes,
      duracionMin: Number(form.duracionMin) || 15,
      videoUrl: 'https://video-demo.baterias-ecuador.ec/nuevo-modulo',
      preguntas: Number(form.preguntas) || 6,
      puntajeMinimo: Number(form.puntajeMinimo) || 80,
      aprobados: 0,
      inscritos: 0,
      estado: 'Borrador',
      certificadoActivo: true,
      descripcion: form.descripcion.trim() || 'Módulo técnico mensual de actualización.',
    };
    updateState((prev) => ({ ...prev, trainings: [nueva, ...prev.trainings] }));
    addAudit('Capacitaciones', 'Alta', `Creado módulo "${nueva.titulo}" (${nueva.mes}).`);
    showToast('exito', 'Capacitación creada', 'Disponible en borrador para revisión.');
    setCreateOpen(false);
    setForm({ titulo: '', mes: 'Febrero 2027', duracionMin: 15, preguntas: 6, puntajeMinimo: 80, descripcion: '' });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Capacitaciones mensuales"
        meta={`Programa de puntos · Máx. ${state.settings.reintentosExamen} reintentos (desde Configuración)`}
        description="Videos técnicos, exámenes mensuales y certificados digitales. Las capacitaciones no otorgan puntos."
        actions={
          <button
            type="button"
            onClick={() => {
              if (!guardWrite('crear una capacitación')) return;
              setCreateOpen(true);
            }}
            className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={1.75} />
            <span>Nueva capacitación</span>
          </button>
        }
      />

      <div className="bg-black text-white rounded-[14px] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2.5 text-[14px]">
          <GraduationCap className="w-5 h-5 text-[#FDB71A] shrink-0" strokeWidth={1.75} />
          <span className="font-semibold">Regla del programa:</span>
          <span className="text-white/85">Los exámenes aprobados emiten certificado digital y no suman puntos.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {state.trainings.map((t) => {
          const pct = t.inscritos > 0 ? Math.round((t.aprobados / t.inscritos) * 100) : 0;
          return (
            <article
              key={t.id}
              className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-bold text-[#55585E]">{t.mes}</span>
                  <StatusLabel label={t.estado} />
                </div>
                <h3 className="font-display text-[24px] font-bold text-black leading-tight mt-2">
                  {t.titulo}
                </h3>
                <p className="text-[14px] text-[#55585E] mt-1.5">{t.descripcion}</p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-black mt-4 pt-3 border-t border-[#C7C9C8]/50">
                  <span className="inline-flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-[#E30613]" strokeWidth={1.75} />
                    {t.duracionMin} min
                  </span>
                  <span>{t.preguntas} preguntas</span>
                  <span>Mínimo {t.puntajeMinimo} %</span>
                  <span>{t.certificadoActivo ? 'Con certificado' : 'Sin certificado'}</span>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-[12px] font-semibold mb-1 tabular-nums">
                    <span className="text-[#55585E]">Participantes aprobados</span>
                    <span className="text-black">
                      {t.aprobados} / {t.inscritos} ({pct} %)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F4F5F7] overflow-hidden">
                    <div className="h-full bg-[#FDB71A] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#C7C9C8]/50">
                <button
                  type="button"
                  onClick={() => setCertPreview(t)}
                  className="min-h-[40px] px-3.5 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold text-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Award className="w-4 h-4" strokeWidth={1.75} />
                  <span>Ver certificado</span>
                </button>
                {t.estado !== 'Archivada' && (
                  <button
                    type="button"
                    onClick={() => togglePublish(t)}
                    className={`min-h-[40px] px-4 rounded-[8px] text-[13px] font-semibold cursor-pointer ${
                      t.estado === 'Publicada'
                        ? 'bg-black text-white hover:bg-[#1C1C20]'
                        : 'bg-[#FDB71A] text-black hover:bg-[#e5a616]'
                    }`}
                  >
                    {t.estado === 'Publicada' ? 'Pasar a borrador' : 'Publicar módulo'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Vista previa de certificado */}
      <Modal
        open={Boolean(certPreview)}
        onClose={() => setCertPreview(null)}
        title="Vista previa de certificado digital"
        subtitle="Se emite automáticamente al aprobar el examen mensual."
        size="md"
      >
        {certPreview && (
          <div className="border-2 border-black rounded-[12px] p-6 sm:p-8 text-center be-stripe-pattern-yellow bg-white">
            <p className="text-[12px] font-bold tracking-widest uppercase text-[#55585E]">
              Club de la Energía · Certificado de aprobación
            </p>
            <h4 className="font-display text-[32px] font-extrabold text-black mt-3 leading-tight">
              Nombre del Participante
            </h4>
            <p className="text-[14px] text-[#55585E] mt-3 max-w-md mx-auto">
              Completó y aprobó satisfactoriamente el módulo mensual de capacitación técnica:
            </p>
            <p className="font-display text-[24px] font-bold text-[#E30613] mt-2 leading-tight">
              {certPreview.titulo}
            </p>
            <p className="text-[13px] text-black font-semibold mt-5 tabular-nums">
              {certPreview.mes} · Duración {certPreview.duracionMin} min · Puntaje mínimo {certPreview.puntajeMinimo} %
            </p>
          </div>
        )}
      </Modal>

      {/* Modal nueva capacitación */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Nueva capacitación mensual"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleCreate}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              Crear borrador
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Título del módulo</label>
            <input
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Mes</label>
              <input
                value={form.mes}
                onChange={(e) => setForm({ ...form, mes: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Duración (min)</label>
              <input
                type="number"
                value={form.duracionMin}
                onChange={(e) => setForm({ ...form, duracionMin: Number(e.target.value) })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Puntaje mín. (%)</label>
              <input
                type="number"
                value={form.puntajeMinimo}
                onChange={(e) => setForm({ ...form, puntajeMinimo: Number(e.target.value) })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Descripción</label>
            <textarea
              rows={3}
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
