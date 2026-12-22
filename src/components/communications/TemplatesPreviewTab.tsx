import { Image, PlayCircle } from 'lucide-react';
import { useState } from 'react';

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
