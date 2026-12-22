import { formatNumber } from '../../constants';
import { Warranty } from '../../types';
import { StatusLabel } from '../ui/StatusLabel';

export interface PointEventRow {
  id: string;
  fecha: string;
  tipo: string;
  detalle: string;
  puntos: number;
}

export function WarrantyHistoryTable({ warranties }: { warranties: Warranty[] }) {
  if (warranties.length === 0) {
    return (
      <p className="text-[14px] text-[#55585E] py-6 text-center">
        Sin garantías registradas para este participante.
      </p>
    );
  }
  return (
    <div className="overflow-x-auto border border-[#C7C9C8]/70 rounded-[10px]">
      <table className="w-full text-left text-[13px] border-collapse">
        <thead className="bg-[#F4F5F7] text-[12px] text-[#55585E]">
          <tr>
            <th className="px-3 py-2.5">Código</th>
            <th className="px-3 py-2.5">Fecha</th>
            <th className="px-3 py-2.5">Serie / Batería</th>
            <th className="px-3 py-2.5 text-right">Puntos</th>
            <th className="px-3 py-2.5">Estado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#C7C9C8]/50">
          {warranties.map((w) => (
            <tr key={w.id}>
              <td className="px-3 py-2.5 font-semibold text-black">{w.codigo}</td>
              <td className="px-3 py-2.5 tabular-nums text-[#55585E]">{w.fecha}</td>
              <td className="px-3 py-2.5">
                {w.serieBateria} ({w.tipoBateria})
              </td>
              <td className="px-3 py-2.5 text-right font-bold tabular-nums">
                {formatNumber(w.puntosOtorgados)}
              </td>
              <td className="px-3 py-2.5">
                <StatusLabel label={w.estado} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PointsHistoryTable({ events }: { events: PointEventRow[] }) {
  if (events.length === 0) {
    return (
      <p className="text-[14px] text-[#55585E] py-6 text-center">
        Sin movimientos de puntos registrados.
      </p>
    );
  }
  return (
    <div className="overflow-x-auto border border-[#C7C9C8]/70 rounded-[10px]">
      <table className="w-full text-left text-[13px] border-collapse">
        <thead className="bg-[#F4F5F7] text-[12px] text-[#55585E]">
          <tr>
            <th className="px-3 py-2.5">Fecha</th>
            <th className="px-3 py-2.5">Concepto</th>
            <th className="px-3 py-2.5">Detalle</th>
            <th className="px-3 py-2.5 text-right">Puntos</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#C7C9C8]/50">
          {events.map((ev) => (
            <tr key={ev.id}>
              <td className="px-3 py-2.5 tabular-nums text-[#55585E]">{ev.fecha}</td>
              <td className="px-3 py-2.5 font-semibold text-black">{ev.tipo}</td>
              <td className="px-3 py-2.5 text-[#55585E]">{ev.detalle}</td>
              <td
                className={`px-3 py-2.5 text-right font-bold tabular-nums ${
                  ev.puntos >= 0 ? 'text-[#15803D]' : 'text-[#B91C1C]'
                }`}
              >
                {ev.puntos >= 0 ? `+${formatNumber(ev.puntos)}` : formatNumber(ev.puntos)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
