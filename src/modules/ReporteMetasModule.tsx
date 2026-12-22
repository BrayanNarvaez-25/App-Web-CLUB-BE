import { Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { exportToCsv, formatNumber, MONTH_OPTIONS, NIVEL_LABELS } from '../constants';
import { useApp } from '../store/AppContext';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

export function ReporteMetasModule() {
  const { state, addAudit } = useApp();
  const [mesFilter, setMesFilter] = useState('Dic 2026');
  const [tipoFilter, setTipoFilter] = useState('Todos');

  const rows = useMemo(() => {
    return state.monthlyGoals.filter((g) => {
      if (g.mes !== mesFilter) return false;
      if (tipoFilter !== 'Todos' && g.tipo !== tipoFilter) return false;
      return true;
    });
  }, [state.monthlyGoals, mesFilter, tipoFilter]);

  const chartData = useMemo(
    () =>
      rows.map((r) => ({
        nombre: r.negocioNombre.split(' ').slice(0, 2).join(' '),
        metaComercial: r.metaComercial,
        realComercial: r.realComercial,
      })),
    [rows]
  );

  const handleExport = () => {
    exportToCsv(
      `reporte-metas-${mesFilter.replace(' ', '-').toLowerCase()}.csv`,
      ['Negocio', 'Tipo', 'Nivel', 'Mes', 'Meta activación', 'Real activación', 'Meta comercial', 'Real comercial', 'Estado'],
      rows.map((r) => {
        const cumple = r.realActivacion >= r.metaActivacion && r.realComercial >= r.metaComercial;
        return [
          r.negocioNombre,
          r.tipo,
          NIVEL_LABELS[r.nivelId],
          r.mes,
          r.metaActivacion,
          r.realActivacion,
          r.metaComercial,
          r.realComercial,
          cumple ? 'Cumple' : 'No cumple',
        ];
      })
    );
    addAudit('Reporte de metas', 'Exportar CSV', `Exportadas metas de ${mesFilter}.`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reporte de metas por negocio"
        meta="Análisis · Seguimiento informativo"
        description="Comparativo entre meta de activación y meta comercial frente al resultado real por negocio y mes."
        actions={
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[14px] font-semibold text-black cursor-pointer"
          >
            Exportar CSV
          </button>
        }
      />

      <div className="bg-[#FDB71A]/20 border border-[#FDB71A]/60 rounded-[12px] px-4 py-3 flex items-start gap-2.5 text-[14px] text-black">
        <Info className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
        <p>
          <strong>Nota importante:</strong> Este reporte es exclusivamente informativo. El nivel asignado al negocio <strong>no baja solo</strong> aunque no alcance la meta mensual.
        </p>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-4 flex flex-wrap items-center gap-3">
        <select
          aria-label="Seleccionar mes"
          value={mesFilter}
          onChange={(e) => setMesFilter(e.target.value)}
          className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold text-black"
        >
          {MONTH_OPTIONS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <select
          aria-label="Filtrar por tipo de negocio"
          value={tipoFilter}
          onChange={(e) => setTipoFilter(e.target.value)}
          className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] text-black"
        >
          <option value="Todos">Todos los tipos</option>
          <option value="Distribuidor">Distribuidor</option>
          <option value="Mayorista">Mayorista</option>
          <option value="Detallista">Detallista</option>
        </select>
      </div>

      {/* Gráfico */}
      <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
        <h3 className="font-display text-[24px] font-bold text-black mb-1">
          Meta comercial vs real · {mesFilter}
        </h3>
        <p className="text-[13px] text-[#55585E] mb-4">Unidades comerciales proyectadas frente a ejecutadas.</p>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
              <XAxis dataKey="nombre" tick={{ fill: '#55585E', fontSize: 11, fontWeight: 600 }} axisLine={{ stroke: '#C7C9C8' }} tickLine={false} />
              <YAxis tick={{ fill: '#55585E', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #C7C9C8' }} />
              <Bar dataKey="metaComercial" name="Meta comercial" fill="#FDB71A" radius={[6, 6, 0, 0]} maxBarSize={28} />
              <Bar dataKey="realComercial" name="Real comercial" fill="#E30613" radius={[6, 6, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Tabla escritorio + tarjetas móvil */}
      <div className="hidden md:block bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                <th className="px-4 py-3">Negocio</th>
                <th className="px-4 py-3">Tipo / Nivel</th>
                <th className="px-4 py-3 text-right">Meta activ.</th>
                <th className="px-4 py-3 text-right">Real activ.</th>
                <th className="px-4 py-3 text-right">Meta com.</th>
                <th className="px-4 py-3 text-right">Real com.</th>
                <th className="px-4 py-3">Cumplimiento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/50">
              {rows.map((r) => {
                const pct = Math.round((r.realComercial / Math.max(1, r.metaComercial)) * 100);
                const cumple = r.realActivacion >= r.metaActivacion && r.realComercial >= r.metaComercial;
                return (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-semibold text-black">{r.negocioNombre}</td>
                    <td className="px-4 py-3 text-[#55585E]">{r.tipo} · {NIVEL_LABELS[r.nivelId]}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatNumber(r.metaActivacion)}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold">{formatNumber(r.realActivacion)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatNumber(r.metaComercial)}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold">{formatNumber(r.realComercial)}</td>
                    <td className="px-4 py-3">
                      <StatusLabel
                        label={cumple ? `Cumple (${pct} %)` : `No cumple (${pct} %)`}
                        tone={cumple ? 'exito' : 'error'}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="md:hidden space-y-3">
        {rows.map((r) => {
          const pct = Math.round((r.realComercial / Math.max(1, r.metaComercial)) * 100);
          const cumple = r.realActivacion >= r.metaActivacion && r.realComercial >= r.metaComercial;
          return (
            <article key={r.id} className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-black">{r.negocioNombre}</p>
                  <p className="text-[12px] text-[#55585E]">{r.tipo} · {NIVEL_LABELS[r.nivelId]}</p>
                </div>
                <StatusLabel
                  label={cumple ? `Cumple (${pct} %)` : `No cumple (${pct} %)`}
                  tone={cumple ? 'exito' : 'error'}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 text-[12px] pt-2 border-t border-[#C7C9C8]/50">
                <span>Activación: <strong>{formatNumber(r.realActivacion)}</strong> / {formatNumber(r.metaActivacion)}</span>
                <span>Comercial: <strong>{formatNumber(r.realComercial)}</strong> / {formatNumber(r.metaComercial)}</span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
