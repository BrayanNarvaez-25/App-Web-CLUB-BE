import {
  ALL_CATEGORIAS,
  type BenefitsBackofficeState,
  type Campana,
  type ClienteBeneficios,
  type Ejecucion,
  type Local,
  type MontoPorNivel,
  type Periodo,
  type PlanBeneficios,
} from '../types/benefitsContract';

const LEVEL_AMOUNTS: { nivel: MontoPorNivel['nivel']; monto: number }[] = [
  { nivel: 'Bronce', monto: 450 },
  { nivel: 'Plata', monto: 800 },
  { nivel: 'Oro', monto: 1200 },
  { nivel: 'Diamante', monto: 1550 },
];

const PERFILES: MontoPorNivel['perfil'][] = ['Distribuidor', 'Mayorista', 'Detallista'];

const MONTOS_POR_NIVEL: MontoPorNivel[] = PERFILES.flatMap((perfil) =>
  LEVEL_AMOUNTS.map(({ nivel, monto }) => ({ nivel, perfil, montoMensual: monto }))
);

const CLIENTES: ClienteBeneficios[] = [
  { id: 'cli-dist-01', nombre: 'Distribuidora Pacífico S.A.', perfil: 'Distribuidor', nivel: 'Oro', ciudad: 'Quito' },
  { id: 'cli-dist-02', nombre: 'Baterías del Litoral Cía. Ltda.', perfil: 'Distribuidor', nivel: 'Diamante', ciudad: 'Guayaquil' },
  { id: 'cli-dist-03', nombre: 'Energía Andina Norte', perfil: 'Distribuidor', nivel: 'Plata', ciudad: 'Ibarra' },
  { id: 'cli-may-01', nombre: 'Mayorista Automotriz Costa', perfil: 'Mayorista', nivel: 'Plata', ciudad: 'Guayaquil' },
  { id: 'cli-may-02', nombre: 'Importadora Sierra Centro', perfil: 'Mayorista', nivel: 'Oro', ciudad: 'Ambato' },
  { id: 'cli-may-03', nombre: 'Autopartes Austral', perfil: 'Mayorista', nivel: 'Bronce', ciudad: 'Cuenca' },
  { id: 'cli-det-01', nombre: 'Servicentro Azuay', perfil: 'Detallista', nivel: 'Bronce', ciudad: 'Cuenca' },
  { id: 'cli-det-02', nombre: 'Lubricadora y Baterías Manabí', perfil: 'Detallista', nivel: 'Plata', ciudad: 'Manta' },
];

const PLANES: PlanBeneficios[] = [
  {
    clienteId: 'cli-dist-01', anio: 2026, modo: 'categoria', montoMensual: 1550, origen: 'personalizado',
    porCategoria: { branding: 550, pauta_digital: 450, material_pop: 300, soporte_capacitacion: 150, experiencias_viajes: 100 },
  },
  {
    clienteId: 'cli-dist-02', anio: 2026, modo: 'categoria', montoMensual: 1550, origen: 'nivel',
    porCategoria: { branding: 600, pauta_digital: 500, material_pop: 250, soporte_capacitacion: 200 },
  },
  { clienteId: 'cli-dist-03', anio: 2026, modo: 'monto', montoMensual: 800, origen: 'nivel' },
  { clienteId: 'cli-may-01', anio: 2026, modo: 'monto', montoMensual: 800, origen: 'nivel' },
  { clienteId: 'cli-may-02', anio: 2026, modo: 'monto', montoMensual: 1200, origen: 'nivel' },
  { clienteId: 'cli-may-03', anio: 2026, modo: 'monto', montoMensual: 450, origen: 'nivel' },
  {
    clienteId: 'cli-det-01', anio: 2026, modo: 'categoria', montoMensual: 450, origen: 'nivel',
    porCategoria: { branding: 200, material_pop: 150, pauta_digital: 100 },
  },
  { clienteId: 'cli-det-02', anio: 2026, modo: 'monto', montoMensual: 800, origen: 'nivel' },
];

