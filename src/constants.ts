import { ModuleId, NavItemDef, RoleId } from './types';

export const BRAND_LOGOS = {
  // Logos oficiales adjuntos — no modificar, recolorear ni deformar
  horizontalColor: '/assets/aistudio/logoMesa_de_trabajo_1_2x_f1cf97f3.png',
  horizontalBlanco: '/assets/aistudio/lg-1Mesa_de_trabajo_2_6fff9d6c.png',
  horizontalNegro: '/assets/aistudio/lg-1Mesa_de_trabajo_3_b272c093.png',
  verticalColor: '/assets/aistudio/lg-1Mesa_de_trabajo_4_4e984577.png',
  verticalBlanco: '/assets/aistudio/lg-1Mesa_de_trabajo_5_6353c213.png',
  verticalNegro: '/assets/aistudio/lg-1Mesa_de_trabajo_6_f89a915b.png',
  cuadrado: '/assets/aistudio/iamgen_protadaMesa_de_trabajo_1_2x_c1073dd9.png',
} as const;

export const ROLE_META: Record<
  RoleId,
  { label: string; shortLabel: string; description: string; usuarioDemo: string; correoDemo: string }
> = {
  administrador: {
    label: 'Administrador',
    shortLabel: 'Admin',
    description: 'Acceso total a todos los módulos, maestros, usuarios y configuración.',
    usuarioDemo: 'Valeria Salazar',
    correoDemo: 'v.salazar@baterias-demo.ec',
  },
  marketing: {
    label: 'Marketing',
    shortLabel: 'Marketing',
    description: 'Todo excepto Usuarios, Configuración y maestros de Segmentos, Módulos y Perfiles.',
    usuarioDemo: 'Andrés Molina',
    correoDemo: 'a.molina@baterias-demo.ec',
  },
  soporte: {
    label: 'Soporte',
    shortLabel: 'Soporte',
    description: 'Acceso operativo a Dashboard, Dependientes, Negocios, Canjes y Garantías.',
    usuarioDemo: 'Carolina Paredes',
    correoDemo: 'c.paredes@baterias-demo.ec',
  },
  solo_lectura: {
    label: 'Solo lectura',
    shortLabel: 'Lectura',
    description: 'Consulta todo menos Usuarios y Configuración. No puede guardar cambios.',
    usuarioDemo: 'Fernando Cabrera',
    correoDemo: 'f.cabrera@baterias-demo.ec',
  },
};

