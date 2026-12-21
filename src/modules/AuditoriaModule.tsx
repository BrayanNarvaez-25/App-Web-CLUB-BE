import { Lock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ROLE_META } from '../constants';
import { useApp } from '../store/AppContext';
import { AuditEntry } from '../types';
import { ColumnDef, DataTable } from '../components/ui/DataTable';
import { PageHeader } from '../components/ui/PageHeader';

export function AuditoriaModule() {
  const { state, addAudit } = useApp();
  const [rolFilter, setRolFilter] = useState('Todos');

  const filtered = useMemo(
    () => state.auditLogs.filter((a) => rolFilter === 'Todos' || a.rol === rolFilter),
    [state.auditLogs, rolFilter]
  );

  const columns: ColumnDef<AuditEntry>[] = [
    {
      key: 'fecha',
      header: 'Fecha',
      sortable: true,
      sortValue: (a) => a.fecha,
      csvValue: (a) => a.fecha,
      render: (a) => <span className="tabular-nums text-[#55585E] whitespace-nowrap">{a.fecha}</span>,
    },
    {
      key: 'usuario',
      header: 'Usuario',
      sortable: true,
      sortValue: (a) => a.usuario,
      csvValue: (a) => a.usuario,
      hideOnCard: true,
      render: (a) => (
        <div>
          <p className="font-semibold text-black">{a.usuario}</p>
          <p className="text-[12px] text-[#55585E]">{ROLE_META[a.rol].label}</p>
        </div>
      ),
    },
    {
      key: 'modulo',
      header: 'Módulo',
      sortable: true,
      sortValue: (a) => a.modulo,
      csvValue: (a) => a.modulo,
      render: (a) => <span className="font-semibold text-black">{a.modulo}</span>,
    },
    {
      key: 'accion',
      header: 'Acción',
      csvValue: (a) => a.accion,
      render: (a) => <span className="text-[#E30613] font-semibold">{a.accion}</span>,
    },
    {
      key: 'detalle',
      header: 'Detalle',
      csvValue: (a) => a.detalle,
      render: (a) => <span className="text-[#55585E]">{a.detalle}</span>,
    },
  ];

  return (
    <div className="space-y-5" data-tour="auditoria-tabla">
      <PageHeader
        title="Auditoría del sistema"
        meta={`Sistema · ${state.auditLogs.length} eventos registrados`}
        description="Bitácora inmutable de cambios realizados en el panel. Cada alta, edición, aprobación o anulación queda registrada aquí."
      />

      <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 px-4 py-3 flex items-center gap-3 text-[14px] text-black">
        <Lock className="w-4 h-4 text-[#55585E] shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>Registro de solo lectura: las entradas de auditoría no pueden editarse ni eliminarse.</span>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Buscar por usuario, módulo, acción o detalle..."
        searchKeys={(a) => `${a.usuario} ${a.modulo} ${a.accion} ${a.detalle}`}
        csvFilename="auditoria-club-energia.csv"
        onExportCsv={() => addAudit('Auditoría', 'Exportar CSV', `Exportados ${filtered.length} registros de auditoría.`)}
        cardTitle={(a) => `${a.accion} · ${a.modulo}`}
        cardSubtitle={(a) => `${a.usuario} (${ROLE_META[a.rol].label}) · ${a.fecha}`}
        filterSlot={
          <select
            aria-label="Filtrar por rol"
            value={rolFilter}
            onChange={(e) => setRolFilter(e.target.value)}
            className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] text-black"
          >
            <option value="Todos">Todos los roles</option>
            <option value="administrador">Administrador</option>
            <option value="marketing">Marketing</option>
            <option value="soporte">Soporte</option>
            <option value="solo_lectura">Solo lectura</option>
          </select>
        }
      />
    </div>
  );
}
