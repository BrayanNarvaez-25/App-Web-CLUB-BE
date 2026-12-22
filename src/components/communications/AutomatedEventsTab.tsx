import { AutomatedMessage } from '../../types';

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
