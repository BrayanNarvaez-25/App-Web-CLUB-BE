import { Bell, Send } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatNumber } from '../constants';
import { useApp } from '../store/AppContext';
import { PushNotificationItem } from '../types';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

const SEGMENT_OPTIONS = [
  'Todos los participantes (con permiso)',
  'Dependientes estándar',
  'Subdistribuidores',
];

export function PushModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [titulo, setTitulo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [segmento, setSegmento] = useState(SEGMENT_OPTIONS[0]);
  const [programada, setProgramada] = useState('');

  const alcance = useMemo(() => {
    const conPermiso = state.dependents.filter((d) => d.aceptaPush && d.estado !== 'Inactivo');
    if (segmento === 'Subdistribuidores') {
      return conPermiso.filter((d) => d.tipo === 'Subdistribuidor').length;
    }
    if (segmento === 'Dependientes estándar') {
      return conPermiso.filter((d) => d.tipo === 'Dependiente').length;
    }
    return conPermiso.length;
  }, [state.dependents, segmento]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardWrite('enviar una notificación push')) return;
    if (!titulo.trim() || !mensaje.trim()) {
      showToast('advertencia', 'Campos obligatorios', 'Completa título y mensaje de la notificación.');
      return;
    }
    const nueva: PushNotificationItem = {
      id: `psh-${Date.now()}`,
      titulo: titulo.trim(),
      mensaje: mensaje.trim(),
      segmento,
      destinatarios: alcance,
      estado: programada ? 'Programada' : 'Enviada',
      fecha: programada ? programada.replace('T', ' ') : '2026-12-21 10:45',
    };
    updateState((prev) => ({ ...prev, pushNotifications: [nueva, ...prev.pushNotifications] }));
    addAudit(
      'Notificaciones push',
      nueva.estado === 'Programada' ? 'Programación' : 'Envío',
      `"${nueva.titulo}" (${alcance} destinatarios con permiso push).`
    );
    showToast(
      'exito',
      nueva.estado === 'Programada' ? 'Notificación programada' : 'Notificación enviada',
      `Alcance confirmado: ${alcance} dispositivos autorizados.`
    );
    setTitulo('');
    setMensaje('');
    setProgramada('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notificaciones push"
        meta="Comunicación · Solo usuarios con permiso activo"
        description="Redacta, segmenta y programa avisos en la app móvil. El alcance calcula únicamente participantes que aceptaron recibir push."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm space-y-4"
        >
          <h3 className="font-display text-[24px] font-bold text-black">Redactar notificación</h3>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Título</label>
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              maxLength={60}
              placeholder="Ej.: Últimos días del acelerador AGM"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Mensaje</label>
            <textarea
              rows={3}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              maxLength={160}
              placeholder="Texto claro y conciso (máximo 160 caracteres)..."
              className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Segmento</label>
              <select
                value={segmento}
                onChange={(e) => setSegmento(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
              >
                {SEGMENT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">
                Programar fecha/hora (opcional)
              </label>
              <input
                type="datetime-local"
                value={programada}
                onChange={(e) => setProgramada(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-[#C7C9C8]/50">
            <p className="text-[14px] text-[#55585E] tabular-nums">
              Alcance estimado:{' '}
              <strong className="text-black">{formatNumber(alcance)} participantes</strong> con permiso activo.
            </p>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" strokeWidth={1.75} />
              <span>{programada ? 'Programar envío' : 'Enviar ahora'}</span>
            </button>
          </div>
        </form>

        {/* Vista previa */}
        <section className="bg-black text-white rounded-[14px] p-5 shadow-sm">
          <p className="text-[12px] font-semibold text-[#878A8F]">Vista previa en dispositivo</p>
          <div className="mt-3 bg-[#1C1C20] rounded-[12px] p-4 border border-[#2A2A2F]">
            <div className="flex items-center gap-2 mb-2">
              <Bell className="w-4 h-4 text-[#FDB71A]" strokeWidth={1.75} />
              <span className="text-[12px] font-bold text-[#FDB71A]">Club de la Energía</span>
              <span className="text-[11px] text-[#878A8F] ml-auto">Ahora</span>
            </div>
            <p className="text-[15px] font-bold text-white leading-snug">
              {titulo.trim() || 'Título de la notificación'}
            </p>
            <p className="text-[13px] text-white/80 mt-1 leading-relaxed">
              {mensaje.trim() || 'Aquí verás cómo recibirá el participante tu mensaje en la aplicación móvil.'}
            </p>
          </div>
          <p className="text-[12px] text-[#878A8F] mt-3 leading-snug">
            Se excluyen automáticamente quienes desactivaron las notificaciones en su perfil.
          </p>
        </section>
      </div>

      {/* Historial */}
      <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[#C7C9C8]/60">
          <h3 className="font-display text-[22px] font-bold text-black">Historial de envíos push</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                <th className="px-4 py-3">Notificación</th>
                <th className="px-4 py-3">Segmento</th>
                <th className="px-4 py-3 text-right">Alcance</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/50">
              {state.pushNotifications.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-black">{p.titulo}</p>
                    <p className="text-[12px] text-[#55585E] max-w-md">{p.mensaje}</p>
                  </td>
                  <td className="px-4 py-3 text-[#55585E]">{p.segmento}</td>
                  <td className="px-4 py-3 text-right font-bold tabular-nums">{formatNumber(p.destinatarios)}</td>
                  <td className="px-4 py-3 tabular-nums text-[#55585E] whitespace-nowrap">{p.fecha}</td>
                  <td className="px-4 py-3"><StatusLabel label={p.estado} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
