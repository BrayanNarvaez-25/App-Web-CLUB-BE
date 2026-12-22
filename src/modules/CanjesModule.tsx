import { Eye, Lock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatNumber } from '../constants';
import { useApp } from '../store/AppContext';
import { Redemption } from '../types';
import { ColumnDef, DataTable } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

export function CanjesModule() {
  const { state, addAudit } = useApp();
  const [estadoFilter, setEstadoFilter] = useState('Todos');
  const [usuarioFilter, setUsuarioFilter] = useState('Todos');
  const [premioFilter, setPremioFilter] = useState('Todos');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [selected, setSelected] = useState<Redemption | null>(null);

  const usuariosUnicos = useMemo(
    () => Array.from(new Set(state.redemptions.map((c) => c.dependienteNombre))),
    [state.redemptions]
  );
  const premiosUnicos = useMemo(
    () => Array.from(new Set(state.redemptions.map((c) => c.premio))),
    [state.redemptions]
  );

  const filtered = useMemo(
    () =>
      state.redemptions.filter((c) => {
        if (estadoFilter !== 'Todos' && c.estado !== estadoFilter) return false;
        if (usuarioFilter !== 'Todos' && c.dependienteNombre !== usuarioFilter) return false;
        if (premioFilter !== 'Todos' && c.premio !== premioFilter) return false;
        if (desde && c.fecha < desde) return false;
        if (hasta && c.fecha > hasta) return false;
        return true;
      }),
    [state.redemptions, estadoFilter, usuarioFilter, premioFilter, desde, hasta]
  );

  const columns: ColumnDef<Redemption>[] = [
    {
      key: 'pedido',
      header: 'Pedido',
      sortable: true,
      sortValue: (c) => c.pedido,
      csvValue: (c) => c.pedido,
      render: (c) => <span className="font-bold tabular-nums text-black">{c.pedido}</span>,
    },
    {
      key: 'fecha',
      header: 'Fecha',
      sortable: true,
      sortValue: (c) => c.fecha,
      csvValue: (c) => c.fecha,
      render: (c) => <span className="tabular-nums text-[#55585E]">{c.fecha}</span>,
    },
    {
      key: 'dependiente',
      header: 'Dependiente',
      sortable: true,
      sortValue: (c) => c.dependienteNombre,
      csvValue: (c) => c.dependienteNombre,
      hideOnCard: true,
      render: (c) => (
        <div>
          <p className="font-semibold text-black">{c.dependienteNombre}</p>
          <p className="text-[12px] text-[#55585E]">{c.negocioNombre}</p>
        </div>
      ),
    },
    {
      key: 'premio',
      header: 'Premio',
      csvValue: (c) => c.premio,
      render: (c) => (
        <div>
          <p className="font-medium text-black">{c.premio}</p>
          <p className="text-[12px] text-[#55585E]">{c.categoriaPremio}</p>
        </div>
      ),
    },
    {
      key: 'puntos',
      header: 'Puntos',
      align: 'right',
      sortable: true,
      sortValue: (c) => c.puntos,
      csvValue: (c) => c.puntos,
      render: (c) => <span className="font-bold text-black">{formatNumber(c.puntos)}</span>,
    },
    {
      key: 'estado',
      header: 'Estado',
      csvValue: (c) => c.estado,
      render: (c) => <StatusLabel label={c.estado} />,
    },
    {
      key: 'guia',
      header: 'Guía',
      csvValue: (c) => c.guia,
      render: (c) => <span className="tabular-nums text-[13px] text-[#55585E]">{c.guia}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Canjes del catálogo"
        meta="Catálogo (proveedor) · Sincronización solo lectura"
        description="Pedidos recibidos automáticamente por API del proveedor externo. No es posible crear, editar ni cancelar registros desde este panel."
      />

      <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 px-4 py-3 flex items-center gap-3 text-[14px] text-black">
        <Lock className="w-4 h-4 text-[#55585E] shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>
          <strong>Modo solo lectura:</strong> Los estados y números de guía se actualizan según la información enviada por el proveedor. Plazo referencial de entrega: {state.settings.plazoEntregaDias} días laborables.
        </span>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Buscar por pedido, dependiente, premio o guía..."
        searchKeys={(c) => `${c.pedido} ${c.dependienteNombre} ${c.premio} ${c.guia} ${c.negocioNombre}`}
        csvFilename="canjes-proveedor.csv"
        onExportCsv={() => addAudit('Canjes', 'Exportar CSV', `Exportados ${filtered.length} pedidos de canje.`)}
        cardTitle={(c) => `${c.pedido} · ${c.premio}`}
        cardSubtitle={(c) => `${c.dependienteNombre} · ${c.fecha}`}
        filterSlot={
          <>
            <select
              aria-label="Filtrar por estado"
              value={estadoFilter}
              onChange={(e) => setEstadoFilter(e.target.value)}
              className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] text-black"
            >
              <option value="Todos">Todos los estados</option>
              {state.settings.estadosCanje.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <select
              aria-label="Filtrar por usuario"
              value={usuarioFilter}
              onChange={(e) => setUsuarioFilter(e.target.value)}
              className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] text-black max-w-[180px]"
            >
              <option value="Todos">Todos los usuarios</option>
              {usuariosUnicos.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
            <select
              aria-label="Filtrar por premio"
              value={premioFilter}
              onChange={(e) => setPremioFilter(e.target.value)}
              className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] text-black max-w-[190px]"
            >
              <option value="Todos">Todos los premios</option>
              {premiosUnicos.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <input
              type="date"
              aria-label="Fecha desde"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
              className="min-h-[44px] px-2.5 rounded-[8px] border border-[#C7C9C8] bg-white text-[13px] text-black"
            />
            <input
              type="date"
              aria-label="Fecha hasta"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
              className="min-h-[44px] px-2.5 rounded-[8px] border border-[#C7C9C8] bg-white text-[13px] text-black"
            />
          </>
        }
        rowActions={(c) => (
          <button
            type="button"
            onClick={() => setSelected(c)}
            className="min-h-[36px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold text-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Detalle</span>
          </button>
        )}
      />

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Pedido ${selected?.pedido ?? ''}`}
        subtitle="Información recibida en solo lectura desde el proveedor."
        size="sm"
      >
        {selected && (
          <dl className="space-y-3 text-[14px]">
            <div className="flex justify-between border-b border-[#C7C9C8]/40 pb-2">
              <dt className="text-[#55585E]">Estado</dt>
              <dd><StatusLabel label={selected.estado} /></dd>
            </div>
            <div className="flex justify-between border-b border-[#C7C9C8]/40 pb-2">
              <dt className="text-[#55585E]">Fecha de orden</dt>
              <dd className="tabular-nums font-semibold text-black">{selected.fecha}</dd>
            </div>
            <div className="flex justify-between border-b border-[#C7C9C8]/40 pb-2">
              <dt className="text-[#55585E]">Dependiente</dt>
              <dd className="font-semibold text-black text-right">{selected.dependienteNombre}</dd>
            </div>
            <div className="flex justify-between border-b border-[#C7C9C8]/40 pb-2">
              <dt className="text-[#55585E]">Premio</dt>
              <dd className="font-semibold text-black text-right max-w-[60%]">{selected.premio}</dd>
            </div>
            <div className="flex justify-between border-b border-[#C7C9C8]/40 pb-2">
              <dt className="text-[#55585E]">Puntos debitados</dt>
              <dd className="tabular-nums font-bold text-[#E30613]">{formatNumber(selected.puntos)} pts</dd>
            </div>
            <div className="flex justify-between border-b border-[#C7C9C8]/40 pb-2">
              <dt className="text-[#55585E]">Courier</dt>
              <dd className="font-medium text-black">{selected.courier}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#55585E]">Guía de seguimiento</dt>
              <dd className="tabular-nums font-bold text-black">{selected.guia}</dd>
            </div>
          </dl>
        )}
      </Modal>
    </div>
  );
}
