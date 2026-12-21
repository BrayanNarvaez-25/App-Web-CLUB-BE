import { Megaphone, Plus, Send } from 'lucide-react';
import { useState } from 'react';
import { formatNumber } from '../constants';
import { useApp } from '../store/AppContext';
import { Campaign } from '../types';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

export function ComunicacionesModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [tab, setTab] = useState<'campanas' | 'registro'>('campanas');
  const [form, setForm] = useState({
    nombre: '',
    canal: 'Correo' as Campaign['canal'],
    evento: 'Anuncio comercial',
    plantilla: 'Anuncio comercial con botón a catálogo',
    asunto: '',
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
      estado: 'Borrador',
      fecha: '2026-12-21',
      enviados: 0,
      abiertos: 0,
      clics: 0,
      bajas: 0,
    };
    updateState((prev) => ({ ...prev, campaigns: [nueva, ...prev.campaigns] }));
    addAudit('Comunicaciones', 'Alta campaña', `Creada campaña ${nueva.canal}: "${nueva.nombre}".`);
    showToast('exito', 'Campaña guardada en borrador', nueva.nombre);
    setModalOpen(false);
    setForm({ nombre: '', canal: 'Correo', evento: 'Anuncio comercial', plantilla: 'Anuncio comercial con botón a catálogo', asunto: '' });
  };

  const handleSendNow = (c: Campaign) => {
    if (!guardWrite('enviar una campaña')) return;
    updateState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((item) =>
        item.id === c.id
          ? {
              ...item,
              estado: 'Enviada',
              fecha: '2026-12-21',
              enviados: optedInCount,
              abiertos: Math.round(optedInCount * 0.78),
              clics: Math.round(optedInCount * 0.42),
            }
          : item
      ),
    }));
    addAudit('Comunicaciones', 'Envío de campaña', `Enviada "${c.nombre}" por ${c.canal} a ${optedInCount} destinatarios.`);
    showToast('exito', 'Campaña enviada', `${optedInCount} envíos procesados por ${c.canal}.`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Comunicaciones multicanal"
        meta={`Comunicación · ${optedInCount} contactos habilitados`}
        description="Campañas por correo, SMS y WhatsApp con eventos, plantillas, resultados, registro de envíos y control de bajas."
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

      <div className="inline-flex p-1 rounded-[10px] bg-white border border-[#C7C9C8]/70 gap-1">
        <button
          type="button"
          onClick={() => setTab('campanas')}
          className={`min-h-[42px] px-4 rounded-[8px] text-[14px] font-bold cursor-pointer ${
            tab === 'campanas' ? 'bg-black text-white' : 'text-[#55585E] hover:text-black'
          }`}
        >
          Campañas ({state.campaigns.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('registro')}
          className={`min-h-[42px] px-4 rounded-[8px] text-[14px] font-bold cursor-pointer ${
            tab === 'registro' ? 'bg-black text-white' : 'text-[#55585E] hover:text-black'
          }`}
        >
          Registro de bajas ({optedOutList.length})
        </button>
      </div>

      {tab === 'campanas' ? (
        <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                  <th className="px-4 py-3">Campaña</th>
                  <th className="px-4 py-3">Canal / Evento</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3 text-right">Enviados</th>
                  <th className="px-4 py-3 text-right">Apertura</th>
                  <th className="px-4 py-3 text-right">Clics</th>
                  <th className="px-4 py-3 text-right">Bajas</th>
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
                    <td className="px-4 py-3 text-right tabular-nums">{formatNumber(c.clics)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#B91C1C]">{formatNumber(c.bajas)}</td>
                    <td className="px-4 py-3"><StatusLabel label={c.estado} /></td>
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
        </div>
      ) : (
        <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#C7C9C8]/60 flex items-center gap-2 text-[14px] text-[#55585E]">
            <Megaphone className="w-4 h-4" strokeWidth={1.75} />
            <span>Participantes excluidos automáticamente de envíos promocionales.</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                  <th className="px-4 py-3">Participante</th>
                  <th className="px-4 py-3">Correo</th>
                  <th className="px-4 py-3">Teléfono</th>
                  <th className="px-4 py-3">Preferencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C7C9C8]/50">
                {optedOutList.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3 font-semibold text-black">{d.nombre}</td>
                    <td className="px-4 py-3 text-[#55585E]">{d.correo}</td>
                    <td className="px-4 py-3 tabular-nums text-[#55585E]">{d.telefono}</td>
                    <td className="px-4 py-3"><StatusLabel label="Dado de baja" tone="error" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nueva campaña de comunicación"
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
              Guardar borrador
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
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[16px]"
              >
                <option value="Correo">Correo</option>
                <option value="SMS">SMS</option>
                <option value="WhatsApp">WhatsApp</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Evento disparador</label>
              <input
                value={form.evento}
                onChange={(e) => setForm({ ...form, evento: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
              />
            </div>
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
