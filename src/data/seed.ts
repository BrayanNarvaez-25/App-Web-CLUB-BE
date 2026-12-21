import {
  Accelerator,
  AppModuleMaster,
  AppState,
  AuditEntry,
  BatteryCode,
  BatteryPointRule,
  BenefitMaster,
  Business,
  Campaign,
  Dependent,
  FaqItem,
  LegalDocument,
  LevelRule,
  Maintenance,
  ManualAdjustment,
  MonthlyGoalRecord,
  PanelUser,
  PointCategory,
  ProfileMaster,
  PushNotificationItem,
  Redemption,
  SegmentDefinition,
  SystemSettings,
  TipoNegocio,
  Training,
  TripGoal,
  Warranty,
} from '../types';

const BATTERY_RULES: BatteryPointRule[] = [
  { codigo: 'FE', nombre: 'Full Equipo', puntosBase: 10, factor: 1, actualizadoEn: '2026-10-01' },
  { codigo: 'HP', nombre: 'High Power', puntosBase: 20, factor: 1, actualizadoEn: '2026-10-01' },
  { codigo: 'HD', nombre: 'Heavy Duty', puntosBase: 30, factor: 1, actualizadoEn: '2026-10-01' },
  { codigo: 'SHD', nombre: 'Super Heavy Duty', puntosBase: 40, factor: 1, actualizadoEn: '2026-10-01' },
  { codigo: 'MP', nombre: 'Mega Power', puntosBase: 60, factor: 1, actualizadoEn: '2026-10-01' },
  { codigo: 'MHD', nombre: 'Mega Heavy Duty', puntosBase: 60, factor: 1, actualizadoEn: '2026-10-01' },
  { codigo: 'EFB', nombre: 'EFB Start-Stop', puntosBase: 60, factor: 1, actualizadoEn: '2026-10-01' },
  { codigo: 'AGM', nombre: 'AGM Tecnología Avanzada', puntosBase: 60, factor: 1, actualizadoEn: '2026-10-01' },
];

const CATEGORIES: PointCategory[] = [
  { id: 'cat-1', nombre: 'Rayo FE', limiteSuperior: 5000, descripcion: 'Nivel de entrada al Club de la Energía.' },
  { id: 'cat-2', nombre: 'Full Equipo', limiteSuperior: 6500, descripcion: 'Participantes con actividad constante mensual.' },
  { id: 'cat-3', nombre: 'High Power', limiteSuperior: 8000, descripcion: 'Desempeño sobresaliente en registro de garantías.' },
  { id: 'cat-4', nombre: 'Mega Power', limiteSuperior: 10000, descripcion: 'Referentes regionales en línea liviana y pesada.' },
  { id: 'cat-5', nombre: 'Heavy Duty', limiteSuperior: 13000, descripcion: 'Líderes en volumen y retención de clientes.' },
  { id: 'cat-6', nombre: 'Legend AGM', limiteSuperior: null, descripcion: 'Categoría élite sin tope superior de puntos.' },
];

const SEGMENTS: SegmentDefinition[] = [
  { id: 'seg-dep', grupo: 'Dependientes', nombre: 'Dependiente', descripcion: 'Personal de mostrador y asesores de venta en tienda.', activo: true },
  { id: 'seg-sub', grupo: 'Dependientes', nombre: 'Subdistribuidor', descripcion: 'Comercializadores independientes vinculados a un distribuidor.', activo: true },
  { id: 'seg-dis', grupo: 'Clientes', nombre: 'Distribuidor', descripcion: 'Socios estratégicos con cobertura zonal y múltiples sucursales.', activo: true },
  { id: 'seg-may', grupo: 'Clientes', nombre: 'Mayorista', descripcion: 'Clientes de alto volumen enfocados en abastecimiento regional.', activo: true },
  { id: 'seg-det', grupo: 'Clientes', nombre: 'Detallista', descripcion: 'Puntos de venta especializados y talleres automotrices.', activo: true },
];

const LEVELS: LevelRule[] = [
  {
    nivelId: 'bronce',
    nombre: 'Bronce',
    orden: 1,
    presupuestoAnual: 4800,
    metasPorTipo: {
      Distribuidor: { unidadesAnio: 2000, porcentajeRegistroMin: 75 },
      Mayorista: { unidadesAnio: 2000, porcentajeRegistroMin: 75 },
      Detallista: { unidadesAnio: 2000, porcentajeRegistroMin: 75 },
    },
  },
  {
    nivelId: 'plata',
    nombre: 'Plata',
    orden: 2,
    presupuestoAnual: 9200,
    metasPorTipo: {
      Distribuidor: { unidadesAnio: 2200, porcentajeRegistroMin: 80 },
      Mayorista: { unidadesAnio: 2200, porcentajeRegistroMin: 80 },
      Detallista: { unidadesAnio: 2200, porcentajeRegistroMin: 80 },
    },
  },
  {
    nivelId: 'oro',
    nombre: 'Oro',
    orden: 3,
    presupuestoAnual: 16500,
    metasPorTipo: {
      Distribuidor: { unidadesAnio: 2420, porcentajeRegistroMin: 85 },
      Mayorista: { unidadesAnio: 2420, porcentajeRegistroMin: 85 },
      Detallista: { unidadesAnio: 2420, porcentajeRegistroMin: 85 },
    },
  },
  {
    nivelId: 'diamante',
    nombre: 'Diamante',
    orden: 4,
    presupuestoAnual: 28000,
    metasPorTipo: {
      Distribuidor: { unidadesAnio: 2662, porcentajeRegistroMin: 90 },
      Mayorista: { unidadesAnio: 2662, porcentajeRegistroMin: 90 },
      Detallista: { unidadesAnio: 2662, porcentajeRegistroMin: 90 },
    },
  },
];

