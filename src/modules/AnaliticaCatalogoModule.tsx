import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '../components/ui/PageHeader';
import { formatNumber } from '../constants';
import { useApp } from '../store/AppContext';

const FUNNEL_DATA = [
  { etapa: 'Visitas catálogo', valor: 1420 },
  { etapa: 'Ficha de premio', valor: 760 },
  { etapa: 'Agregó carrito', valor: 310 },
  { etapa: 'Confirmó canje', valor: 128 },
];

const POINTS_BRACKET = [
  { rango: '0 - 1.500', canjes: 32 },
  { rango: '1.501 - 2.500', canjes: 51 },
  { rango: '2.501 - 4.000', canjes: 34 },
  { rango: '4.001+', canjes: 11 },
];

const TOP_ITEMS = [
  { nombre: 'Tarjeta consumo supermercado $50', vistas: 410, canjes: 29 },
  { nombre: 'Bono combustible $40', vistas: 382, canjes: 24 },
  { nombre: 'Hidrolavadora portátil 1400W', vistas: 344, canjes: 18 },
  { nombre: 'Juego de llaves rachet 46 pzas', vistas: 290, canjes: 15 },
  { nombre: 'Cargador inteligente 12V', vistas: 245, canjes: 12 },
];

const TOP_SEARCHES = [
  { termino: 'bono supermercado', busquedas: 194 },
  { termino: 'herramientas', busquedas: 162 },
  { termino: 'combustible', busquedas: 140 },
  { termino: 'cargador bateria', busquedas: 96 },
  { termino: 'parlante', busquedas: 74 },
];

const BANNER_PERF = [
  { banner: 'Destacados fin de año', impresiones: 3420, clics: 412 },
  { banner: 'Especial línea herramientas', impresiones: 2810, clics: 274 },
  { banner: 'Bonos digitales inmediatos', impresiones: 3150, clics: 508 },
];

const PERIOD_FACTORS: Record<7 | 30 | 90, number> = {
  7: 0.25,
  30: 1,
  90: 2.75,
};

