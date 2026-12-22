import { Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../../store/AppContext';
import {
  ALL_CATEGORIAS,
  CATEGORIA_LABELS,
  type BenefitsBackofficeState,
  type Categoria,
  type EstadoEjecucion,
} from '../../types/benefitsContract';

interface ReporteBeneficiosTabProps {
  data: BenefitsBackofficeState;
}

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReporteBeneficiosTab({ data }: ReporteBeneficiosTabProps) {
  const { showToast } = useApp();
  const [periodoId, setPeriodoId] = useState('todos');
  const [clienteId, setClienteId] = useState('todos');
  const [perfil, setPerfil] = useState('todos');
  const [nivel, setNivel] = useState('todos');
  const [localId, setLocalId] = useState('todos');
  const [categoria, setCategoria] = useState<Categoria | 'todas'>('todas');
  const [estado, setEstado] = useState<EstadoEjecucion | 'todos'>('todos');

  const rows = useMemo(() => {
    return data.ejecuciones.filter((e) => {
      const cli = data.clientes.find((c) => c.id === e.clienteId);
      if (periodoId !== 'todos' && e.periodoId !== periodoId) return false;
      if (clienteId !== 'todos' && e.clienteId !== clienteId) return false;
      if (perfil !== 'todos' && cli?.perfil !== perfil) return false;
      if (nivel !== 'todos' && cli?.nivel !== nivel) return false;
      if (localId !== 'todos' && e.localId !== localId) return false;
      if (categoria !== 'todas' && e.categoria !== categoria) return false;
      if (estado !== 'todos' && e.estado !== estado) return false;
      return true;
    });
  }, [data, periodoId, clienteId, perfil, nivel, localId, categoria, estado]);

  const totalEjecutado = rows.filter((r) => r.estado !== 'anulada').reduce((s, r) => s + r.monto, 0);
  const matchingClients = data.clientes.filter(
    (c) =>
      (clienteId === 'todos' || c.id === clienteId) &&
      (perfil === 'todos' || c.perfil === perfil) &&
      (nivel === 'todos' || c.nivel === nivel)
  );
  const periodFactor = periodoId === 'todos' ? data.periodos.length : 1;
  const totalAsignado =
    matchingClients.reduce(
      (s, c) => s + (data.planes.find((p) => p.clienteId === c.id)?.montoMensual ?? 0),
      0
    ) * periodFactor;
  const saldo = totalAsignado - totalEjecutado;
  const execPct = Math.round((totalEjecutado / Math.max(1, totalAsignado)) * 100);

  const chartData = ALL_CATEGORIAS.map((cat) => ({
    name: CATEGORIA_LABELS[cat],
    ejecutado: rows.filter((r) => r.categoria === cat && r.estado !== 'anulada').reduce((s, r) => s + r.monto, 0),
    asignado: Math.round(totalAsignado / ALL_CATEGORIAS.length),
  }));

  const exportRows = () =>
    rows.map((r) => [
      r.fecha,
      data.periodos.find((p) => p.id === r.periodoId)?.nombre ?? r.periodoId,
      data.clientes.find((c) => c.id === r.clienteId)?.nombre ?? r.clienteId,
      data.locales.find((l) => l.id === r.localId)?.nombre ?? r.localId,
      CATEGORIA_LABELS[r.categoria],
      r.descripcion,
      r.monto,
      r.estado,
    ]);

  const headers = ['Fecha', 'Periodo', 'Cliente', 'Local', 'Categoria', 'Descripcion', 'MontoUSD', 'Estado'];

  const handleCsv = () => {
    const csv = [headers, ...exportRows()].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadBlob(csv, 'reporte-beneficios.csv', 'text/csv;charset=utf-8;');
    showToast('exito', 'Reporte CSV descargado', `${rows.length} registros`);
  };

  const handleExcel = () => {
    const body = exportRows().map((r) => `<tr>${r.map((c) => `<td>${String(c)}</td>`).join('')}</tr>`).join('');
    const html = `<html><head><meta charset="utf-8" /></head><body><table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></body></html>`;
    downloadBlob(html, 'reporte-beneficios.xls', 'application/vnd.ms-excel;charset=utf-8;');
    showToast('exito', 'Reporte Excel descargado', `${rows.length} registros`);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-[12px] border border-[#C7C9C8] bg-white p-4 md:grid-cols-4 lg:grid-cols-7">
        <select value={periodoId} onChange={(e) => setPeriodoId(e.target.value)} className="min-h-[42px] rounded-[8px] border border-[#C7C9C8] px-2 text-[13px]">
          <option value="todos">Todos los periodos</option>
          {data.periodos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
        <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} className="min-h-[42px] rounded-[8px] border border-[#C7C9C8] px-2 text-[13px]">
          <option value="todos">Todos los clientes</option>
          {data.clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
        <select value={perfil} onChange={(e) => setPerfil(e.target.value)} className="min-h-[42px] rounded-[8px] border border-[#C7C9C8] px-2 text-[13px]">
          <option value="todos">Todos los tipos</option>
          <option value="Distribuidor">Distribuidor</option>
          <option value="Mayorista">Mayorista</option>
          <option value="Detallista">Detallista</option>
        </select>
        <select value={nivel} onChange={(e) => setNivel(e.target.value)} className="min-h-[42px] rounded-[8px] border border-[#C7C9C8] px-2 text-[13px]">
          <option value="todos">Todos los niveles</option>
          {['Bronce', 'Plata', 'Oro', 'Diamante'].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <select value={localId} onChange={(e) => setLocalId(e.target.value)} className="min-h-[42px] rounded-[8px] border border-[#C7C9C8] px-2 text-[13px]">
          <option value="todos">Todos los locales</option>
          {data.locales.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
        </select>
        <select value={categoria} onChange={(e) => setCategoria(e.target.value as Categoria | 'todas')} className="min-h-[42px] rounded-[8px] border border-[#C7C9C8] px-2 text-[13px]">
          <option value="todas">Todas categorías</option>
          {ALL_CATEGORIAS.map((c) => <option key={c} value={c}>{CATEGORIA_LABELS[c]}</option>)}
        </select>
        <select value={estado} onChange={(e) => setEstado(e.target.value as EstadoEjecucion | 'todos')} className="min-h-[42px] rounded-[8px] border border-[#C7C9C8] px-2 text-[13px]">
          <option value="todos">Todos estados</option>
          <option value="registrada">Registrada</option>
          <option value="validada">Validada</option>
          <option value="anulada">Anulada</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#C7C9C8] bg-white p-4">
        <div className="flex flex-wrap gap-6 text-[13px]">
          <div><p className="text-[#55585E]">Asignado</p><p className="font-display text-[24px] font-extrabold tabular-nums">USD {totalAsignado.toLocaleString('es-EC')}</p></div>
          <div><p className="text-[#55585E]">Ejecutado</p><p className="font-display text-[24px] font-extrabold text-[#E30613] tabular-nums">USD {totalEjecutado.toLocaleString('es-EC')}</p></div>
          <div><p className="text-[#55585E]">Saldo</p><p className="font-display text-[24px] font-extrabold text-[#15803D] tabular-nums">USD {saldo.toLocaleString('es-EC')}</p></div>
          <div><p className="text-[#55585E]">Ejecución</p><p className="font-display text-[24px] font-extrabold tabular-nums">{execPct}%</p></div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={handleCsv} className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[8px] bg-black px-4 text-[13px] font-semibold text-white cursor-pointer">
            <Download className="h-4 w-4" strokeWidth={1.75} />
            <span>CSV</span>
          </button>
          <button type="button" onClick={handleExcel} className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[8px] bg-[#E30613] px-4 text-[13px] font-semibold text-white cursor-pointer">
            <Download className="h-4 w-4" strokeWidth={1.75} />
            <span>Excel</span>
          </button>
        </div>
      </div>

      <div className="rounded-[12px] border border-[#C7C9C8] bg-white p-4">
        <h4 className="font-display mb-3 text-[20px] font-bold text-black">Ejecutado vs asignado por categoría (USD)</h4>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="asignado" fill="#C7C9C8" name="Asignado" />
              <Bar dataKey="ejecutado" fill="#E30613" name="Ejecutado" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