const APP_MODULES: AppModuleMaster[] = [
  { id: 'mod-inicio', codigo: 'inicio', nombre: 'Inicio y saldo', descripcion: 'Resumen de puntos, categoría y notificaciones.', categoria: 'Principal', activo: true },
  { id: 'mod-garantias', codigo: 'garantias', nombre: 'Registro de garantías', descripcion: 'Escaneo y activación de garantías por serie.', categoria: 'Operación', activo: true },
  { id: 'mod-mant', codigo: 'mantenimientos', nombre: 'Mantenimientos', descripcion: 'Bitácora de revisiones y servicios preventivos.', categoria: 'Operación', activo: true },
  { id: 'mod-catalogo', codigo: 'catalogo', nombre: 'Catálogo de premios', descripcion: 'Consulta y canje con el proveedor externo.', categoria: 'Beneficios', activo: true },
  { id: 'mod-aceleradores', codigo: 'aceleradores', nombre: 'Aceleradores vigentes', descripcion: 'Promociones y multiplicadores de temporada.', categoria: 'Programa', activo: true },
  { id: 'mod-capacitacion', codigo: 'capacitaciones', nombre: 'Capacitaciones', descripcion: 'Videos mensuales, examen y certificado digital.', categoria: 'Programa', activo: true },
  { id: 'mod-viajes', codigo: 'viajes', nombre: 'Avance de viajes', descripcion: 'Tablero anual de metas y sobrecumplimiento.', categoria: 'Clientes', activo: true },
  { id: 'mod-metas', codigo: 'metas', nombre: 'Metas comerciales', descripcion: 'Seguimiento mensual de unidades y activaciones.', categoria: 'Clientes', activo: true },
];

const PROFILES: ProfileMaster[] = [
  {
    id: 'perf-dep-est',
    nombre: 'Dependiente estándar',
    segmento: 'Dependientes',
    descripcion: 'Acceso operativo a registro de garantías, catálogo y capacitación.',
    modulosIds: ['mod-inicio', 'mod-garantias', 'mod-mant', 'mod-catalogo', 'mod-aceleradores', 'mod-capacitacion'],
    activo: true,
  },
  {
    id: 'perf-sub-pro',
    nombre: 'Subdistribuidor activo',
    segmento: 'Dependientes',
    descripcion: 'Incluye registro ampliado, aceleradores especiales y metas propias.',
    modulosIds: ['mod-inicio', 'mod-garantias', 'mod-mant', 'mod-catalogo', 'mod-aceleradores', 'mod-capacitacion', 'mod-metas'],
    activo: true,
  },
  {
    id: 'perf-cli-std',
    nombre: 'Cliente comercial',
    segmento: 'Clientes',
    descripcion: 'Vista ejecutiva de metas comerciales y seguimiento de tiendas.',
    modulosIds: ['mod-inicio', 'mod-metas', 'mod-capacitacion'],
    activo: true,
  },
  {
    id: 'perf-cli-vip',
    nombre: 'Cliente estratégico',
    segmento: 'Clientes',
    descripcion: 'Acceso completo incluyendo tablero de viajes y campañas exclusivas.',
    modulosIds: ['mod-inicio', 'mod-metas', 'mod-viajes', 'mod-aceleradores', 'mod-capacitacion'],
    activo: true,
  },
];

const BENEFITS: BenefitMaster[] = [
  { id: 'ben-1', nombre: 'Acceso a catálogo de premios', categoria: 'Premios', nivelMinimo: 'bronce', perfilesIds: ['perf-dep-est', 'perf-sub-pro'], descripcion: 'Canje permanente con entrega a domicilio.', activo: true },
  { id: 'ben-2', nombre: 'Certificado técnico mensual', categoria: 'Capacitación', nivelMinimo: 'bronce', perfilesIds: ['perf-dep-est', 'perf-sub-pro', 'perf-cli-std', 'perf-cli-vip'], descripcion: 'Diploma digital avalado tras aprobar el examen.', activo: true },
  { id: 'ben-3', nombre: 'Bono multiplicador trimestral', categoria: 'Comercial', nivelMinimo: 'plata', perfilesIds: ['perf-dep-est', 'perf-sub-pro'], descripcion: 'Acceso anticipado a aceleradores de línea pesada.', activo: true },
  { id: 'ben-4', nombre: 'Soporte técnico prioritario', categoria: 'Soporte', nivelMinimo: 'oro', perfilesIds: ['perf-sub-pro', 'perf-cli-std', 'perf-cli-vip'], descripcion: 'Canal directo para revisión de garantías en 24 horas.', activo: true },
  { id: 'ben-5', nombre: 'Cupo a convención anual', categoria: 'Reconocimiento', nivelMinimo: 'diamante', perfilesIds: ['perf-cli-vip'], descripcion: 'Invitación para gerencia y mejor vendedor de la red.', activo: true },
  { id: 'ben-6', nombre: 'Kit de exhibición de marca', categoria: 'Comercial', nivelMinimo: 'plata', perfilesIds: ['perf-cli-std', 'perf-cli-vip'], descripcion: 'Material POP renovado semestralmente.', activo: true },
];

