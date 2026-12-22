import { Plus, Send } from 'lucide-react';
import { useState } from 'react';
import { AutomatedEventsTab } from '../components/communications/AutomatedEventsTab';
import { ConsentOptOutTab } from '../components/communications/ConsentOptOutTab';
import { DeliveryTrackingTab } from '../components/communications/DeliveryTrackingTab';
import { TemplatesPreviewTab } from '../components/communications/TemplatesPreviewTab';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';
import { formatNumber } from '../constants';
import { useApp } from '../store/AppContext';
import { AutomatedMessage, Campaign } from '../types';

const CAMPAIGN_EVENTS = [
  'Activación',
  'Mantenimiento',
  'Reconocimiento',
  'Primer ingreso',
  'Canje',
  'Cambio de estado de pedido',
  'Cumpleaños',
  'Próximo mantenimiento',
];

type CommsTab = 'campanas' | 'eventos' | 'plantillas' | 'seguimiento' | 'consentimiento';

export function ComunicacionesModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [tab, setTab] = useState<CommsTab>('campanas');
  const [form, setForm] = useState({
    nombre: '',
    canal: 'Correo' as Campaign['canal'],
    evento: CAMPAIGN_EVENTS[0],
    plantilla: 'Activación con arte promocional',
    asunto: '',
    modoEnvio: 'Inmediato' as NonNullable<Campaign['modoEnvio']>,
    limiteFrecuencia: 'Máx. 2 por semana',
    reintentos: 2,
  });

  const optedInCount = state.dependents.filter((d) => d.aceptaComunicaciones).length;
  const optedOutList = state.dependents.filter((d) => !d.aceptaComunicaciones);

  const handleCreate = () => {
    if (!form.nombre.trim() || !form.asunto.trim()) return;
    const nueva: Campaign = {
      id: `cmp-${Date.now()}`,
      nombre: form.nombre.trim(),
      canal: form.canal,
      evento: form.evento,
      plantilla: form.plantilla,
      asunto: form.asunto.trim(),
      estado: form.modoEnvio === 'Programado' ? 'Programada' : 'Borrador',
      fecha: '2026-12-22',
      enviados: 0,
      abiertos: 0,
      clics: 0,
      bajas: 0,
      modoEnvio: form.modoEnvio,
      limiteFrecuencia: form.limiteFrecuencia,
      reintentos: form.reintentos,
    };
    updateState((prev) => ({ ...prev, campaigns: [nueva, ...prev.campaigns] }));
    addAudit(
      'Comunicaciones',
      'Alta campaña',
      `Creada campaña ${nueva.canal} por evento "${nueva.evento}": "${nueva.nombre}" (${nueva.modoEnvio}, reintentos: ${nueva.reintentos}).`
    );
    showToast('exito', 'Campaña guardada', nueva.nombre);
    setModalOpen(false);
    setForm({
      nombre: '',
      canal: 'Correo',
      evento: CAMPAIGN_EVENTS[0],
      plantilla: 'Activación con arte promocional',
      asunto: '',
      modoEnvio: 'Inmediato',
      limiteFrecuencia: 'Máx. 2 por semana',
      reintentos: 2,
    });
  };

  const handleSendNow = (c: Campaign) => {
    if (!guardWrite('enviar una campaña')) return;
    const prevState = c.estado;
    updateState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((item) =>
        item.id === c.id
          ? {
              ...item,
              estado: 'Enviada',
              fecha: '2026-12-22',
              enviados: optedInCount,
              abiertos: Math.round(optedInCount * 0.78),
              clics: Math.round(optedInCount * 0.42),
            }
          : item
      ),
    }));
    addAudit(
      'Comunicaciones',
      'Envío de campaña',
      `"${c.nombre}" (${c.canal}): estado previo "${prevState}" -> nuevo "Enviada" a ${optedInCount} contactos autorizados.`
    );
    showToast('exito', 'Campaña enviada', `${optedInCount} envíos procesados por ${c.canal}.`);
  };

  const toggleAutomatedMessage = (msg: AutomatedMessage) => {
    if (!guardWrite('activar o desactivar mensajes automáticos')) return;
    const next = !msg.activo;
    updateState((prev) => ({
      ...prev,
      automatedMessages: prev.automatedMessages.map((m) =>
        m.id === msg.id ? { ...m, activo: next } : m
      ),
    }));
    addAudit(
      'Comunicaciones',
      'Mensaje automático',
      `"${msg.nombre}": estado previo ${msg.activo ? 'Activo' : 'Inactivo'} -> nuevo ${next ? 'Activo' : 'Inactivo'}.`
    );
    showToast('info', `${msg.nombre}: ${next ? 'Activo' : 'Inactivo'}`);
  };

  const tabs: { id: CommsTab; label: string }[] = [
    { id: 'campanas', label: `Campañas (${state.campaigns.length})` },
    { id: 'eventos', label: `Eventos (${state.automatedMessages.length})` },
    { id: 'plantillas', label: 'Plantillas' },
    { id: 'seguimiento', label: 'Seguimiento' },
    { id: 'consentimiento', label: `Consentimiento y baja (${optedOutList.length})` },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Comunicaciones multicanal"
        meta={`Comunicación · ${optedInCount} contactos autorizados`}
        description="Campañas por evento, mensajes automáticos, plantillas multimedia, seguimiento de entregas y control de consentimiento."
        actions={
          <button
            type="button"
            data-tour="btn-nueva-campana"
            onClick={() => {
              if (!guardWrite('crear una campaña')) return;
              setModalOpen(true);
            }}
            className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={1.75} />
            <span>Nueva campaña</span>
          </button>
        }
      />

      <div className="flex flex-wrap gap-2 border-b border-[#C7C9C8]/70 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[40px] px-3.5 rounded-[8px] text-[13px] font-bold cursor-pointer ${
              tab === t.id
                ? 'bg-black text-white'
                : 'bg-white border border-[#C7C9C8] text-[#55585E] hover:text-black'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'campanas' && (
        <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                <th className="px-4 py-3">Campaña</th>
                <th className="px-4 py-3">Canal / Evento</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3 text-right">Enviados</th>
                <th className="px-4 py-3 text-right">Apertura</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/50">
              {state.campaigns.map((c) => (
                <tr key={c.id} className="hover:bg-[#F4F5F7]/60">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-black">{c.nombre}</p>
                    <p className="text-[12px] text-[#55585E] truncate max-w-[260px]">{c.asunto}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-black">{c.canal}</p>
                    <p className="text-[12px] text-[#55585E]">{c.evento}</p>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-[#55585E] whitespace-nowrap">{c.fecha}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-bold">{formatNumber(c.enviados)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {c.enviados > 0 ? `${Math.round((c.abiertos / c.enviados) * 100)} %` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <StatusLabel label={c.estado} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {c.estado !== 'Enviada' ? (
                      <button
                        type="button"
                        onClick={() => handleSendNow(c)}
                        className="min-h-[36px] px-3 rounded-[8px] bg-[#FDB71A] hover:bg-[#e5a616] text-black text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Enviar</span>
                      </button>
                    ) : (
                      <span className="text-[12px] text-[#55585E]">Completada</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'eventos' && (
        <AutomatedEventsTab messages={state.automatedMessages} onToggle={toggleAutomatedMessage} />
      )}
      {tab === 'plantillas' && <TemplatesPreviewTab />}
      {tab === 'seguimiento' && <DeliveryTrackingTab campaigns={state.campaigns} />}
      {tab === 'consentimiento' && <ConsentOptOutTab optedOutList={optedOutList} />}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nueva campaña por evento"
        subtitle={`Solo se envía a contactos con autorización activa (${optedInCount}).`}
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
              onClick={handleCreate}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              Guardar campaña
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Nombre de la campaña</label>
            <input
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej.: Recordatorio cierre de acelerador"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Canal</label>
              <select
                value={form.canal}
                onChange={(e) => setForm({ ...form, canal: e.target.value as Campaign['canal'] })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
              >
                <option value="Correo">Correo</option>
                <option value="SMS">SMS</option>
                <option value="WhatsApp">WhatsApp</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Evento disparador</label>
              <select
                value={form.evento}
                onChange={(e) => setForm({ ...form, evento: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
              >
                {CAMPAIGN_EVENTS.map((ev) => (
                  <option key={ev} value={ev}>
                    {ev}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Modo de envío</label>
              <select
                value={form.modoEnvio}
                onChange={(e) =>
                  setForm({ ...form, modoEnvio: e.target.value as NonNullable<Campaign['modoEnvio']> })
                }
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
              >
                <option value="Inmediato">Inmediato</option>
                <option value="Programado">Programado</option>
                <option value="Diferido">Diferido</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Reintentos</label>
              <input
                type="number"
                min={0}
                max={5}
                value={form.reintentos}
                onChange={(e) => setForm({ ...form, reintentos: Number(e.target.value) || 0 })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px] tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Límite de frecuencia</label>
            <input
              value={form.limiteFrecuencia}
              onChange={(e) => setForm({ ...form, limiteFrecuencia: e.target.value })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Asunto o mensaje principal</label>
            <textarea
              rows={3}
              value={form.asunto}
              onChange={(e) => setForm({ ...form, asunto: e.target.value })}
              className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