const LOCALES: Local[] = [
  { id: 'loc-01', clienteId: 'cli-dist-01', nombre: 'Sucursal Norte', ciudad: 'Quito' },
  { id: 'loc-02', clienteId: 'cli-dist-01', nombre: 'Sucursal Sur', ciudad: 'Quito' },
  { id: 'loc-03', clienteId: 'cli-dist-01', nombre: 'Sucursal Kennedy', ciudad: 'Guayaquil' },
  { id: 'loc-04', clienteId: 'cli-may-01', nombre: 'Bodega Central', ciudad: 'Guayaquil' },
  { id: 'loc-05', clienteId: 'cli-may-01', nombre: 'Centro Logístico Durán', ciudad: 'Durán' },
  { id: 'loc-06', clienteId: 'cli-det-01', nombre: 'Local Matriz', ciudad: 'Cuenca' },
  { id: 'loc-07', clienteId: 'cli-det-01', nombre: 'Local Av. Américas', ciudad: 'Cuenca' },
  { id: 'loc-08', clienteId: 'cli-dist-02', nombre: 'Matriz Alborada', ciudad: 'Guayaquil' },
  { id: 'loc-09', clienteId: 'cli-dist-02', nombre: 'Local Urdesa', ciudad: 'Guayaquil' },
  { id: 'loc-10', clienteId: 'cli-dist-02', nombre: 'Local Samborondón', ciudad: 'Samborondón' },
  { id: 'loc-11', clienteId: 'cli-dist-02', nombre: 'Local Machala', ciudad: 'Machala' },
  { id: 'loc-12', clienteId: 'cli-dist-03', nombre: 'Local Ibarra Centro', ciudad: 'Ibarra' },
  { id: 'loc-13', clienteId: 'cli-dist-03', nombre: 'Local Otavalo', ciudad: 'Otavalo' },
  { id: 'loc-14', clienteId: 'cli-may-02', nombre: 'Bodega Ambato', ciudad: 'Ambato' },
  { id: 'loc-15', clienteId: 'cli-may-02', nombre: 'Local Riobamba', ciudad: 'Riobamba' },
  { id: 'loc-16', clienteId: 'cli-may-02', nombre: 'Local Latacunga', ciudad: 'Latacunga' },
  { id: 'loc-17', clienteId: 'cli-may-03', nombre: 'Bodega Parque Industrial', ciudad: 'Cuenca' },
  { id: 'loc-18', clienteId: 'cli-may-03', nombre: 'Local Loja', ciudad: 'Loja' },
  { id: 'loc-19', clienteId: 'cli-det-02', nombre: 'Local Tarqui', ciudad: 'Manta' },
  { id: 'loc-20', clienteId: 'cli-det-02', nombre: 'Local Portoviejo', ciudad: 'Portoviejo' },
];

const PERIODOS: Periodo[] = [
  { id: 'per-2026-12', tipo: 'mes', nombre: 'Diciembre 2026', desde: '2026-12-01', hasta: '2026-12-31', estado: 'abierto' },
  { id: 'per-2026-11', tipo: 'mes', nombre: 'Noviembre 2026', desde: '2026-11-01', hasta: '2026-11-30', estado: 'en_ajuste' },
  { id: 'per-2026-10', tipo: 'mes', nombre: 'Octubre 2026', desde: '2026-10-01', hasta: '2026-10-31', estado: 'cerrado' },
];

function buildCampaigns(): Campana[] {
  const titles = [
    'Renovación de fachadas', 'Pauta digital geolocalizada', 'Exhibidores de mostrador',
    'Jornada técnica AGM', 'Activación de temporada', 'Señalética luminosa',
    'Campaña redes sociales', 'Kit POP de punto de venta', 'Taller de diagnóstico',
  ];
  return Array.from({ length: 25 }, (_, i) => {
    const periodo = PERIODOS[i % PERIODOS.length];
    const categoria = ALL_CATEGORIAS[i % ALL_CATEGORIAS.length];
    const estado: Campana['estado'] =
      periodo.estado === 'cerrado' ? 'finalizada' : periodo.estado === 'en_ajuste' ? 'planificada' : 'en_curso';
    return {
      id: `cam-${String(i + 1).padStart(2, '0')}`,
      periodoId: periodo.id,
      nombre: `${titles[i % titles.length]} #${i + 1}`,
      categoria,
      montoPlanificado: 300 + (i % 5) * 150,
      clienteIds: [CLIENTES[i % CLIENTES.length].id, CLIENTES[(i + 2) % CLIENTES.length].id],
      estado,
    };
  });
}

