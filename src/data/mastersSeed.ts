import { AppModuleMaster, BenefitRequest, ProfileMaster } from '../types';

export const APP_MODULES_SEED: AppModuleMaster[] = [
  { id: 'inicio', codigo: 'inicio', nombre: 'Inicio', descripcion: 'Resumen de puntos, categoría y avisos principales.', categoria: 'Principal', activo: true },
  { id: 'activar', codigo: 'activar', nombre: 'Registrar garantía', descripcion: 'Escaneo y activación de garantías por número de serie.', categoria: 'Principal', activo: true },
  { id: 'mantenimiento', codigo: 'mantenimiento', nombre: 'Mantenimiento y reconocimiento', descripcion: 'Registro de revisiones preventivas y reconocimientos.', categoria: 'Principal', activo: true },
  { id: 'catalogo', codigo: 'catalogo', nombre: 'Catálogo y canjes', descripcion: 'Exploración de premios y canje con el proveedor.', categoria: 'Puntos y premios', activo: true },
  { id: 'canjes', codigo: 'canjes', nombre: 'Mis canjes', descripcion: 'Seguimiento de pedidos canjeados y guías de entrega.', categoria: 'Puntos y premios', activo: true },
  { id: 'puntos', codigo: 'puntos', nombre: 'Mis puntos y categorías', descripcion: 'Saldo disponible, movimientos y progreso de categoría.', categoria: 'Puntos y premios', activo: true },
  { id: 'aceleradores', codigo: 'aceleradores', nombre: 'Aceleradores', descripcion: 'Campañas multiplicadoras vigentes y retos activos.', categoria: 'Puntos y premios', activo: true },
  { id: 'capacitaciones', codigo: 'capacitaciones', nombre: 'Capacitaciones', descripcion: 'Videos mensuales, exámenes técnicos y certificados.', categoria: 'Puntos y premios', activo: true },
  { id: 'resumen', codigo: 'resumen', nombre: 'Resumen del negocio', descripcion: 'Indicadores ejecutivos de compras y activaciones.', categoria: 'Negocio', activo: true },
  { id: 'equipo', codigo: 'equipo', nombre: 'Mi equipo', descripcion: 'Gestión y seguimiento de dependientes vinculados.', categoria: 'Negocio', activo: true },
  { id: 'tablero', codigo: 'tablero', nombre: 'Tablero de registro', descripcion: 'Avance mensual frente a metas de activación.', categoria: 'Negocio', activo: true },
  { id: 'garantias', codigo: 'garantias', nombre: 'Garantías (solo lectura)', descripcion: 'Consulta histórica de garantías registradas en el negocio.', categoria: 'Negocio', activo: true },
  { id: 'club', codigo: 'club', nombre: 'Club de la Energía', descripcion: 'Estado del nivel actual, reglas y metas del club.', categoria: 'Negocio', activo: true },
  { id: 'beneficios', codigo: 'beneficios', nombre: 'Beneficios', descripcion: 'Beneficios habilitados según nivel y solicitudes activas.', categoria: 'Negocio', activo: true },
  { id: 'viajes', codigo: 'viajes', nombre: 'Viajes', descripcion: 'Avance hacia metas anuales de viaje y postulaciones.', categoria: 'Negocio', activo: true },
  { id: 'clientes', codigo: 'clientes', nombre: 'Mis clientes', descripcion: 'Cartera de subdistribuidores y puntos atendidos.', categoria: 'Negocio', activo: true },
  { id: 'comunicaciones', codigo: 'comunicaciones', nombre: 'Comunicaciones', descripcion: 'Bandeja de anuncios comerciales y campañas oficiales.', categoria: 'Cuenta e información', activo: true },
  { id: 'perfil', codigo: 'perfil', nombre: 'Mi perfil y actualización de datos', descripcion: 'Datos personales, contraseña y preferencias de contacto.', categoria: 'Cuenta e información', activo: true },
  { id: 'terminos', codigo: 'terminos', nombre: 'Términos, LOPDP y preguntas frecuentes', descripcion: 'Textos legales vigentes, privacidad y ayuda.', categoria: 'Cuenta e información', activo: true },
];

