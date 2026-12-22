import { Edit3, Lock, Plus } from 'lucide-react';
import { useState } from 'react';
import { canEditBenefitsRole, canEditCampaignsInPeriod } from '../../domain/benefitsRules';
import { useApp } from '../../store/AppContext';
import {
  ALL_CATEGORIAS,
  CATEGORIA_LABELS,
  type BenefitsBackofficeState,
  type Campana,
  type Categoria,
} from '../../types/benefitsContract';

interface CampanasTabProps {
  data: BenefitsBackofficeState;
  onSaveCampaign: (camp: Campana) => void;
}

export function CampanasTab({ data, onSaveCampaign }: CampanasTabProps) {
  const { role } = useApp();
  const [periodoId, setPeriodoId] = useState(data.periodos[1]?.id ?? data.periodos[0].id);
  const [editing, setEditing] = useState<Campana | null>(null);
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState<Categoria>('branding');
  const [monto, setMonto] = useState('500');
  const [showForm, setShowForm] = useState(false);

  const periodo = data.periodos.find((p) => p.id === periodoId) ?? data.periodos[0];
  const editableWindow = canEditCampaignsInPeriod(periodo) && canEditBenefitsRole(role);
  const list = data.campanas.filter((c) => c.periodoId === periodo.id);

  const openNew = () => {
    setEditing(null);
    setNombre('');
    setCategoria('branding');
    setMonto('500');
    setShowForm(true);
  };

  const openEdit = (camp: Campana) => {
    setEditing(camp);
    setNombre(camp.nombre);
    setCategoria(camp.categoria);
    setMonto(String(camp.montoPlanificado));
    setShowForm(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editableWindow || !nombre.trim()) return;
    onSaveCampaign({
      id: editing?.id ?? `cam-${Date.now()}`,
      periodoId: periodo.id,
      nombre: nombre.trim(),
      categoria,
      montoPlanificado: Math.max(1, Number(monto) || 0),
      clienteIds: editing?.clienteIds ?? [data.clientes[0].id],
      estado: editing?.estado ?? 'planificada',
    });
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#C7C9C8] bg-white p-4">
        <div className="flex items-center gap-3">
          <select value={periodoId} onChange={(e) => { setPeriodoId(e.target.value); setShowForm(false); }} className="min-h-[44px] rounded-[8px] border border-[#C7C9C8] bg-white px-3 text-[14px] font-semibold">
            {data.periodos.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre} ({p.estado})</option>
            ))}
          </select>
          {!canEditCampaignsInPeriod(periodo) && (
            <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#FEF3C7] px-3 py-2 text-[13px] font-semibold text-[#92400E]">
              <Lock className="h-4 w-4" strokeWidth={1.75} />
              <span>Se podrá editar al cerrar el periodo</span>
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={!editableWindow}
          onClick={openNew}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#E30613] px-4 text-[14px] font-semibold text-white hover:bg-[#BC0510] disabled:opacity-40 cursor-pointer"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Nueva campaña</span>
        </button>
      </div>

      {showForm && editableWindow && (
        <form onSubmit={handleSave} className="grid grid-cols-1 gap-3 rounded-[12px] border border-[#E30613]/40 bg-white p-4 sm:grid-cols-4">
          <input type="text" required value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre de la campaña" className="min-h-[44px] rounded-[8px] border border-[#C7C9C8] px-3 text-[14px] sm:col-span-2" />
          <select value={categoria} onChange={(e) => setCategoria(e.target.value as Categoria)} className="min-h-[44px] rounded-[8px] border border-[#C7C9C8] bg-white px-3 text-[14px]">
            {ALL_CATEGORIAS.map((c) => <option key={c} value={c}>{CATEGORIA_LABELS[c]}</option>)}
          </select>
          <div className="flex gap-2">
            <input type="number" min={1} required value={monto} onChange={(e) => setMonto(e.target.value)} className="min-h-[44px] w-28 rounded-[8px] border border-[#C7C9C8] px-3 text-[14px] tabular-nums" />
            <button type="submit" className="min-h-[44px] flex-1 rounded-[8px] bg-black px-3 text-[13px] font-semibold text-white cursor-pointer">Guardar</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-[12px] border border-[#C7C9C8] bg-white">
        <table className="w-full min-w-[640px] text-left text-[13px]">
          <thead className="border-b border-[#C7C9C8] bg-[#F4F5F7] text-[#55585E]">
            <tr>
              <th className="px-4 py-3 font-semibold">Campaña</th>
              <th className="px-4 py-3 font-semibold">Categoría</th>
              <th className="px-4 py-3 font-semibold">Monto planificado</th>
              <th className="px-4 py-3 font-semibold">Clientes</th>
              <th className="px-4 py-3 font-semibold">Estado</th>
              <th className="px-4 py-3 text-right font-semibold">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#C7C9C8]/60">
            {list.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-semibold text-black">{c.nombre}</td>
                <td className="px-4 py-3 text-[#55585E]">{CATEGORIA_LABELS[c.categoria]}</td>
                <td className="px-4 py-3 font-bold tabular-nums">USD {c.montoPlanificado.toLocaleString('es-EC')}</td>
                <td className="px-4 py-3 tabular-nums">{c.clienteIds.length} clientes</td>
                <td className="px-4 py-3 capitalize font-medium">{c.estado.replace('_', ' ')}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    disabled={!editableWindow}
                    onClick={() => openEdit(c)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border border-[#C7C9C8] px-2.5 text-[12px] font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Editar</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