const BUSINESSES: Business[] = [
  { id: 'neg-01', nombre: 'ElectroAuto Sierra Norte', ciudad: 'Quito', provincia: 'Pichincha', tiendas: 5, tipo: 'Distribuidor', nivelId: 'diamante', perfilId: 'perf-cli-vip', puntosProyectados: 68400, metaAnualUnidades: 2662, comprasActuales: 2790, estado: 'Activo', contacto: 'Esteban Alarcón', correo: 'contacto@sierra-demo.ec' },
  { id: 'neg-02', nombre: 'Centro Motriz del Pacífico', ciudad: 'Guayaquil', provincia: 'Guayas', tiendas: 6, tipo: 'Distribuidor', nivelId: 'diamante', perfilId: 'perf-cli-vip', puntosProyectados: 74200, metaAnualUnidades: 2662, comprasActuales: 2884, estado: 'Activo', contacto: 'Marcela Zambrano', correo: 'contacto@pacifico-demo.ec' },
  { id: 'neg-03', nombre: 'Autorepuestos Austro Sur', ciudad: 'Cuenca', provincia: 'Azuay', tiendas: 4, tipo: 'Distribuidor', nivelId: 'oro', perfilId: 'perf-cli-vip', puntosProyectados: 51200, metaAnualUnidades: 2420, comprasActuales: 2495, estado: 'Activo', contacto: 'Diego Ordóñez', correo: 'contacto@austro-demo.ec' },
  { id: 'neg-04', nombre: 'Energía Central Tungurahua', ciudad: 'Ambato', provincia: 'Tungurahua', tiendas: 3, tipo: 'Mayorista', nivelId: 'oro', perfilId: 'perf-cli-std', puntosProyectados: 42800, metaAnualUnidades: 2420, comprasActuales: 2380, estado: 'Activo', contacto: 'Patricia Naranjo', correo: 'contacto@central-demo.ec' },
  { id: 'neg-05', nombre: 'Red Baterías Manabí', ciudad: 'Manta', provincia: 'Manabí', tiendas: 3, tipo: 'Mayorista', nivelId: 'plata', perfilId: 'perf-cli-std', puntosProyectados: 36500, metaAnualUnidades: 2200, comprasActuales: 2245, estado: 'Activo', contacto: 'Héctor Loor', correo: 'contacto@manabi-demo.ec' },
  { id: 'neg-06', nombre: 'Potencia Orense Comercial', ciudad: 'Machala', provincia: 'El Oro', tiendas: 2, tipo: 'Mayorista', nivelId: 'plata', perfilId: 'perf-cli-std', puntosProyectados: 29400, metaAnualUnidades: 2200, comprasActuales: 2110, estado: 'Activo', contacto: 'Ximena Feijoo', correo: 'contacto@orense-demo.ec' },
  { id: 'neg-07', nombre: 'Servicio Eléctrico Lojano', ciudad: 'Loja', provincia: 'Loja', tiendas: 2, tipo: 'Detallista', nivelId: 'bronce', perfilId: 'perf-cli-std', puntosProyectados: 18600, metaAnualUnidades: 2000, comprasActuales: 1840, estado: 'Activo', contacto: 'Ramiro Aguirre', correo: 'contacto@lojano-demo.ec' },
  { id: 'neg-08', nombre: 'Taller y Arranque Tsáchila', ciudad: 'Santo Domingo', provincia: 'Santo Domingo', tiendas: 2, tipo: 'Detallista', nivelId: 'plata', perfilId: 'perf-cli-std', puntosProyectados: 25100, metaAnualUnidades: 2200, comprasActuales: 2190, estado: 'Activo', contacto: 'Gina Vélez', correo: 'contacto@tsachila-demo.ec' },
  { id: 'neg-09', nombre: 'Batericentro Chimborazo', ciudad: 'Riobamba', provincia: 'Chimborazo', tiendas: 2, tipo: 'Detallista', nivelId: 'bronce', perfilId: 'perf-cli-std', puntosProyectados: 16200, metaAnualUnidades: 2000, comprasActuales: 1690, estado: 'Activo', contacto: 'Milton Haro', correo: 'contacto@chimborazo-demo.ec' },
  { id: 'neg-10', nombre: 'Comercial Imbabura Motor', ciudad: 'Ibarra', provincia: 'Imbabura', tiendas: 2, tipo: 'Mayorista', nivelId: 'oro', perfilId: 'perf-cli-vip', puntosProyectados: 39800, metaAnualUnidades: 2420, comprasActuales: 2460, estado: 'Activo', contacto: 'Verónica Yépez', correo: 'contacto@imbabura-demo.ec' },
  { id: 'neg-11', nombre: 'Autoservicio Valle Verde', ciudad: 'Portoviejo', provincia: 'Manabí', tiendas: 1, tipo: 'Detallista', nivelId: 'bronce', perfilId: 'perf-cli-std', puntosProyectados: 14100, metaAnualUnidades: 2000, comprasActuales: 1510, estado: 'Activo', contacto: 'Jorge Cevallos', correo: 'contacto@valleverde-demo.ec' },
  { id: 'neg-12', nombre: 'Cotopaxi Carga Rápida', ciudad: 'Latacunga', provincia: 'Cotopaxi', tiendas: 2, tipo: 'Detallista', nivelId: 'plata', perfilId: 'perf-cli-std', puntosProyectados: 23700, metaAnualUnidades: 2200, comprasActuales: 2080, estado: 'Activo', contacto: 'Sofía Vizuete', correo: 'contacto@cotopaxi-demo.ec' },
];

const FIRST_NAMES = [
  'Mateo', 'Camila', 'Sebastián', 'Daniela', 'Juan', 'Lucía', 'Cristian', 'Paola',
  'Gabriel', 'Andrea', 'David', 'Karina', 'Jonathan', 'Diana', 'Luis', 'Valeria',
  'Bryan', 'Estefanía', 'Alex', 'Tania', 'Carlos', 'Fernanda', 'Óscar', 'Silvia',
  'Miguel', 'Joselyn', 'Renato', 'Mónica', 'Pablo', 'Natalia', 'Santiago', 'Erika',
  'Víctor', 'Maritza', 'Édgar', 'Lorena', 'Kevin', 'Melissa', 'Henry', 'Jéssica',
];