function buildExecutions(): Ejecucion[] {
  const base: Ejecucion[] = [
    { id: 'ej-01', periodoId: 'per-2026-12', clienteId: 'cli-dist-01', localId: 'loc-01', campanaId: 'cam-01', categoria: 'branding', fecha: '2026-12-05', descripcion: 'Renovación de rótulo luminoso frontal y cenefa oficial', monto: 480, evidencia: { nombre: 'rotulo-norte-dic.jpg', tipo: 'imagen' }, estado: 'validada', registradoPor: 'Marketing BE' },
    { id: 'ej-02', periodoId: 'per-2026-12', clienteId: 'cli-dist-01', localId: 'loc-02', campanaId: 'cam-02', categoria: 'pauta_digital', fecha: '2026-12-10', descripcion: 'Campaña geolocalizada en redes sociales zona sur Quito', monto: 420, evidencia: { nombre: 'reporte-pauta-sur.pdf', tipo: 'pdf' }, estado: 'validada', registradoPor: 'Marketing BE' },
    { id: 'ej-03', periodoId: 'per-2026-12', clienteId: 'cli-dist-01', localId: 'loc-03', campanaId: 'cam-03', categoria: 'material_pop', fecha: '2026-12-14', descripcion: 'Instalación de exhibidor metálico y señalética de mostrador', monto: 290, evidencia: { nombre: 'exhibidor-kennedy.jpg', tipo: 'imagen' }, estado: 'registrada', registradoPor: 'Marketing BE' },
    { id: 'ej-04', periodoId: 'per-2026-12', clienteId: 'cli-dist-01', localId: 'loc-01', campanaId: 'cam-04', categoria: 'soporte_capacitacion', fecha: '2026-12-16', descripcion: 'Jornada técnica de diagnóstico AGM para asesores', monto: 150, evidencia: { nombre: 'acta-capacitacion.pdf', tipo: 'pdf' }, estado: 'validada', registradoPor: 'Marketing BE' },
    { id: 'ej-05', periodoId: 'per-2026-12', clienteId: 'cli-dist-01', localId: 'loc-02', categoria: 'branding', fecha: '2026-12-17', descripcion: 'Vinil duplicado anulado por error de proveedor', monto: 180, estado: 'anulada', motivoAnulacion: 'Registro duplicado por proveedor externo', registradoPor: 'Marketing BE' },
    { id: 'ej-06', periodoId: 'per-2026-12', clienteId: 'cli-dist-02', localId: 'loc-08', categoria: 'branding', fecha: '2026-12-06', descripcion: 'Tótem exterior iluminado Matriz Alborada', monto: 620, evidencia: { nombre: 'totem-alborada.jpg', tipo: 'imagen' }, estado: 'validada', registradoPor: 'Marketing BE' },
    { id: 'ej-07', periodoId: 'per-2026-12', clienteId: 'cli-dist-02', localId: 'loc-09', categoria: 'pauta_digital', fecha: '2026-12-11', descripcion: 'Pauta en buscadores y redes Urdesa', monto: 510, evidencia: { nombre: 'pauta-urdesa.pdf', tipo: 'pdf' }, estado: 'validada', registradoPor: 'Marketing BE' },
    { id: 'ej-08', periodoId: 'per-2026-12', clienteId: 'cli-dist-02', localId: 'loc-10', categoria: 'material_pop', fecha: '2026-12-15', descripcion: 'Exhibidores y mostrador Samborondón (cercano al límite)', monto: 380, evidencia: { nombre: 'pop-sambo.jpg', tipo: 'imagen' }, estado: 'registrada', registradoPor: 'Marketing BE' },
    { id: 'ej-09', periodoId: 'per-2026-12', clienteId: 'cli-may-02', localId: 'loc-14', categoria: 'branding', fecha: '2026-12-04', descripcion: 'Fachada corporativa integral Bodega Ambato', monto: 700, evidencia: { nombre: 'fachada-ambato.jpg', tipo: 'imagen' }, estado: 'validada', registradoPor: 'Marketing BE' },
    { id: 'ej-10', periodoId: 'per-2026-12', clienteId: 'cli-may-02', localId: 'loc-15', categoria: 'pauta_digital', fecha: '2026-12-12', descripcion: 'Campaña regional Sierra Centro (saldo en cero)', monto: 500, evidencia: { nombre: 'pauta-sierra.pdf', tipo: 'pdf' }, estado: 'validada', registradoPor: 'Marketing BE' },
  ];

  const extra: Ejecucion[] = Array.from({ length: 50 }, (_, idx) => {
    const periodo = idx < 25 ? PERIODOS[1] : PERIODOS[2];
    const cliente = CLIENTES[idx % CLIENTES.length];
    const cliLocales = LOCALES.filter((l) => l.clienteId === cliente.id);
    const local = cliLocales[idx % cliLocales.length];
    const categoria = ALL_CATEGORIAS[idx % ALL_CATEGORIAS.length];
    return {
      id: `ej-${String(idx + 11).padStart(2, '0')}`,
      periodoId: periodo.id,
      clienteId: cliente.id,
      localId: local.id,
      categoria,
      fecha: periodo.id === 'per-2026-11' ? `2026-11-${String((idx % 25) + 1).padStart(2, '0')}` : `2026-10-${String((idx % 25) + 1).padStart(2, '0')}`,
      descripcion: `Acción de ${categoria.replace('_', ' ')} en ${local.nombre}`,
      monto: 90 + (idx % 4) * 45,
      evidencia: { nombre: `evidencia-${idx + 11}.${idx % 2 === 0 ? 'jpg' : 'pdf'}`, tipo: idx % 2 === 0 ? 'imagen' : 'pdf' },
      estado: idx % 9 === 0 ? 'registrada' : 'validada',
      registradoPor: 'Marketing BE',
    };
  });

  return [...base, ...extra];
}

export function createBenefitsSeedState(): BenefitsBackofficeState {
  return {
    montosPorNivel: MONTOS_POR_NIVEL.map((m) => ({ ...m })),
    clientes: CLIENTES.map((c) => ({ ...c })),
    planes: PLANES.map((p) => ({ ...p, porCategoria: p.porCategoria ? { ...p.porCategoria } : undefined })),
    locales: LOCALES.map((l) => ({ ...l })),
    periodos: PERIODOS.map((p) => ({ ...p })),
    campanas: buildCampaigns(),
    ejecuciones: buildExecutions(),
    saldoCierrePorPeriodo: {},
  };
}