export const NAV_ITEMS: NavItemDef[] = [
  // General
  {
    id: 'dashboard',
    label: 'Dashboard',
    group: 'General',
    iconName: 'LayoutDashboard',
    description: 'Indicadores clave, activaciones, alertas y desempeño del Club.',
    roles: ['administrador', 'marketing', 'soporte', 'solo_lectura'],
  },
  // Participantes
  {
    id: 'dependientes',
    label: 'Dependientes',
    group: 'Participantes',
    iconName: 'Users',
    description: 'Registro, aprobación, saldos, carga CSV y beneficios individuales.',
    roles: ['administrador', 'marketing', 'soporte', 'solo_lectura'],
  },
  {
    id: 'negocios',
    label: 'Negocios y niveles',
    group: 'Participantes',
    iconName: 'Store',
    description: 'Distribuidores, tiendas, puntos proyectados y asignación de niveles.',
    roles: ['administrador', 'marketing', 'soporte', 'solo_lectura'],
  },
  // Programa de puntos
  {
    id: 'puntos',
    label: 'Puntos y categorías',
    group: 'Programa de puntos',
    iconName: 'Award',
    description: 'Reglas por tipo de batería, rangos de categorías y ajustes manuales.',
    roles: ['administrador', 'marketing', 'solo_lectura'],
  },
  {
    id: 'aceleradores',
    label: 'Aceleradores',
    group: 'Programa de puntos',
    iconName: 'Rocket',
    description: 'Campañas multiplicadoras de puntos por vigencia y audiencia.',
    roles: ['administrador', 'marketing', 'solo_lectura'],
  },
  {
    id: 'viajes',
    label: 'Viajes',
    group: 'Programa de puntos',
    iconName: 'Plane',
    description: 'Metas anuales, compras, sobrecumplimiento y avance por destino.',
    roles: ['administrador', 'marketing', 'solo_lectura'],
  },
  {
    id: 'capacitaciones',
    label: 'Capacitaciones',
    group: 'Programa de puntos',
    iconName: 'GraduationCap',
    description: 'Videos y exámenes mensuales sin otorgamiento de puntos.',
    roles: ['administrador', 'marketing', 'solo_lectura'],
  },
  // Catálogo (proveedor)
  {
    id: 'canjes',
    label: 'Canjes',
    group: 'Catálogo (proveedor)',
    iconName: 'Package',
    description: 'Pedidos recibidos en solo lectura desde la API del proveedor.',
    roles: ['administrador', 'marketing', 'soporte', 'solo_lectura'],
  },
  {
    id: 'analitica_catalogo',
    label: 'Analítica',
    group: 'Catálogo (proveedor)',
    iconName: 'BarChart3',
    description: 'Embudo de canje, premios destacados, búsquedas y puntos sin usar.',
    roles: ['administrador', 'marketing', 'solo_lectura'],
  },
  // Operación
  {
    id: 'garantias',
    label: 'Garantías y mantenimientos',
    group: 'Operación',
    iconName: 'BatteryCharging',
    description: 'Control de garantías activas, reversiones y mantenimientos.',
    roles: ['administrador', 'marketing', 'soporte', 'solo_lectura'],
  },
  // Comunicación
  {
    id: 'comunicaciones',
    label: 'Comunicaciones',
    group: 'Comunicación',
    iconName: 'Megaphone',
    description: 'Campañas por correo, SMS y WhatsApp, plantillas y bajas.',
    roles: ['administrador', 'marketing', 'solo_lectura'],
  },
  {
    id: 'push',
    label: 'Notificaciones push',
    group: 'Comunicación',
    iconName: 'Bell',
    description: 'Envíos segmentados y programados para usuarios que aceptaron.',
    roles: ['administrador', 'marketing', 'solo_lectura'],
  },
  {
    id: 'contenidos',
    label: 'Contenidos',
    group: 'Comunicación',
    iconName: 'FileText',
    description: 'Textos legales versionados, preguntas frecuentes y contacto.',
    roles: ['administrador', 'marketing', 'solo_lectura'],
  },
  // Análisis
  {
    id: 'reportes',
    label: 'Reportes',
    group: 'Análisis',
    iconName: 'LineChart',
    description: 'Exportación CSV de participantes, garantías, puntos, canjes y exámenes.',
    roles: ['administrador', 'marketing', 'solo_lectura'],
  },
  {
    id: 'reporte_metas',
    label: 'Reporte de metas',
    group: 'Análisis',
    iconName: 'Target',
    description: 'Cumplimiento de activación y comercial por negocio y mes.',
    roles: ['administrador', 'marketing', 'solo_lectura'],
  },
  // Maestros
  {
    id: 'segmentos',
    label: 'Segmentos, tipos y niveles',
    group: 'Maestros',
    iconName: 'Network',
    description: 'Estructura comercial, presupuestos y metas por nivel y tipo.',
    roles: ['administrador', 'solo_lectura'],
  },
  {
    id: 'modulos_app',
    label: 'Módulos',
    group: 'Maestros',
    iconName: 'Blocks',
    description: 'Catálogo de módulos visibles en la aplicación móvil.',
    roles: ['administrador', 'solo_lectura'],
  },
  {
    id: 'perfiles',
    label: 'Perfiles',
    group: 'Maestros',
    iconName: 'IdCard',
    description: 'Configuración de perfiles y módulos habilitados por cada uno.',
    roles: ['administrador', 'solo_lectura'],
  },
  {
    id: 'beneficios',
    label: 'Beneficios',
    group: 'Maestros',
    iconName: 'Gift',
    description: 'Beneficios por categoría, nivel mínimo y perfiles asociados.',
    roles: ['administrador', 'marketing', 'solo_lectura'],
  },
  // Sistema
  {
    id: 'usuarios',
    label: 'Usuarios y roles',
    group: 'Sistema',
    iconName: 'ShieldCheck',
    description: 'Gestión de usuarios del panel y matriz de permisos.',
    roles: ['administrador'],
  },
  {
    id: 'auditoria',
    label: 'Auditoría',
    group: 'Sistema',
    iconName: 'History',
    description: 'Registro histórico inmutable de acciones realizadas en el panel.',
    roles: ['administrador', 'marketing', 'solo_lectura'],
  },
  {
    id: 'configuracion',
    label: 'Configuración',
    group: 'Sistema',
    iconName: 'Settings',
    description: 'Parámetros globales de entregas, exámenes, puntos y contacto.',
    roles: ['administrador'],
  },
];

export const NAV_GROUPS = [
  'General',
  'Participantes',
  'Programa de puntos',
  'Catálogo (proveedor)',
  'Operación',
  'Comunicación',
  'Análisis',
  'Maestros',
  'Sistema',
] as const;

export function canAccessModule(role: RoleId, moduleId: ModuleId): boolean {
  const item = NAV_ITEMS.find((n) => n.id === moduleId);
  return item ? item.roles.includes(role) : false;
}

export function canWrite(role: RoleId): boolean {
  return role !== 'solo_lectura';
}

export function canEditModule(role: RoleId, moduleId: ModuleId): boolean {
  if (!canAccessModule(role, moduleId) || !canWrite(role)) return false;
  if (moduleId === 'canjes' || moduleId === 'auditoria') return false;
  if (moduleId === 'dashboard') return role === 'administrador';
  return true;
}

export const NIVEL_LABELS: Record<string, string> = {
  bronce: 'Bronce',
  plata: 'Plata',
  oro: 'Oro',
  diamante: 'Diamante',
};

export const MONTH_OPTIONS = ['Jul 2026', 'Ago 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dic 2026'];

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('es-EC').format(Math.round(n));
}

export function formatCurrency(n: number): string {
  return new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number | boolean | null | undefined)[][]) {
  const escape = (val: string | number | boolean | null | undefined) => {
    const s = val == null ? '' : String(val);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
