import { useState } from 'react';
import { formatNumber } from '../../constants';
import { Dependent, ManualAdjustment, Warranty } from '../../types';
import { Modal } from '../ui/Modal';
import { StatusLabel } from '../ui/StatusLabel';

interface ParticipantHistoryModalProps {
  dependent: Dependent | null;
  businessName: string;
  warranties: Warranty[];
  adjustments: ManualAdjustment[];
  onClose: () => void;
}

export function ParticipantHistoryModal({
  dependent,
  businessName,
  warranties,
  adjustments,
  onClose,
}: ParticipantHistoryModalProps) {
  const [tab, setTab] = useState<'garantias' | 'puntos'>('garantias');

  if (!dependent) return null;

  const userWarranties = warranties.filter((w) => w.dependienteId === dependent.id);
  const userAdjustments = adjustments.filter((a) => a.dependienteId === dependent.id);

  const pointEvents = [
    ...userAdjustments.map((a) => ({
      id: a.id,
      fecha: a.fecha,
      tipo: 'Ajuste manual',
      detalle: `${a.motivo} (${a.usuario})`,
      puntos: a.puntos,
    })),
    ...userWarranties.map((w) => ({
      id: w.id,
      fecha: w.fecha,
      tipo: `Garantía ${w.codigo}`,
      detalle: `Serie ${w.serieBateria} (${w.tipoBateria}) · ${w.estado}`,
      puntos: w.estado === 'Anulada' ? -w.puntosOtorgados : w.puntosOtorgados,
    })),
  ].sort((a, b) => b.fecha.localeCompare(a.fecha));

  return (
    <Modal
      open={Boolean(dependent)}
      onClose={onClose}
      title={`Historial de ${dependent.nombre}`}
      subtitle={`${dependent.cedula} · ${businessName} · Saldo actual: ${formatNumber(dependent.saldo)} pts`}
      size="lg"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
        >
          Cerrar
        </button>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-2 border-b border-[#C7C9C8]/60 pb-3">
          <button
            type="button"
            onClick={() => setTab('garantias')}
            className={`min-h-[40px] px-4 rounded-[8px] text-[13px] font-semibold cursor-pointer ${
              tab === 'garantias'
                ? 'bg-black text-white'
                : 'bg-white border border-[#C7C9C8] text-black'
            }`}
          >
            Garantías ({userWarranties.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('puntos')}
            className={`min-h-[40px] px-4 rounded-[8px] text-[13px] font-semibold cursor-pointer ${
              tab === 'puntos'
                ? 'bg-black text-white'
                : 'bg-white border border-[#C7C9C8] text-black'
            }`}
          >
            Movimientos de puntos ({pointEvents.length})
          </button>
        </div>

        {tab === 'garantias' ? (
          userWarranties.length === 0 ? (
            <p className="text-[14px] text-[#55585E] py-6 text-center">
              Sin garantías registradas para este participante.
            </p>
          ) : (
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
                  {userWarranties.map((w) => (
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
          )
        ) : pointEvents.length === 0 ? (
          <p className="text-[14px] text-[#55585E] py-6 text-center">
            Sin movimientos de puntos registrados.
          </p>
        ) : (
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
                {pointEvents.map((ev) => (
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
        )}
      </div>
    </Modal>
  );
}
