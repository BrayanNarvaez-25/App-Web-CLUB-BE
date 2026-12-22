export type RoleId = 'administrador' | 'marketing' | 'soporte' | 'solo_lectura';

export type ModuleId =
  | 'dashboard'
  | 'dependientes'
  | 'negocios'
  | 'puntos'
  | 'aceleradores'
  | 'viajes'
  | 'capacitaciones'
  | 'canjes'
  | 'analitica_catalogo'
  | 'garantias'
  | 'comunicaciones'
  | 'push'
  | 'contenidos'
  | 'reportes'
  | 'reporte_metas'
  | 'segmentos'
  | 'modulos_app'
  | 'perfiles'
  | 'beneficios'
  | 'usuarios'
  | 'auditoria'
  | 'configuracion';

export type BatteryCode = 'FE' | 'HP' | 'HD' | 'SHD' | 'MP' | 'MHD' | 'EFB' | 'AGM';

export type NivelId = 'bronce' | 'plata' | 'oro' | 'diamante';

export type TipoNegocio = 'Distribuidor' | 'Mayorista' | 'Detallista';

export type SegmentoDependiente = 'Dependiente' | 'Subdistribuidor';

export interface Dependent {
  id: string;
  cedula: string;
  nombre: string;
  correo: string;
  telefono: string;
  negocioId: string;
  tienda: string;
  tipo: SegmentoDependiente;
  perfilId: string;
  estado: 'Activo' | 'Inactivo' | 'Pendiente' | 'Bloqueado';
  saldo: number;
  puntosPeriodo: number;
  activaciones: number;
  ultimoIngreso: string;
  aceptaPush: boolean;
  aceptaComunicaciones: boolean;
  beneficiosIndividuales: string[];
}

export interface Business {
  id: string;
  nombre: string;
  ciudad: string;
  provincia: string;
  tiendas: number;
  tipo: TipoNegocio;
  nivelId: NivelId;
  perfilId: string;
  puntosProyectados: number;
  metaAnualUnidades: number;
  comprasActuales: number;
  estado: 'Activo' | 'Inactivo';
  contacto: string;
  correo: string;
}

export interface BatteryPointRule {
  codigo: BatteryCode;
  nombre: string;
  puntosBase: number;
  factor: number;
  actualizadoEn: string;
}

export interface PointCategory {
  id: string;
  nombre: string;
  limiteSuperior: number | null; // null = sin tope
  descripcion: string;
}

export interface ManualAdjustment {
  id: string;
  fecha: string;
  dependienteId: string;
  dependienteNombre: string;
  puntos: number; // positivo o negativo
  motivo: string;
  usuario: string;
}

export interface Accelerator {
  id: string;
  nombre: string;
  condicion: string;
  dirigidoA: string;
  multiplicador: number;
  vigenciaInicio: string;
  vigenciaFin: string;
  estado: 'Activo' | 'Programado' | 'Pausado' | 'Finalizado';
  destacado: boolean;
}

export type TripApplicationStatus = 'Postulada' | 'En revisión' | 'Confirmada';

export interface TripApplication {
  id: string;
  negocioId: string;
  negocioNombre: string;
  destino: string;
  fecha: string;
  estado: TripApplicationStatus;
  comentario: string;
}

export interface TripDestinationQuota {
  destino: string;
  cupoMaximo: number;
}

export interface TripGoal {
  id: string;
  destino: string;
  negocioId: string;
  negocioNombre: string;
  metaAnual: number;
  compras: number;
  vigencia: string;
  estado: 'En camino' | 'Clasificado' | 'Pendiente';
}

export interface Training {
  id: string;
  titulo: string;
  mes: string;
  duracionMin: number;
  videoUrl: string;
  preguntas: number;
  puntajeMinimo: number;
  aprobados: number;
  inscritos: number;
  estado: 'Publicada' | 'Borrador' | 'Archivada';
  certificadoActivo: boolean;
  descripcion: string;
}

export interface Redemption {
  id: string;
  pedido: string;
  fecha: string;
  dependienteId: string;
  dependienteNombre: string;
  negocioNombre: string;
  premio: string;
  categoriaPremio: string;
  puntos: number;
  estado: 'Procesando' | 'Despachado' | 'Entregado' | 'Cancelado';
  guia: string;
  courier: string;
}

export interface Warranty {
  id: string;
  codigo: string;
  fecha: string;
  serieBateria: string;
  tipoBateria: BatteryCode;
  dependienteId: string;
  dependienteNombre: string;
  negocioId: string;
  negocioNombre: string;
  puntosOtorgados: number;
  estado: 'Vigente' | 'En revisión' | 'Anulada';
  serieEstado?: 'Registrada' | 'Liberada';
  motivoAnulacion?: string;
}

export interface Maintenance {
  id: string;
  codigo: string;
  fecha: string;
  serieBateria: string;
  tipoBateria: BatteryCode;
  dependienteNombre: string;
  negocioId: string;
  negocioNombre: string;
  tipoServicio: 'Revisión voltaje' | 'Carga preventiva' | 'Limpieza bornes' | 'Diagnóstico alternador';
  resultado: 'Aprobado' | 'Requiere seguimiento' | 'Reemplazo sugerido';
}

export interface Campaign {
  id: string;
  nombre: string;
  canal: 'Correo' | 'SMS' | 'WhatsApp';
  evento: string;
  plantilla: string;
  asunto: string;
  estado: 'Enviada' | 'Programada' | 'Borrador';
  fecha: string;
  enviados: number;
  abiertos: number;
  clics: number;
  bajas: number;
  modoEnvio?: 'Inmediato' | 'Programado' | 'Diferido';
  limiteFrecuencia?: string;
  reintentos?: number;
}

