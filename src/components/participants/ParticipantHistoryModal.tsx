import { useState } from 'react';
import { formatNumber } from '../../constants';
import { Dependent, ManualAdjustment, Warranty } from '../../types';
import { Modal } from '../ui/Modal';
import {
  PointEventRow,
  PointsHistoryTable,
  WarrantyHistoryTable,
} from './ParticipantHistoryTables';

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
  const pointEvents: PointEventRow[] = [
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
          <WarrantyHistoryTable warranties={userWarranties} />
        ) : (
          <PointsHistoryTable events={pointEvents} />
        )}
      </div>
    </Modal>
  );
}
