import { Edit3, Users } from 'lucide-react';
import { useState } from 'react';
import { canUpdateDestinationQuota, countConfirmedByDestination } from '../../domain/trips';
import { useApp } from '../../store/AppContext';
import { Modal } from '../ui/Modal';

export function DestinationQuotasSection() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [editing, setEditing] = useState<{ destino: string; cupo: number } | null>(null);
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!editing) return;
    const check = canUpdateDestinationQuota(state.tripApplications, editing.destino, editing.cupo);
    if (!check.ok) {
      setError(check.error ?? 'Cupo inválido.');
      return;
    }
    const prevQuota =
      state.tripQuotas.find((q) => q.destino === editing.destino)?.cupoMaximo ?? 0;
    updateState((prev) => ({
      ...prev,
      tripQuotas: prev.tripQuotas.map((q) =>
        q.destino === editing.destino ? { ...q, cupoMaximo: editing.cupo } : q
      ),
    }));
    addAudit(
      'Viajes',
      'Edición cupo por destino',
      `${editing.destino}: cupo previo ${prevQuota} -> nuevo ${editing.cupo}.`
    );
    showToast('exito', 'Cupo actualizado', `${editing.destino}: ${editing.cupo} cupos`);
    setEditing(null);
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {state.tripQuotas.map((q) => {
          const occupied = countConfirmedByDestination(state.tripApplications, q.destino);
          const full = occupied >= q.cupoMaximo;
          return (
            <div
              key={q.destino}
              className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-4 shadow-sm flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-[12px] font-bold text-[#55585E]">Cupos confirmados</p>
                <h3 className="font-display text-[20px] font-bold text-black leading-tight mt-0.5">
                  {q.destino}
                </h3>
                <p
                  className={`text-[13px] font-bold mt-1 tabular-nums inline-flex items-center gap-1.5 ${
                    full ? 'text-[#B91C1C]' : 'text-[#15803D]'
                  }`}
                >
                  <Users className="w-4 h-4" strokeWidth={1.75} />
                  <span>
                    {occupied} / {q.cupoMaximo} ocupados {full ? '(Cupo lleno)' : ''}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!guardWrite('editar cupos por destino')) return;
                  setError('');
                  setEditing({ destino: q.destino, cupo: q.cupoMaximo });
                }}
                className="min-h-[40px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Cupo</span>
              </button>
            </div>
          );
        })}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Editar cupo máximo"
        subtitle={editing?.destino}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              Guardar cupo
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block text-[13px] font-semibold text-black">
            Cupo máximo de clientes confirmados
          </label>
          <input
            type="number"
            min={1}
            value={editing?.cupo ?? 1}
            onChange={(e) => {
              setError('');
              if (editing) setEditing({ ...editing, cupo: Number(e.target.value) });
            }}
            className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
          />
          {error && <p className="text-[13px] font-semibold text-[#B91C1C]">{error}</p>}
        </div>
      </Modal>
    </>
  );
}