const LAST_NAMES = [
  'Quishpe', 'Guerrero', 'Pazmiño', 'Proaño', 'Saltos', 'Pineda', 'Macías', 'Salgado',
  'Vargas', 'Cárdenas', 'Andrade', 'Mera', 'Cordero', 'Espinoza', 'Reyes', 'Benítez',
  'Jaramillo', 'Lozano', 'Montoya', 'Paredes', 'Navarro', 'Romero', 'Toala', 'Sánchez',
  'Valencia', 'Bravo', 'Hidalgo', 'Gómez', 'Castañeda', 'Aguilar', 'Mora', 'Suárez',
  'Zamora', 'Bolaños', 'Chávez', 'Córdova', 'Rojas', 'Palacios', 'Torres', 'Villacís',
];

const STORES_BY_CITY: Record<string, string[]> = {
  Quito: ['Matriz Av. 6 de Diciembre', 'Sucursal El Recreo', 'Sucursal Carapungo', 'Sucursal Cumbayá', 'Sucursal Calderón'],
  Guayaquil: ['Matriz Kennedy', 'Sucursal Urdesa', 'Sucursal Durán', 'Sucursal Vía Daule', 'Sucursal Alborada', 'Sucursal Sur'],
  Cuenca: ['Matriz Remigio Crespo', 'Sucursal Totems', 'Sucursal Ricaurte', 'Sucursal El Arenal'],
  Ambato: ['Matriz Av. Cevallos', 'Sucursal Huachi', 'Sucursal Ficoa'],
  Manta: ['Matriz Tarqui', 'Sucursal Jocay', 'Sucursal La Pradera'],
  Machala: ['Matriz 25 de Junio', 'Sucursal Puerto Bolívar'],
  Loja: ['Matriz 18 de Noviembre', 'Sucursal La Pradera'],
  'Santo Domingo': ['Matriz Av. Quito', 'Sucursal Tsáchila'],
  Riobamba: ['Matriz Primera Constituyente', 'Sucursal La Condamine'],
  Ibarra: ['Matriz Bolívar', 'Sucursal Los Ceibos'],
  Portoviejo: ['Local Av. Reales Tamarindos'],
  Latacunga: ['Matriz Amazonas', 'Sucursal San Felipe'],
};

function buildDependents(): Dependent[] {
  const list: Dependent[] = [];
  for (let i = 0; i < 40; i++) {
    const biz = BUSINESSES[i % BUSINESSES.length];
    const cityStores = STORES_BY_CITY[biz.ciudad] ?? ['Matriz Principal'];
    const isPendingSub = i === 36 || i === 37 || i === 38;
    const isInactive = i === 29 || i === 33;
    const isSub = isPendingSub || i % 6 === 0;
    const baseSaldo = 1200 + ((i * 735) % 12800);
    const periodo = 420 + ((i * 310) % 2800);
    const activaciones = 6 + ((i * 5) % 38);
    const day = 1 + ((i * 3) % 19);
    const ultimoIngreso = isInactive
      ? `2026-09-${String(10 + (i % 15)).padStart(2, '0')}`
      : `2026-12-${String(day).padStart(2, '0')}`;

    list.push({
      id: `dep-${String(i + 1).padStart(2, '0')}`,
      cedula: `990000${String(1000 + i)}`,
      nombre: `${FIRST_NAMES[i]} ${LAST_NAMES[i]}`,
      correo: `${FIRST_NAMES[i].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}.${LAST_NAMES[i].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}${i}@demo-club.ec`,
      telefono: `099-000-${String(1100 + i * 7).slice(0, 4)}`,
      negocioId: biz.id,
      tienda: cityStores[i % cityStores.length],
      tipo: isSub ? 'Subdistribuidor' : 'Dependiente',
      perfilId: isSub ? 'perf-sub-pro' : 'perf-dep-est',
      estado: isPendingSub ? 'Pendiente' : isInactive ? 'Inactivo' : 'Activo',
      saldo: baseSaldo,
      puntosPeriodo: periodo,
      activaciones,
      ultimoIngreso,
      aceptaPush: i % 5 !== 0,
      aceptaComunicaciones: i % 7 !== 0,
      beneficiosIndividuales: i % 4 === 0 ? ['ben-1', 'ben-2', 'ben-3'] : ['ben-1', 'ben-2'],
    });
  }
  return list;
}

const DEPENDENTS = buildDependents();

const BATTERY_CYCLE: BatteryCode[] = ['FE', 'HP', 'HD', 'SHD', 'MP', 'MHD', 'EFB', 'AGM'];

function buildWarranties(): Warranty[] {
  const list: Warranty[] = [];
  for (let i = 0; i < 40; i++) {
    const dep = DEPENDENTS[i % 34]; // solo dependientes activos/registrados
    const biz = BUSINESSES.find((b) => b.id === dep.negocioId) ?? BUSINESSES[0];
    const code = BATTERY_CYCLE[i % BATTERY_CYCLE.length];
    const rule = BATTERY_RULES.find((r) => r.codigo === code)!;
    const estado: Warranty['estado'] =
      i === 4 || i === 13 || i === 27
        ? 'Anulada'
        : i === 2 || i === 9 || i === 17 || i === 25
        ? 'En revisión'
        : 'Vigente';
    const month = 10 + (i % 3); // oct, nov, dic
    const day = 1 + ((i * 2) % 26);

    list.push({
      id: `gar-${String(i + 1).padStart(3, '0')}`,
      codigo: `GAR-2026-${String(4100 + i)}`,
      fecha: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      serieBateria: `BE${code}${String(880100 + i * 13)}`,
      tipoBateria: code,
      dependienteId: dep.id,
      dependienteNombre: dep.nombre,
      negocioId: biz.id,
      negocioNombre: biz.nombre,
      puntosOtorgados: rule.puntosBase * rule.factor,
      estado,
      motivoAnulacion: estado === 'Anulada' ? 'Serie duplicada detectada en verificación técnica.' : undefined,
    });
  }
  return list;
}