export function AnaliticaCatalogoModule() {
  const { state } = useApp();
  const [periodDays, setPeriodDays] = useState<7 | 30 | 90>(30);
  const factor = PERIOD_FACTORS[periodDays];

  const funnelData = FUNNEL_DATA.map((d) => ({ ...d, valor: Math.max(1, Math.round(d.valor * factor)) }));
  const bracketData = POINTS_BRACKET.map((d) => ({ ...d, canjes: Math.max(1, Math.round(d.canjes * factor)) }));
  const topItems = TOP_ITEMS.map((d) => ({
    ...d,
    vistas: Math.max(1, Math.round(d.vistas * factor)),
    canjes: Math.max(1, Math.round(d.canjes * factor)),
  }));
  const topSearches = TOP_SEARCHES.map((d) => ({ ...d, busquedas: Math.max(1, Math.round(d.busquedas * factor)) }));
  const bannerPerf = BANNER_PERF.map((d) => ({
    ...d,
    impresiones: Math.max(1, Math.round(d.impresiones * factor)),
    clics: Math.max(1, Math.round(d.clics * factor)),
  }));

  const puntosSinUsar = state.dependents.reduce((s, d) => s + d.saldo, 0);
  const promedioSaldo = Math.round(puntosSinUsar / Math.max(1, state.dependents.length));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Analítica del catálogo"
        meta={`Catálogo (proveedor) · Ventana de ${periodDays} días`}
        description="Embudo de conversión, premios más vistos y canjeados, búsquedas frecuentes, rendimiento de banners y saldo sin utilizar."
        actions={
          <div className="inline-flex p-1 rounded-[10px] bg-white border border-[#C7C9C8]/70 gap-1">
            {([7, 30, 90] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setPeriodDays(days)}
                className={`min-h-[38px] px-3.5 rounded-[8px] text-[13px] font-bold cursor-pointer ${
                  periodDays === days ? 'bg-black text-white' : 'text-[#55585E] hover:text-black'
                }`}
              >
                {days} días
              </button>
            ))}
          </div>
        }
      />

      {/* KPIs rápidos */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
          <p className="text-[13px] font-semibold text-[#55585E]">Puntos sin usar en cuentas</p>
          <p className="font-display text-[38px] font-extrabold text-black tabular-nums leading-none mt-2">
            {formatNumber(puntosSinUsar)}
          </p>
          <p className="text-[12px] text-[#55585E] mt-2 tabular-nums">
            Promedio por participante: {formatNumber(promedioSaldo)} pts
          </p>
        </div>
        <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
          <p className="text-[13px] font-semibold text-[#55585E]">Conversión del embudo</p>
          <p className="font-display text-[38px] font-extrabold text-[#E30613] tabular-nums leading-none mt-2">
            9,0 %
          </p>
          <p className="text-[12px] text-[#55585E] mt-2">
            {formatNumber(funnelData[3].valor)} canjes de {formatNumber(funnelData[0].valor)} visitas ({periodDays} días)
          </p>
        </div>
        <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
          <p className="text-[13px] font-semibold text-[#55585E]">CTR medio de banners</p>
          <p className="font-display text-[38px] font-extrabold text-black tabular-nums leading-none mt-2">
            12,7 %
          </p>
          <p className="text-[12px] text-[#55585E] mt-2">Mejor pieza: Bonos digitales inmediatos</p>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
          <h3 className="font-display text-[24px] font-bold text-black mb-1">Embudo de canje</h3>
          <p className="text-[13px] text-[#55585E] mb-4">Recorrido desde visita inicial hasta pedido confirmado.</p>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#55585E', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="etapa" width={110} tick={{ fill: '#000', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #C7C9C8' }} />
                <Bar dataKey="valor" name="Eventos" radius={[0, 6, 6, 0]} maxBarSize={28}>
                  {funnelData.map((_, idx) => (
                    <Cell key={idx} fill={idx === 3 ? '#E30613' : idx === 2 ? '#FDB71A' : '#000000'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
          <h3 className="font-display text-[24px] font-bold text-black mb-1">Canjes por rango de puntos</h3>
          <p className="text-[13px] text-[#55585E] mb-4">Distribución histórica de pedidos según costo en puntos.</p>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bracketData} margin={{ left: -12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="rango" tick={{ fill: '#55585E', fontSize: 12, fontWeight: 600 }} axisLine={{ stroke: '#C7C9C8' }} tickLine={false} />
                <YAxis tick={{ fill: '#55585E', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #C7C9C8' }} />
                <Bar dataKey="canjes" name="Canjes" fill="#FDB71A" radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Tablas de detalle */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="lg:col-span-2 bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
          <h3 className="font-display text-[22px] font-bold text-black mb-3">
            Premios más vistos y canjeados
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="border-b border-[#C7C9C8]/70 text-[12px] font-bold text-[#55585E]">
                  <th className="py-2 pr-3">Premio</th>
                  <th className="py-2 px-3 text-right">Vistas</th>
                  <th className="py-2 px-3 text-right">Canjes</th>
                  <th className="py-2 pl-3 text-right">Conversión</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C7C9C8]/40">
                {topItems.map((item) => (
                  <tr key={item.nombre}>
                    <td className="py-2.5 pr-3 font-semibold text-black">{item.nombre}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[#55585E]">{formatNumber(item.vistas)}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-bold text-black">{formatNumber(item.canjes)}</td>
                    <td className="py-2.5 pl-3 text-right tabular-nums font-semibold text-[#15803D]">
                      {((item.canjes / item.vistas) * 100).toFixed(1)} %
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
          <h3 className="font-display text-[22px] font-bold text-black mb-3">
            Búsquedas principales
          </h3>
          <ul className="divide-y divide-[#C7C9C8]/40 text-[14px]">
            {topSearches.map((s) => (
              <li key={s.termino} className="py-2.5 flex items-center justify-between gap-2">
                <span className="font-medium text-black">{s.termino}</span>
                <span className="tabular-nums font-bold text-[#55585E]">{s.busquedas}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
        <h3 className="font-display text-[22px] font-bold text-black mb-3">
          Rendimiento de banners
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {bannerPerf.map((b) => {
            const ctr = ((b.clics / b.impresiones) * 100).toFixed(1);
            return (
              <div key={b.banner} className="p-4 rounded-[10px] bg-[#F4F5F7]">
                <p className="font-semibold text-black text-[14px]">{b.banner}</p>
                <div className="flex justify-between text-[12px] text-[#55585E] mt-2 tabular-nums">
                  <span>{formatNumber(b.impresiones)} impresiones</span>
                  <span>{formatNumber(b.clics)} clics</span>
                </div>
                <p className="font-display text-[26px] font-extrabold text-black mt-1 tabular-nums">
                  CTR {ctr} %
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