export const PROFILES_SEED: ProfileMaster[] = [
  {
    id: 'perf-dependiente',
    nombre: 'Dependiente',
    segmento: 'Dependientes',
    descripcion: 'Personal de mostrador enfocado en registro de garantías, puntos y canjes.',
    modulosIds: [
      'inicio', 'activar', 'mantenimiento', 'catalogo', 'canjes',
      'puntos', 'aceleradores', 'capacitaciones', 'perfil', 'terminos',
    ],
    activo: true,
  },
  {
    id: 'perf-subdistribuidor',
    nombre: 'Subdistribuidor',
    segmento: 'Dependientes',
    descripcion: 'Comercializador independiente con acceso al programa de puntos y formación.',
    modulosIds: [
      'inicio', 'activar', 'mantenimiento', 'catalogo', 'canjes',
      'puntos', 'aceleradores', 'capacitaciones', 'perfil', 'terminos',
    ],
    activo: true,
  },
  {
    id: 'perf-distribuidor',
    nombre: 'Distribuidor',
    segmento: 'Clientes',
    descripcion: 'Socio estratégico con gestión de equipo, clientes, beneficios y viajes.',
    modulosIds: [
      'activar', 'mantenimiento', 'resumen', 'equipo', 'tablero', 'garantias',
      'club', 'beneficios', 'viajes', 'clientes', 'comunicaciones', 'perfil', 'terminos',
    ],
    activo: true,
  },
  {
    id: 'perf-mayorista',
    nombre: 'Mayorista',
    segmento: 'Clientes',
    descripcion: 'Cliente de alto volumen con gestión de equipo, beneficios y viajes.',
    modulosIds: [
      'activar', 'mantenimiento', 'resumen', 'equipo', 'tablero', 'garantias',
      'club', 'beneficios', 'viajes', 'comunicaciones', 'perfil', 'terminos',
    ],
    activo: true,
  },
  {
    id: 'perf-detallista',
    nombre: 'Detallista',
    segmento: 'Clientes',
    descripcion: 'Punto de venta especializado que combina programa de puntos y gestión comercial.',
    modulosIds: [
      'inicio', 'activar', 'mantenimiento', 'catalogo', 'canjes', 'puntos',
      'aceleradores', 'capacitaciones', 'resumen', 'tablero', 'garantias',
      'club', 'beneficios', 'viajes', 'comunicaciones', 'perfil', 'terminos',
    ],
    activo: true,
  },
];

export const BENEFIT_REQUESTS_SEED: BenefitRequest[] = [
  { id: 'sol-01', negocioId: 'neg-01', negocioNombre: 'ElectroAuto Sierra Norte', beneficioId: 'ben-01', beneficioNombre: 'Rótulo luminoso de fachada', fecha: '2026-12-18', estado: 'Enviada', comentario: 'Solicitud ingresada para sucursal Carapungo.' },
  { id: 'sol-02', negocioId: 'neg-02', negocioNombre: 'Centro Motriz del Pacífico', beneficioId: 'ben-09', beneficioNombre: 'Campaña geolocalizada en Meta', fecha: '2026-12-15', estado: 'En evaluación', comentario: 'Revisando presupuesto trimestral de pauta.' },
  { id: 'sol-03', negocioId: 'neg-03', negocioNombre: 'Autorepuestos Austro Sur', beneficioId: 'ben-17', beneficioNombre: 'Exhibidor metálico de piso', fecha: '2026-12-10', estado: 'Aprobada', comentario: 'Aprobado por gerencia comercial; coordinar despacho.' },
  { id: 'sol-04', negocioId: 'neg-04', negocioNombre: 'Energía Central Tungurahua', beneficioId: 'ben-25', beneficioNombre: 'Taller técnico presencial AGM y EFB', fecha: '2026-12-04', estado: 'Entregada', comentario: 'Jornada realizada con 14 técnicos certificados.' },
  { id: 'sol-05', negocioId: 'neg-05', negocioNombre: 'Red Baterías Manabí', beneficioId: 'ben-33', beneficioNombre: 'Cupo a convención anual nacional', fecha: '2026-11-29', estado: 'Rechazada', comentario: 'Nivel actual Plata; requiere nivel Diamante vigente.' },
  { id: 'sol-06', negocioId: 'neg-10', negocioNombre: 'Comercial Imbabura Motor', beneficioId: 'ben-19', beneficioNombre: 'Kit de señalética interior y probador', fecha: '2026-12-19', estado: 'En evaluación', comentario: 'Validando stock de probadores digitales.' },
];