function buildMaintenances(): Maintenance[] {
  const servicios: Maintenance['tipoServicio'][] = [
    'Revisión voltaje',
    'Carga preventiva',
    'Limpieza bornes',
    'Diagnóstico alternador',
  ];
  const resultados: Maintenance['resultado'][] = [
    'Aprobado',
    'Aprobado',
    'Requiere seguimiento',
    'Reemplazo sugerido',
  ];
  const list: Maintenance[] = [];
  for (let i = 0; i < 18; i++) {
    const dep = DEPENDENTS[(i * 2) % 34];
    const biz = BUSINESSES.find((b) => b.id === dep.negocioId) ?? BUSINESSES[0];
    const code = BATTERY_CYCLE[(i + 3) % BATTERY_CYCLE.length];
    const day = 2 + i;
    list.push({
      id: `mnt-${String(i + 1).padStart(3, '0')}`,
      codigo: `MNT-2026-${String(2200 + i)}`,
      fecha: `2026-12-${String(Math.min(day, 20)).padStart(2, '0')}`,
      serieBateria: `BE${code}${String(770200 + i * 19)}`,
      tipoBateria: code,
      dependienteNombre: dep.nombre,
      negocioId: biz.id,
      negocioNombre: biz.nombre,
      tipoServicio: servicios[i % servicios.length],
      resultado: resultados[i % resultados.length],
    });
  }
  return list;
}

const REDEMPTIONS: Redemption[] = [
  { id: 'can-01', pedido: 'PRV-90841', fecha: '2026-12-18', dependienteId: 'dep-01', dependienteNombre: DEPENDENTS[0].nombre, negocioNombre: BUSINESSES[0].nombre, premio: 'Hidrolavadora portátil 1400W', categoriaPremio: 'Herramientas', puntos: 3200, estado: 'Despachado', guia: 'EC-SIM-449012', courier: 'Servientrega Demo' },
  { id: 'can-02', pedido: 'PRV-90842', fecha: '2026-12-17', dependienteId: 'dep-03', dependienteNombre: DEPENDENTS[2].nombre, negocioNombre: BUSINESSES[2].nombre, premio: 'Tarjeta consumo supermercado $50', categoriaPremio: 'Bonos', puntos: 2000, estado: 'Entregado', guia: 'DIG-2026-881', courier: 'Entrega digital' },
  { id: 'can-03', pedido: 'PRV-90843', fecha: '2026-12-15', dependienteId: 'dep-05', dependienteNombre: DEPENDENTS[4].nombre, negocioNombre: BUSINESSES[4].nombre, premio: 'Juego de llaves rachet 46 piezas', categoriaPremio: 'Herramientas', puntos: 2650, estado: 'Entregado', guia: 'EC-SIM-448801', courier: 'Tramaco Demo' },
  { id: 'can-04', pedido: 'PRV-90844', fecha: '2026-12-14', dependienteId: 'dep-08', dependienteNombre: DEPENDENTS[7].nombre, negocioNombre: BUSINESSES[7].nombre, premio: 'Parlante Bluetooth resistente', categoriaPremio: 'Tecnología', puntos: 1850, estado: 'Procesando', guia: 'Pendiente', courier: 'Servientrega Demo' },
  { id: 'can-05', pedido: 'PRV-90845', fecha: '2026-12-12', dependienteId: 'dep-10', dependienteNombre: DEPENDENTS[9].nombre, negocioNombre: BUSINESSES[9].nombre, premio: 'Mochila ejecutiva impermeable', categoriaPremio: 'Accesorios', puntos: 1400, estado: 'Entregado', guia: 'EC-SIM-448519', courier: 'Servientrega Demo' },
  { id: 'can-06', pedido: 'PRV-90846', fecha: '2026-12-10', dependienteId: 'dep-13', dependienteNombre: DEPENDENTS[12].nombre, negocioNombre: BUSINESSES[0].nombre, premio: 'Cargador inteligente automotriz 12V', categoriaPremio: 'Automotriz', puntos: 2900, estado: 'Despachado', guia: 'EC-SIM-448210', courier: 'Urbano Demo' },
  { id: 'can-07', pedido: 'PRV-90847', fecha: '2026-12-08', dependienteId: 'dep-16', dependienteNombre: DEPENDENTS[15].nombre, negocioNombre: BUSINESSES[3].nombre, premio: 'Bono combustible $40', categoriaPremio: 'Bonos', puntos: 1600, estado: 'Entregado', guia: 'DIG-2026-790', courier: 'Entrega digital' },
  { id: 'can-08', pedido: 'PRV-90848', fecha: '2026-12-05', dependienteId: 'dep-20', dependienteNombre: DEPENDENTS[19].nombre, negocioNombre: BUSINESSES[7].nombre, premio: 'Cafetera eléctrica programable', categoriaPremio: 'Hogar', puntos: 2150, estado: 'Cancelado', guia: 'N/A', courier: 'N/A' },
];

