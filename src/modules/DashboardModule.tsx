import {
  AlertCircle,
  ArrowRight,
  Award,
  BatteryCharging,
  GraduationCap,
  Package,
  Store,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatNumber, NIVEL_LABELS } from '../constants';
import { useApp } from '../store/AppContext';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

const MONTHLY_ACTIVATIONS = [
  { mes: 'Jul', activaciones: 412, metas: 390 },
  { mes: 'Ago', activaciones: 468, metas: 420 },
  { mes: 'Sep', activaciones: 445, metas: 440 },
  { mes: 'Oct', activaciones: 521, metas: 470 },
  { mes: 'Nov', activaciones: 589, metas: 510 },
  { mes: 'Dic', activaciones: 642, metas: 560 },
];

export function DashboardModule() {
  const { state, setActiveModule, role } = useApp();

  const activos = state.dependents.filter((d) => d.estado === 'Activo').length;
  const totalActivaciones = state.dependents.reduce((sum, d) => sum + d.activaciones, 0);
  const puntosOtorgados = state.dependents.reduce((sum, d) => sum + d.puntosPeriodo, 0);
  const totalCanjes = state.redemptions.filter((c) => c.estado !== 'Cancelado').length;

  const pendientesSub = state.dependents.filter((d) => d.estado === 'Pendiente');
  const garantiasRevision = state.warranties.filter((w) => w.estado === 'En revisión');
  const canjesProcesando = state.redemptions.filter((c) => c.estado === 'Procesando');

  const topBusinesses = [...state.businesses]
    .sort((a, b) => b.puntosProyectados - a.puntosProyectados)
    .slice(0, 5);

  const capacitacionVigente = state.trainings.find((t) => t.estado === 'Publicada');

  const puntosCanjeados = state.redemptions
    .filter((c) => c.estado !== 'Cancelado')
    .reduce((s, c) => s + c.puntos, 0);
  const saldoSinUsar = state.dependents.reduce((s, d) => s + d.saldo, 0);

  const canGoTo = (mod: string) => {
    if (role === 'soporte') {
      return ['dashboard', 'dependientes', 'negocios', 'canjes', 'garantias'].includes(mod);
    }
    return true;
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Resumen ejecutivo"
        meta="General · Periodo diciembre 2026"
        description="Seguimiento consolidado de participantes activos, garantías, puntos emitidos y operación del catálogo."
      />

      {/* Indicadores principales */}
      <section
        data-tour="dashboard-kpis"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        aria-label="Indicadores clave"
      >
        <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#55585E]">Dependientes activos</span>
            <Users className="w-5 h-5 text-[#E30613]" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="font-display text-[40px] leading-none font-extrabold text-black tabular-nums mt-3">
            {formatNumber(activos)}
          </p>
          <p className="text-[12px] text-[#55585E] mt-2 tabular-nums">
            De {state.dependents.length} registrados · {pendientesSub.length} por aprobar
          </p>
        </div>

        <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#55585E]">Activaciones acumuladas</span>
            <BatteryCharging className="w-5 h-5 text-[#E30613]" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="font-display text-[40px] leading-none font-extrabold text-black tabular-nums mt-3">
            {formatNumber(totalActivaciones)}
          </p>
          <p className="text-[12px] text-[#15803D] font-semibold mt-2 tabular-nums">
            +14,6 % frente al mes anterior
          </p>
        </div>

        <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#55585E]">Puntos otorgados (periodo)</span>
            <Award className="w-5 h-5 text-[#B45309]" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="font-display text-[40px] leading-none font-extrabold text-black tabular-nums mt-3">
            {formatNumber(puntosOtorgados)}
          </p>
          <p className="text-[12px] text-[#55585E] mt-2 tabular-nums">
            Saldo disponible total: {formatNumber(saldoSinUsar)} pts
          </p>
        </div>

        <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#55585E]">Canjes efectivos</span>
            <Package className="w-5 h-5 text-black" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="font-display text-[40px] leading-none font-extrabold text-black tabular-nums mt-3">
            {formatNumber(totalCanjes)}
          </p>
          <p className="text-[12px] text-[#55585E] mt-2 tabular-nums">
            {formatNumber(puntosCanjeados)} pts redimidos vía proveedor
          </p>
        </div>
      </section>

      {/* Fila principal: Gráfico + Atención requerida */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-stretch">
        <section className="xl:col-span-2 bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-[24px] font-bold text-black leading-tight">
                Activaciones por mes
              </h3>
              <p className="text-[13px] text-[#55585E]">
                Comparativo de garantías activadas frente a meta mensual del semestre.
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] font-semibold text-[#55585E]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-[3px] bg-[#E30613]" aria-hidden="true" />
                Activaciones
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-[3px] bg-[#FDB71A]" aria-hidden="true" />
                Meta
              </span>
            </div>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_ACTIVATIONS} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis
                  dataKey="mes"
                  tick={{ fill: '#55585E', fontSize: 12, fontWeight: 600 }}
                  axisLine={{ stroke: '#C7C9C8' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#55585E', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(244, 245, 247, 0.7)' }}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #C7C9C8',
                    fontFamily: 'Barlow, sans-serif',
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="activaciones" name="Activaciones" fill="#E30613" radius={[6, 6, 0, 0]} maxBarSize={36} />
                <Bar dataKey="metas" name="Meta" fill="#FDB71A" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Atención requerida */}
        <section
          data-tour="dashboard-attention"
          className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm flex flex-col"
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-display text-[24px] font-bold text-black leading-tight">
              Atención requerida
            </h3>
            <AlertCircle className="w-5 h-5 text-[#B45309]" strokeWidth={1.75} aria-hidden="true" />
          </div>

          <div className="divide-y divide-[#C7C9C8]/50 flex-1">
            <div className="py-3 first:pt-0 flex items-start justify-between gap-3">
              <div>
                <p className="text-[14px] font-semibold text-black">
                  Subdistribuidores por aprobar
                </p>
                <p className="text-[13px] text-[#55585E] tabular-nums">
                  {pendientesSub.length} solicitudes pendientes de validación.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('dependientes')}
                className="min-h-[36px] px-3 rounded-[8px] bg-[#F4F5F7] hover:bg-black hover:text-white text-[13px] font-semibold text-black transition-colors shrink-0 cursor-pointer"
              >
                Revisar
              </button>
            </div>

            <div className="py-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-[14px] font-semibold text-black">
                  Garantías en revisión técnica
                </p>
                <p className="text-[13px] text-[#55585E] tabular-nums">
                  {garantiasRevision.length} series con verificación pendiente.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('garantias')}
                className="min-h-[36px] px-3 rounded-[8px] bg-[#F4F5F7] hover:bg-black hover:text-white text-[13px] font-semibold text-black transition-colors shrink-0 cursor-pointer"
              >
                Abrir
              </button>
            </div>

            <div className="py-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-[14px] font-semibold text-black">
                  Pedidos en preparación
                </p>
                <p className="text-[13px] text-[#55585E] tabular-nums">
                  {canjesProcesando.length} canje(s) esperando guía del proveedor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('canjes')}
                className="min-h-[36px] px-3 rounded-[8px] bg-[#F4F5F7] hover:bg-black hover:text-white text-[13px] font-semibold text-black transition-colors shrink-0 cursor-pointer"
              >
                Ver
              </button>
            </div>
          </div>

          <div className="pt-4 mt-2 border-t border-[#C7C9C8]/50">
            <div className="bg-[#FDB71A]/20 rounded-[10px] p-3.5">
              <p className="text-[12px] font-bold text-black">Aceleradores activos</p>
              <p className="text-[13px] text-black mt-0.5 tabular-nums">
                {state.accelerators.filter((a) => a.estado === 'Activo').length} campañas vigentes multiplicando puntos este mes.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Fila inferior: Top distribuidores + Capacitación vigente + Resumen catálogo */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="lg:col-span-2 bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-display text-[24px] font-bold text-black leading-tight">
                Top distribuidores y clientes
              </h3>
              <p className="text-[13px] text-[#55585E]">
                Ordenado por puntos proyectados al cierre del periodo.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('negocios')}
              className="text-[13px] font-semibold text-[#E30613] hover:text-[#BC0510] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>Ver todos</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#C7C9C8]/70 text-[12px] font-bold text-[#55585E]">
                  <th className="py-2.5 pr-3">Negocio</th>
                  <th className="py-2.5 px-3">Ciudad</th>
                  <th className="py-2.5 px-3">Nivel</th>
                  <th className="py-2.5 pl-3 text-right">Pts proyectados</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C7C9C8]/40 text-[14px]">
                {topBusinesses.map((biz) => (
                  <tr key={biz.id} className="hover:bg-[#F4F5F7]/60">
                    <td className="py-3 pr-3 font-semibold text-black">
                      <span className="inline-flex items-center gap-2">
                        <Store className="w-4 h-4 text-[#55585E] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        <span className="truncate">{biz.nombre}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[#55585E] whitespace-nowrap">{biz.ciudad}</td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <StatusLabel label={NIVEL_LABELS[biz.nivelId] ?? biz.nivelId} tone="neutro" />
                    </td>
                    <td className="py-3 pl-3 text-right font-bold tabular-nums text-black">
                      {formatNumber(biz.puntosProyectados)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-5">
          {/* Capacitación vigente */}
          <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h3 className="font-display text-[22px] font-bold text-black">Capacitación vigente</h3>
              <GraduationCap className="w-5 h-5 text-[#E30613]" strokeWidth={1.75} aria-hidden="true" />
            </div>
            {capacitacionVigente ? (
              <>
                <p className="text-[14px] font-semibold text-black leading-snug">
                  {capacitacionVigente.titulo}
                </p>
                <p className="text-[12px] text-[#55585E] mt-1">
                  {capacitacionVigente.mes} · {capacitacionVigente.duracionMin} min · No otorga puntos
                </p>
                <div className="mt-3">
                  <div className="flex justify-between text-[12px] font-semibold mb-1 tabular-nums">
                    <span className="text-[#55585E]">Aprobación</span>
                    <span className="text-black">
                      {capacitacionVigente.aprobados} / {capacitacionVigente.inscritos}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F4F5F7] overflow-hidden">
                    <div
                      className="h-full bg-[#FDB71A] rounded-full"
                      style={{
                        width: `${Math.round(
                          (capacitacionVigente.aprobados /
                            Math.max(1, capacitacionVigente.inscritos)) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
                {canGoTo('capacitaciones') && (
                  <button
                    type="button"
                    onClick={() => setActiveModule('capacitaciones')}
                    className="mt-4 text-[13px] font-semibold text-[#E30613] hover:text-[#BC0510] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Gestionar capacitaciones</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                )}
              </>
            ) : (
              <p className="text-[14px] text-[#55585E]">No hay capacitación publicada este mes.</p>
            )}
          </section>

          {/* Resumen del catálogo */}
          <section className="bg-black text-white rounded-[14px] p-5 shadow-sm">
            <p className="text-[12px] font-semibold text-[#878A8F]">Catálogo del proveedor</p>
            <h3 className="font-display text-[22px] font-bold text-white mt-0.5">
              Resumen de canjes
            </h3>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="bg-[#1C1C20] rounded-[10px] p-3">
                <p className="text-[12px] text-[#878A8F]">Entregados</p>
                <p className="font-display text-[28px] font-extrabold text-white tabular-nums leading-tight">
                  {state.redemptions.filter((c) => c.estado === 'Entregado').length}
                </p>
              </div>
              <div className="bg-[#1C1C20] rounded-[10px] p-3">
                <p className="text-[12px] text-[#878A8F]">Despachados</p>
                <p className="font-display text-[28px] font-extrabold text-[#FDB71A] tabular-nums leading-tight">
                  {state.redemptions.filter((c) => c.estado === 'Despachado').length}
                </p>
              </div>
            </div>
            {canGoTo('analitica_catalogo') && (
              <button
                type="button"
                onClick={() => setActiveModule('analitica_catalogo')}
                className="mt-4 w-full min-h-[40px] rounded-[8px] bg-[#FDB71A] hover:bg-[#e5a616] text-black text-[14px] font-bold cursor-pointer"
              >
                Ver analítica de catálogo
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
