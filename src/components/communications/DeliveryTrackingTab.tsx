import { Campaign } from '../../types';
import { StatusLabel } from '../ui/StatusLabel';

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