const ACCELERATORS: Accelerator[] = [
  { id: 'ace-01', nombre: 'Impulso AGM Fin de Año', condicion: 'Registrar al menos 3 baterías AGM o EFB en el mes.', dirigidoA: 'Dependientes y Subdistribuidores', multiplicador: 2.0, vigenciaInicio: '2026-12-01', vigenciaFin: '2026-12-31', estado: 'Activo', destacado: true },
  { id: 'ace-02', nombre: 'Ruta Pesada Costa', condicion: 'Activaciones de líneas HD, SHD y MHD en Guayas y Manabí.', dirigidoA: 'Distribuidores Costa', multiplicador: 1.5, vigenciaInicio: '2026-11-15', vigenciaFin: '2027-01-15', estado: 'Activo', destacado: true },
  { id: 'ace-03', nombre: 'Arranque Perfecto Enero', condicion: 'Primera semana con mínimo 5 garantías registradas.', dirigidoA: 'Todos los participantes', multiplicador: 1.75, vigenciaInicio: '2027-01-02', vigenciaFin: '2027-01-20', estado: 'Programado', destacado: false },
  { id: 'ace-04', nombre: 'Doble Potencia Mega Power', condicion: 'Venta cruzada de línea MP con revisión de voltaje.', dirigidoA: 'Dependientes estándar', multiplicador: 2.0, vigenciaInicio: '2026-09-01', vigenciaFin: '2026-10-31', estado: 'Finalizado', destacado: false },
  { id: 'ace-05', nombre: 'Bono Subdistribuidores Sierra', condicion: 'Completar 15 garantías vigentes en Pichincha e Imbabura.', dirigidoA: 'Subdistribuidores', multiplicador: 1.5, vigenciaInicio: '2026-12-01', vigenciaFin: '2026-12-31', estado: 'Pausado', destacado: false },
];

const TRIPS: TripGoal[] = [
  { id: 'via-01', destino: 'Cartagena de Indias 2027', negocioId: 'neg-01', negocioNombre: BUSINESSES[0].nombre, metaAnual: 2662, compras: 2790, vigencia: '2026', estado: 'Clasificado' },
  { id: 'via-02', destino: 'Cartagena de Indias 2027', negocioId: 'neg-02', negocioNombre: BUSINESSES[1].nombre, metaAnual: 2662, compras: 2884, vigencia: '2026', estado: 'Clasificado' },
  { id: 'via-03', destino: 'Cartagena de Indias 2027', negocioId: 'neg-03', negocioNombre: BUSINESSES[2].nombre, metaAnual: 2420, compras: 2495, vigencia: '2026', estado: 'Clasificado' },
  { id: 'via-04', destino: 'Panamá Comercial 2027', negocioId: 'neg-04', negocioNombre: BUSINESSES[3].nombre, metaAnual: 2420, compras: 2380, vigencia: '2026', estado: 'En camino' },
  { id: 'via-05', destino: 'Panamá Comercial 2027', negocioId: 'neg-05', negocioNombre: BUSINESSES[4].nombre, metaAnual: 2200, compras: 2245, vigencia: '2026', estado: 'Clasificado' },
  { id: 'via-06', destino: 'Galápagos Ejecutiva 2027', negocioId: 'neg-10', negocioNombre: BUSINESSES[9].nombre, metaAnual: 2420, compras: 2460, vigencia: '2026', estado: 'Clasificado' },
  { id: 'via-07', destino: 'Panamá Comercial 2027', negocioId: 'neg-06', negocioNombre: BUSINESSES[5].nombre, metaAnual: 2200, compras: 2110, vigencia: '2026', estado: 'En camino' },
  { id: 'via-08', destino: 'Galápagos Ejecutiva 2027', negocioId: 'neg-08', negocioNombre: BUSINESSES[7].nombre, metaAnual: 2200, compras: 1940, vigencia: '2026', estado: 'Pendiente' },
];

const TRAININGS: Training[] = [
  { id: 'cap-01', titulo: 'Diagnóstico correcto en sistemas Start-Stop (EFB y AGM)', mes: 'Diciembre 2026', duracionMin: 18, videoUrl: 'https://video-demo.baterias-ecuador.ec/cap-dic-2026', preguntas: 8, puntajeMinimo: 80, aprobados: 28, inscritos: 37, estado: 'Publicada', certificadoActivo: true, descripcion: 'Criterios de selección, instalación segura y validación de carga para vehículos modernos.' },
  { id: 'cap-02', titulo: 'Lectura de voltímetro y pruebas de alternador en tienda', mes: 'Noviembre 2026', duracionMin: 14, videoUrl: 'https://video-demo.baterias-ecuador.ec/cap-nov-2026', preguntas: 6, puntajeMinimo: 75, aprobados: 34, inscritos: 38, estado: 'Publicada', certificadoActivo: true, descripcion: 'Paso a paso para reducir devoluciones improcedentes durante la atención en mostrador.' },
  { id: 'cap-03', titulo: 'Línea Heavy Duty y Super Heavy Duty para flotas', mes: 'Octubre 2026', duracionMin: 22, videoUrl: 'https://video-demo.baterias-ecuador.ec/cap-oct-2026', preguntas: 10, puntajeMinimo: 80, aprobados: 31, inscritos: 35, estado: 'Archivada', certificadoActivo: true, descripcion: 'Aplicaciones comerciales, mantenimiento preventivo y rotación de inventario.' },
  { id: 'cap-04', titulo: 'Novedades del proceso de garantías digitales 2027', mes: 'Enero 2027', duracionMin: 12, videoUrl: 'https://video-demo.baterias-ecuador.ec/cap-ene-2027', preguntas: 5, puntajeMinimo: 80, aprobados: 0, inscritos: 0, estado: 'Borrador', certificadoActivo: true, descripcion: 'Guía actualizada de escaneo de serie y prevención de errores de registro.' },
];