export interface AutomatedMessage {
  id: string;
  nombre: string;
  evento: string;
  canal: 'Correo' | 'SMS' | 'WhatsApp';
  activo: boolean;
}

export interface PushNotificationItem {
  id: string;
  titulo: string;
  mensaje: string;
  segmento: string;
  destinatarios: number;
  estado: 'Enviada' | 'Programada' | 'Borrador';
  fecha: string;
}

export interface LegalDocument {
  id: string;
  tipo: 'Términos y condiciones' | 'Política de privacidad' | 'Reglamento del Club';
  version: string;
  fechaPublicacion: string;
  contenido: string;
  publicadoPor: string;
  activa: boolean;
}

export interface FaqItem {
  id: string;
  categoria: string;
  pregunta: string;
  respuesta: string;
  activa: boolean;
}

export interface MonthlyGoalRecord {
  id: string;
  negocioId: string;
  negocioNombre: string;
  tipo: TipoNegocio;
  nivelId: NivelId;
  mes: string; // e.g. 'Ene 2026'
  metaActivacion: number;
  realActivacion: number;
  metaComercial: number;
  realComercial: number;
}

export interface SegmentDefinition {
  id: string;
  grupo: 'Dependientes' | 'Clientes';
  nombre: string;
  descripcion: string;
  perfilId?: string;
  activo: boolean;
}

export interface LevelRule {
  nivelId: NivelId;
  nombre: string;
  orden: number;
  presupuestoAnual: number;
  metasPorTipo: Record<TipoNegocio, { unidadesAnio: number; porcentajeRegistroMin: number }>;
}

export type AppModuleGroup = 'Principal' | 'Puntos y premios' | 'Negocio' | 'Cuenta e información';

export type BenefitCategory =
  | 'Branding y señalética'
  | 'Pauta digital'
  | 'Material POP'
  | 'Soporte y capacitación'
  | 'Experiencias y viajes';

export type BenefitRequestStatus =
  | 'Enviada'
  | 'En evaluación'
  | 'Aprobada'
  | 'Entregada'
  | 'Rechazada';

export interface AppModuleMaster {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  categoria: AppModuleGroup;
  activo: boolean;
}

export interface ProfileMaster {
  id: string;
  nombre: string;
  segmento: 'Dependientes' | 'Clientes';
  descripcion: string;
  modulosIds: string[];
  activo: boolean;
}

export interface BenefitMaster {
  id: string;
  nombre: string;
  categoria: BenefitCategory;
  nivelMinimo: NivelId;
  perfilesIds: string[];
  descripcion: string;
  activo: boolean;
}

export interface BenefitRequest {
  id: string;
  negocioId: string;
  negocioNombre: string;
  beneficioId: string;
  beneficioNombre: string;
  fecha: string;
  estado: BenefitRequestStatus;
  comentario: string;
}

export interface PanelUser {
  id: string;
  nombre: string;
  correo: string;
  cargo: string;
  rol: RoleId;
  estado: 'Activo' | 'Inactivo';
  ultimoAcceso: string;
}

export interface AuditEntry {
  id: string;
  fecha: string;
  usuario: string;
  rol: RoleId;
  modulo: string;
  accion: string;
  detalle: string;
}

export interface SystemSettings {
  valorPuntoUsd: number;
  plazoEntregaDias: number;
  reintentosExamen: number;
  vencimientoPuntosMeses: number;
  intentosFallidosBloqueo: number;
  duracionSesionMin: number;
  estadosCanje: string[];
  fechaVencimientoPuntos: string;
  fechaReinicioMetas: string;
  certificadoFirmante: string;
  certificadoCargo: string;
  certificadoPrefijoFolio: string;
  puntosPorCapacitacion: boolean;
  porcentajePresupuestoDependientes: number;
  reglaBeneficiosMetaActivacion: number;
  reglaBeneficiosMetaComercial: number;
  reglaBeneficiosMesesConsecutivos: number;
  correoSoporte: string;
  telefonoSoporte: string;
  whatsappSoporte: string;
  horarioAtencion: string;
  direccionMatriz: string;
}

export interface AppState {
  dependents: Dependent[];
  businesses: Business[];
  batteryRules: BatteryPointRule[];
  categories: PointCategory[];
  adjustments: ManualAdjustment[];
  accelerators: Accelerator[];
  trips: TripGoal[];
  tripApplications: TripApplication[];
  tripQuotas: TripDestinationQuota[];
  trainings: Training[];
  redemptions: Redemption[];
  warranties: Warranty[];
  maintenances: Maintenance[];
  campaigns: Campaign[];
  automatedMessages: AutomatedMessage[];
  pushNotifications: PushNotificationItem[];
  legalDocuments: LegalDocument[];
  faqs: FaqItem[];
  monthlyGoals: MonthlyGoalRecord[];
  segments: SegmentDefinition[];
  levels: LevelRule[];
  appModules: AppModuleMaster[];
  profiles: ProfileMaster[];
  benefits: BenefitMaster[];
  benefitRequests: BenefitRequest[];
  panelUsers: PanelUser[];
  auditLogs: AuditEntry[];
  settings: SystemSettings;
}

export interface ToastMessage {
  id: string;
  tipo: 'exito' | 'error' | 'info' | 'advertencia';
  titulo: string;
  detalle?: string;
}

export interface NavItemDef {
  id: ModuleId;
  label: string;
  group: string;
  iconName: string;
  description: string;
  roles: RoleId[];
}
