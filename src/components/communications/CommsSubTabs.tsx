import { Image, PlayCircle } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../store/AppContext';
import { AutomatedMessage, Campaign, Dependent } from '../../types';
import { StatusLabel } from '../ui/StatusLabel';

const TEMPLATES = [
  {
    id: 'tpl-1',
    nombre: 'Activación con arte promocional',
    canal: 'Correo' as const,
    media: 'Arte estático (PNG)',
    variables: ['{{nombre}}', '{{puntos}}', '{{serie}}'],
    cuerpo: 'Hola {{nombre}}, acreditamos +{{puntos}} pts por la batería {{serie}}.',
  },
  {
    id: 'tpl-2',
    nombre: 'Campaña acelerador con GIF',
    canal: 'WhatsApp' as const,
    media: 'Animación (GIF)',
    variables: ['{{nombre}}', '{{multiplicador}}', '{{vigencia}}'],
    cuerpo: '{{nombre}}, activa tu bono {{multiplicador}}x hasta {{vigencia}}.',
  },
  {
    id: 'tpl-3',
    nombre: 'Capacitación mensual con video',
    canal: 'SMS' as const,
    media: 'Video corto (MP4)',
    variables: ['{{nombre}}', '{{modulo}}'],
    cuerpo: '{{nombre}}, ya está disponible el video {{modulo}} en tu app del Club.',
  },
];

export function AutomatedEventsTab({
  messages,
  onToggle,
}: {
  messages: AutomatedMessage[];
  onToggle: (msg: AutomatedMessage) => void;
}) {
  return (
    <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm divide-y divide-[#C7C9C8]/50">
      {messages.map((msg) => (
        <div key={msg.id} className="p-4 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-black text-[15px]">{msg.nombre}</p>
            <p className="text-[12px] text-[#55585E]">
              Evento: {msg.evento} · Canal: {msg.canal}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={msg.activo}
            aria-label={`Activar o desactivar ${msg.nombre}`}
            onClick={() => onToggle(msg)}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors shrink-0 cursor-pointer ${
              msg.activo ? 'bg-[#E30613]' : 'bg-[#C7C9C8]'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${
                msg.activo ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      ))}
    </div>
  );
}

export function TemplatesPreviewTab() {
  const [selectedId, setSelectedId] = useState(TEMPLATES[0].id);
  const active = TEMPLATES.find((t) => t.id === selectedId) ?? TEMPLATES[0];
  const rendered = active.cuerpo
    .replace('{{nombre}}', 'Mateo Quishpe')
    .replace('{{puntos}}', '60')
    .replace('{{serie}}', 'BEAGM880100')
    .replace('{{multiplicador}}', '2.0')
    .replace('{{vigencia}}', '31/01/2027')
    .replace('{{modulo}}', 'Diagnóstico AGM');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="space-y-3">
        {TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => setSelectedId(tpl.id)}
            className={`w-full text-left p-4 rounded-[12px] border transition-colors cursor-pointer ${
              tpl.id === active.id
                ? 'bg-[#FDB71A]/15 border-[#FDB71A]'
                : 'bg-white border-[#C7C9C8]/70 hover:bg-[#F4F5F7]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-black text-[15px]">{tpl.nombre}</p>
              <span className="text-[12px] font-semibold text-[#55585E]">{tpl.canal}</span>
            </div>
            <p className="text-[12px] text-[#55585E] mt-1">
              Soporte multimedia: {tpl.media} · Variables: {tpl.variables.join(', ')}
            </p>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-[22px] font-bold text-black">
            Vista previa · {active.canal}
          </h3>
          <span className="text-[12px] font-semibold text-[#55585E] inline-flex items-center gap-1">
            {active.media.includes('Video') ? (
              <PlayCircle className="w-4 h-4 text-[#E30613]" strokeWidth={1.75} />
            ) : (
              <Image className="w-4 h-4 text-[#E30613]" strokeWidth={1.75} />
            )}
            {active.media}
          </span>
        </div>
        <div className="rounded-[10px] bg-[#F4F5F7] border border-[#C7C9C8]/60 p-4 text-[14px] text-black leading-relaxed">
          {rendered}
        </div>
        <p className="text-[12px] text-[#55585E]">
          Variables disponibles: {active.variables.join(', ')}
        </p>
      </div>
    </div>
  );
}

export function DeliveryTrackingTab({ campaigns }: { campaigns: Campaign[] }) {
  return (
    <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-x-auto">
      <table className="w-full text-left border-collapse text-[14px]">
        <thead>
          <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
            <th className="px-4 py-3">Campaña</th>
            <th className="px-4 py-3">Modo envío</th>
            <th className="px-4 py-3">Límite frecuencia</th>
            <th className="px-4 py-3 text-right">Reintentos</th>
            <th className="px-4 py-3 text-right">Enviados</th>
            <th className="px-4 py-3">Estado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#C7C9C8]/50">
          {campaigns.map((c) => (
            <tr key={c.id}>
              <td className="px-4 py-3 font-semibold text-black">{c.nombre}</td>
              <td className="px-4 py-3 text-[#55585E]">{c.modoEnvio ?? 'Inmediato'}</td>
              <td className="px-4 py-3 text-[#55585E]">{c.limiteFrecuencia ?? 'Máx. 2 por semana'}</td>
              <td className="px-4 py-3 text-right tabular-nums">{c.reintentos ?? 2}</td>
              <td className="px-4 py-3 text-right tabular-nums font-bold">{c.enviados}</td>
              <td className="px-4 py-3">
                <StatusLabel label={c.estado} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ConsentOptOutTab({ optedOutList }: { optedOutList: Dependent[] }) {
  const { state } = useApp();
  const optedIn = state.dependents.filter((d) => d.aceptaComunicaciones).length;
  return (
    <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-[#C7C9C8]/60 text-[14px] text-[#55585E]">
        Autorizados para envíos: <strong className="text-black">{optedIn}</strong> · Excluidos automáticamente:{' '}
        <strong className="text-[#B91C1C]">{optedOutList.length}</strong>.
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
                <td className="px-4 py-3">
                  <StatusLabel label="Dado de baja" tone="error" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