const ADJUSTMENTS: ManualAdjustment[] = [
  { id: 'aju-01', fecha: '2026-12-16', dependienteId: 'dep-01', dependienteNombre: DEPENDENTS[0].nombre, puntos: 180, motivo: 'Corrección por acelerador AGM no aplicado en lote #408.', usuario: 'Valeria Salazar' },
  { id: 'aju-02', fecha: '2026-12-12', dependienteId: 'dep-05', dependienteNombre: DEPENDENTS[4].nombre, puntos: -60, motivo: 'Reversión manual por serie ingresada en tienda incorrecta.', usuario: 'Andrés Molina' },
  { id: 'aju-03', fecha: '2026-12-08', dependienteId: 'dep-10', dependienteNombre: DEPENDENTS[9].nombre, puntos: 120, motivo: 'Bonificación de apertura nueva sucursal Ibarra.', usuario: 'Valeria Salazar' },
];

const CAMPAIGNS: Campaign[] = [
  { id: 'cmp-01', nombre: 'Lanzamiento Impulso AGM Diciembre', canal: 'Correo', evento: 'Inicio de acelerador', plantilla: 'Anuncio comercial con resumen de multiplicador', asunto: 'Duplica tus puntos con baterías AGM y EFB este mes', estado: 'Enviada', fecha: '2026-12-01', enviados: 37, abiertos: 29, clics: 18, bajas: 1 },
  { id: 'cmp-02', nombre: 'Recordatorio capacitación vigente', canal: 'WhatsApp', evento: 'Vencimiento mensual', plantilla: 'Mensaje corto con enlace al módulo', asunto: 'Completa el examen de diciembre y descarga tu certificado', estado: 'Enviada', fecha: '2026-12-10', enviados: 34, abiertos: 31, clics: 21, bajas: 0 },
  { id: 'cmp-03', nombre: 'Alerta de puntos por vencer Q1', canal: 'SMS', evento: 'Vencimiento próximo', plantilla: 'Aviso directo de saldo', asunto: 'Tienes puntos disponibles en el Club de la Energía', estado: 'Programada', fecha: '2027-01-05', enviados: 0, abiertos: 0, clics: 0, bajas: 0 },
  { id: 'cmp-04', nombre: 'Bienvenida subdistribuidores aprobados', canal: 'Correo', evento: 'Alta de cuenta', plantilla: 'Guía rápida de primeros pasos', asunto: 'Bienvenido al Club de la Energía', estado: 'Borrador', fecha: '2026-12-20', enviados: 0, abiertos: 0, clics: 0, bajas: 0 },
];

const PUSH_NOTIFICATIONS: PushNotificationItem[] = [
  { id: 'psh-01', titulo: 'Acelerador AGM activo', mensaje: 'Registra baterías AGM o EFB hasta el 31 de diciembre y obtén el doble de puntos.', segmento: 'Todos los participantes (con permiso)', destinatarios: 32, estado: 'Enviada', fecha: '2026-12-02 09:30' },
  { id: 'psh-02', titulo: 'Nuevo examen disponible', mensaje: 'La capacitación técnica de diciembre ya está publicada. Obtén tu certificado digital.', segmento: 'Dependientes estándar', destinatarios: 26, estado: 'Enviada', fecha: '2026-12-06 10:15' },
  { id: 'psh-03', titulo: 'Cierre de mes comercial', mensaje: 'Revisa tus garantías en revisión antes del cierre del 30 de diciembre.', segmento: 'Subdistribuidores', destinatarios: 7, estado: 'Programada', fecha: '2026-12-27 08:00' },
];

const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    id: 'leg-01',
    tipo: 'Términos y condiciones',
    version: 'v3.2',
    fechaPublicacion: '2026-10-01',
    contenido: 'El Club de la Energía es un programa de incentivo dirigido a dependientes y subdistribuidores vinculados a clientes autorizados de Baterías Ecuador. Los puntos no constituyen dinero en efectivo y se redimen exclusivamente en el catálogo del proveedor autorizado.',
    publicadoPor: 'Valeria Salazar',
    activa: true,
  },
  {
    id: 'leg-02',
    tipo: 'Términos y condiciones',
    version: 'v3.1',
    fechaPublicacion: '2026-04-15',
    contenido: 'Versión anterior de los términos de uso del programa con reglas de acumulación 2025-2026.',
    publicadoPor: 'Valeria Salazar',
    activa: false,
  },
  {
    id: 'leg-03',
    tipo: 'Política de privacidad',
    version: 'v2.4',
    fechaPublicacion: '2026-08-10',
    contenido: 'Los datos de registro se utilizan únicamente para la gestión del programa, validación de garantías, envío de notificaciones autorizadas y despacho de premios canjeados, conforme a la Ley Orgánica de Protección de Datos Personales del Ecuador.',
    publicadoPor: 'Valeria Salazar',
    activa: true,
  },
  {
    id: 'leg-04',
    tipo: 'Reglamento del Club',
    version: 'v4.0',
    fechaPublicacion: '2026-11-01',
    contenido: 'Cada garantía anulada revierte automáticamente los puntos acreditados al participante. Las capacitaciones mensuales fortalecen el conocimiento técnico y otorgan certificado digital, pero no suman puntos.',
    publicadoPor: 'Andrés Molina',
    activa: true,
  },
];

const FAQS: FaqItem[] = [
  { id: 'faq-01', categoria: 'Puntos', pregunta: '¿Cuándo se acreditan los puntos por una garantía?', respuesta: 'Los puntos se acreditan al confirmarse el estado Vigente de la garantía registrada en la aplicación.', activa: true },
  { id: 'faq-02', categoria: 'Capacitaciones', pregunta: '¿Los exámenes mensuales otorgan puntos?', respuesta: 'No. Las capacitaciones y exámenes otorgan certificado digital de aprobación y fortalecen la atención técnica.', activa: true },
  { id: 'faq-03', categoria: 'Canjes', pregunta: '¿Cómo consulto la guía de envío de mi premio?', respuesta: 'Los pedidos se sincronizan desde la API del proveedor. Una vez despachado el premio, la guía aparece en el detalle del canje.', activa: true },
  { id: 'faq-04', categoria: 'Garantías', pregunta: '¿Qué pasa si se anula una garantía ya aprobada?', respuesta: 'El sistema revierte automáticamente los puntos correspondientes y deja constancia en el historial de auditoría.', activa: true },
];

