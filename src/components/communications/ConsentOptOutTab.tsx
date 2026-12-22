import { useApp } from '../../store/AppContext';
import { Dependent } from '../../types';
import { StatusLabel } from '../ui/StatusLabel';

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