function buildMonthlyGoals(): MonthlyGoalRecord[] {
  const months = ['Jul 2026', 'Ago 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dic 2026'];
  const records: MonthlyGoalRecord[] = [];
  BUSINESSES.slice(0, 8).forEach((biz, bi) => {
    months.forEach((mes, mi) => {
      const baseAct = Math.round(biz.metaAnualUnidades / 12 * 0.82);
      const baseCom = Math.round(biz.metaAnualUnidades / 12);
      const factor = 0.82 + ((bi * 7 + mi * 11) % 34) / 100;
      const factorCom = 0.86 + ((bi * 5 + mi * 9) % 30) / 100;
      records.push({
        id: `mg-${biz.id}-${mi}`,
        negocioId: biz.id,
        negocioNombre: biz.nombre,
        tipo: biz.tipo as TipoNegocio,
        nivelId: biz.nivelId,
        mes,
        metaActivacion: baseAct,
        realActivacion: Math.round(baseAct * factor),
        metaComercial: baseCom,
        realComercial: Math.round(baseCom * factorCom),
      });
    });
  });
  return records;
}

const PANEL_USERS: PanelUser[] = [
  { id: 'usr-01', nombre: 'Valeria Salazar', correo: 'v.salazar@baterias-demo.ec', cargo: 'Gerencia de Fidelización', rol: 'administrador', estado: 'Activo', ultimoAcceso: '2026-12-21 09:42' },
  { id: 'usr-02', nombre: 'Andrés Molina', correo: 'a.molina@baterias-demo.ec', cargo: 'Jefatura de Marketing', rol: 'marketing', estado: 'Activo', ultimoAcceso: '2026-12-21 08:15' },
  { id: 'usr-03', nombre: 'Carolina Paredes', correo: 'c.paredes@baterias-demo.ec', cargo: 'Coordinación de Soporte', rol: 'soporte', estado: 'Activo', ultimoAcceso: '2026-12-20 17:30' },
  { id: 'usr-04', nombre: 'Fernando Cabrera', correo: 'f.cabrera@baterias-demo.ec', cargo: 'Auditoría Comercial', rol: 'solo_lectura', estado: 'Activo', ultimoAcceso: '2026-12-19 14:20' },
  { id: 'usr-05', nombre: 'Luciana Vera', correo: 'l.vera@baterias-demo.ec', cargo: 'Analista Trade Marketing', rol: 'marketing', estado: 'Inactivo', ultimoAcceso: '2026-11-28 11:05' },
];

const AUDIT_LOGS: AuditEntry[] = [
  { id: 'aud-01', fecha: '2026-12-21 09:12', usuario: 'Valeria Salazar', rol: 'administrador', modulo: 'Puntos y categorías', accion: 'Ajuste manual', detalle: 'Acreditados +180 pts a Mateo Quishpe por acelerador AGM.' },
  { id: 'aud-02', fecha: '2026-12-20 16:45', usuario: 'Andrés Molina', rol: 'marketing', modulo: 'Aceleradores', accion: 'Publicación', detalle: 'Activado acelerador "Impulso AGM Fin de Año" (2.0x).' },
  { id: 'aud-03', fecha: '2026-12-19 11:20', usuario: 'Carolina Paredes', rol: 'soporte', modulo: 'Garantías y mantenimientos', accion: 'Anulación', detalle: 'Anulada GAR-2026-4104 y revertidos 60 pts al participante.' },
  { id: 'aud-04', fecha: '2026-12-18 15:08', usuario: 'Andrés Molina', rol: 'marketing', modulo: 'Comunicaciones', accion: 'Envío campaña', detalle: 'Enviada campaña WhatsApp "Recordatorio capacitación vigente" (34 envíos).' },
  { id: 'aud-05', fecha: '2026-12-17 09:50', usuario: 'Valeria Salazar', rol: 'administrador', modulo: 'Maestros · Niveles', accion: 'Actualización', detalle: 'Revisado presupuesto anual de nivel Diamante ($28.000).' },
];

const SETTINGS: SystemSettings = {
  plazoEntregaDias: 7,
  reintentosExamen: 3,
  vencimientoPuntosMeses: 18,
  correoSoporte: 'soporte-club@baterias-demo.ec',
  telefonoSoporte: '(02) 000-4500',
  whatsappSoporte: '099-000-8800',
  horarioAtencion: 'Lunes a viernes, 08:30 a 17:30',
  direccionMatriz: 'Av. Industrial Norte km 4.5, Quito, Ecuador',
};

export function createSeedState(): AppState {
  return {
    dependents: DEPENDENTS,
    businesses: BUSINESSES,
    batteryRules: BATTERY_RULES,
    categories: CATEGORIES,
    adjustments: ADJUSTMENTS,
    accelerators: ACCELERATORS,
    trips: TRIPS,
    trainings: TRAININGS,
    redemptions: REDEMPTIONS,
    warranties: buildWarranties(),
    maintenances: buildMaintenances(),
    campaigns: CAMPAIGNS,
    pushNotifications: PUSH_NOTIFICATIONS,
    legalDocuments: LEGAL_DOCUMENTS,
    faqs: FAQS,
    monthlyGoals: buildMonthlyGoals(),
    segments: SEGMENTS,
    levels: LEVELS,
    appModules: APP_MODULES,
    profiles: PROFILES,
    benefits: BENEFITS,
    panelUsers: PANEL_USERS,
    auditLogs: AUDIT_LOGS,
    settings: SETTINGS,
  };
}
