import { BenefitMaster } from '../types';

const ALL_CLIENTS = ['perf-distribuidor', 'perf-mayorista', 'perf-detallista'];
const TOP_CLIENTS = ['perf-distribuidor', 'perf-mayorista'];
const ALL_PROFILES = [
  'perf-dependiente',
  'perf-subdistribuidor',
  'perf-distribuidor',
  'perf-mayorista',
  'perf-detallista',
];
const FIELD_PROFILES = ['perf-dependiente', 'perf-subdistribuidor', 'perf-detallista'];

export const BENEFITS_SEED: BenefitMaster[] = [
  { id: 'ben-01', nombre: 'Rótulo luminoso de fachada', categoria: 'Branding y señalética', nivelMinimo: 'oro', perfilesIds: ALL_CLIENTS, descripcion: 'Instalación de letrero institucional retroiluminado en fachada.', activo: true },
  { id: 'ben-02', nombre: 'Pintura integral de fachada', categoria: 'Branding y señalética', nivelMinimo: 'oro', perfilesIds: TOP_CLIENTS, descripcion: 'Adecuación cromática oficial de marca en local principal.', activo: true },
  { id: 'ben-03', nombre: 'Vinilo microperforado para vitrinas', categoria: 'Branding y señalética', nivelMinimo: 'bronce', perfilesIds: ALL_CLIENTS, descripcion: 'Gráfica exterior con protección UV y diseño de temporada.', activo: true },
  { id: 'ben-04', nombre: 'Tótem exterior de identificación', categoria: 'Branding y señalética', nivelMinimo: 'diamante', perfilesIds: TOP_CLIENTS, descripcion: 'Estructura vertical exterior de alta visibilidad en vía principal.', activo: true },
  { id: 'ben-05', nombre: 'Señalética de zonas de servicio', categoria: 'Branding y señalética', nivelMinimo: 'plata', perfilesIds: ALL_CLIENTS, descripcion: 'Placas de diagnóstico, instalación y reciclaje responsable.', activo: true },
  { id: 'ben-06', nombre: 'Rotulación parcial de vehículo de reparto', categoria: 'Branding y señalética', nivelMinimo: 'oro', perfilesIds: TOP_CLIENTS, descripcion: 'Identidad de marca aplicada en furgoneta o camioneta comercial.', activo: true },
  { id: 'ben-07', nombre: 'Cenefa corporativa para mostrador', categoria: 'Branding y señalética', nivelMinimo: 'bronce', perfilesIds: ALL_CLIENTS, descripcion: 'Cabezal rígido de marca para área de atención al público.', activo: true },
  { id: 'ben-08', nombre: 'Placa oficial de punto autorizado', categoria: 'Branding y señalética', nivelMinimo: 'bronce', perfilesIds: ALL_PROFILES, descripcion: 'Acreditación visible de distribuidor o punto certificado.', activo: true },

  { id: 'ben-09', nombre: 'Campaña geolocalizada en Meta', categoria: 'Pauta digital', nivelMinimo: 'plata', perfilesIds: ALL_CLIENTS, descripcion: 'Pauta pagada con radio local hacia el punto de venta.', activo: true },
  { id: 'ben-10', nombre: 'Pauta de búsqueda local en Google', categoria: 'Pauta digital', nivelMinimo: 'oro', perfilesIds: TOP_CLIENTS, descripcion: 'Anuncios por intención de compra de baterías en la ciudad.', activo: true },
  { id: 'ben-11', nombre: 'Optimización de ficha Google Business', categoria: 'Pauta digital', nivelMinimo: 'bronce', perfilesIds: ALL_CLIENTS, descripcion: 'Configuración de horarios, fotos y enlace directo a WhatsApp.', activo: true },
  { id: 'ben-12', nombre: 'Paquete mensual de piezas para redes', categoria: 'Pauta digital', nivelMinimo: 'bronce', perfilesIds: ALL_PROFILES, descripcion: 'Artes editables de temporada listos para estados y publicaciones.', activo: true },
  { id: 'ben-13', nombre: 'Video promocional personalizado del local', categoria: 'Pauta digital', nivelMinimo: 'oro', perfilesIds: TOP_CLIENTS, descripcion: 'Cápsula vertical de 30 segundos adaptada para reels.', activo: true },
  { id: 'ben-14', nombre: 'Landing comercial con botón de WhatsApp', categoria: 'Pauta digital', nivelMinimo: 'plata', perfilesIds: ALL_CLIENTS, descripcion: 'Página rápida con catálogo destacado y contacto directo.', activo: true },
  { id: 'ben-15', nombre: 'Campaña de remarketing estacional', categoria: 'Pauta digital', nivelMinimo: 'diamante', perfilesIds: TOP_CLIENTS, descripcion: 'Impacto digital en temporadas de feriados y retorno a clases.', activo: true },
  { id: 'ben-16', nombre: 'Bono de pauta cooperativa 50/50', categoria: 'Pauta digital', nivelMinimo: 'plata', perfilesIds: ALL_CLIENTS, descripcion: 'Cofinanciamiento de campañas digitales aprobadas por marca.', activo: true },

  { id: 'ben-17', nombre: 'Exhibidor metálico de piso', categoria: 'Material POP', nivelMinimo: 'plata', perfilesIds: ALL_CLIENTS, descripcion: 'Mueble reforzado con capacidad para 12 baterías.', activo: true },
  { id: 'ben-18', nombre: 'Uniformes técnicos de mostrador', categoria: 'Material POP', nivelMinimo: 'bronce', perfilesIds: ALL_PROFILES, descripcion: 'Camisetas polo y gorras oficiales para el equipo de ventas.', activo: true },
  { id: 'ben-19', nombre: 'Kit de señalética interior y probador', categoria: 'Material POP', nivelMinimo: 'plata', perfilesIds: ALL_CLIENTS, descripcion: 'Afiches técnicos, tabla de aplicaciones y soporte de probador.', activo: true },
  { id: 'ben-20', nombre: 'Banderolas exteriores de alto tráfico', categoria: 'Material POP', nivelMinimo: 'bronce', perfilesIds: ALL_CLIENTS, descripcion: 'Juego de banderolas tipo vela con base estable.', activo: true },
  { id: 'ben-21', nombre: 'Carpa promocional para activaciones', categoria: 'Material POP', nivelMinimo: 'oro', perfilesIds: TOP_CLIENTS, descripcion: 'Carpa plegable 3x3 metros con marca oficial para eventos.', activo: true },
  { id: 'ben-22', nombre: 'Guía impresa de aplicaciones vehiculares', categoria: 'Material POP', nivelMinimo: 'bronce', perfilesIds: ALL_PROFILES, descripcion: 'Manual de referencia rápida por marca, modelo y año.', activo: true },
  { id: 'ben-23', nombre: 'Kit de obsequios para cliente final', categoria: 'Material POP', nivelMinimo: 'plata', perfilesIds: FIELD_PROFILES, descripcion: 'Llaveros, ambientadores y fundas para campañas de mostrador.', activo: true },
  { id: 'ben-24', nombre: 'Mostrador portátil de diagnóstico', categoria: 'Material POP', nivelMinimo: 'oro', perfilesIds: ALL_CLIENTS, descripcion: 'Estación móvil ligera para revisiones gratuitas en tienda.', activo: true },

  { id: 'ben-25', nombre: 'Taller técnico presencial AGM y EFB', categoria: 'Soporte y capacitación', nivelMinimo: 'plata', perfilesIds: ALL_CLIENTS, descripcion: 'Sesión práctica en ciudad con especialista de ingeniería.', activo: true },
  { id: 'ben-26', nombre: 'Certificado técnico mensual avalado', categoria: 'Soporte y capacitación', nivelMinimo: 'bronce', perfilesIds: ALL_PROFILES, descripcion: 'Diploma digital descargable al aprobar la evaluación mensual.', activo: true },
  { id: 'ben-27', nombre: 'Soporte técnico prioritario en 24 horas', categoria: 'Soporte y capacitación', nivelMinimo: 'oro', perfilesIds: ALL_CLIENTS, descripcion: 'Canal preferente para validación de garantías complejas.', activo: true },
  { id: 'ben-28', nombre: 'Préstamo de probador digital de alternador', categoria: 'Soporte y capacitación', nivelMinimo: 'oro', perfilesIds: ALL_CLIENTS, descripcion: 'Equipo de diagnóstico con impresora térmica para el taller.', activo: true },
  { id: 'ben-29', nombre: 'Clínica comercial para fuerza de ventas', categoria: 'Soporte y capacitación', nivelMinimo: 'plata', perfilesIds: ALL_PROFILES, descripcion: 'Entrenamiento práctico en argumentos de venta y retención.', activo: true },
  { id: 'ben-30', nombre: 'Auditoría técnica de almacenamiento', categoria: 'Soporte y capacitación', nivelMinimo: 'diamante', perfilesIds: TOP_CLIENTS, descripcion: 'Visita semestral de rotación FIFO y control de voltaje en bodega.', activo: true },
  { id: 'ben-31', nombre: 'Asesoría de protocolo de garantías', categoria: 'Soporte y capacitación', nivelMinimo: 'bronce', perfilesIds: FIELD_PROFILES, descripcion: 'Acompañamiento remoto para reducir rechazos de registro.', activo: true },

  { id: 'ben-32', nombre: 'Acceso preferente a catálogo de premios', categoria: 'Experiencias y viajes', nivelMinimo: 'bronce', perfilesIds: FIELD_PROFILES, descripcion: 'Canje permanente con despacho a nivel nacional.', activo: true },
  { id: 'ben-33', nombre: 'Cupo a convención anual nacional', categoria: 'Experiencias y viajes', nivelMinimo: 'diamante', perfilesIds: TOP_CLIENTS, descripcion: 'Invitación oficial para gerencia y premiación de la red.', activo: true },
  { id: 'ben-34', nombre: 'Viaje de incentivo regional todo incluido', categoria: 'Experiencias y viajes', nivelMinimo: 'oro', perfilesIds: ALL_CLIENTS, descripcion: 'Participación sujeta a cumplimiento de meta anual de compras.', activo: true },
  { id: 'ben-35', nombre: 'Visita guiada a planta industrial', categoria: 'Experiencias y viajes', nivelMinimo: 'plata', perfilesIds: ALL_PROFILES, descripcion: 'Recorrido técnico por procesos de fabricación y laboratorio.', activo: true },
  { id: 'ben-36', nombre: 'Cena anual de reconocimiento zonal', categoria: 'Experiencias y viajes', nivelMinimo: 'plata', perfilesIds: ALL_CLIENTS, descripcion: 'Encuentro con ejecutivos y entrega de galardones regionales.', activo: true },
  { id: 'ben-37', nombre: 'Experiencia deportiva VIP de marca', categoria: 'Experiencias y viajes', nivelMinimo: 'oro', perfilesIds: TOP_CLIENTS, descripcion: 'Entradas preferenciales para eventos auspiciados en el país.', activo: true },
  { id: 'ben-38', nombre: 'Bono de acompañamiento en viajes', categoria: 'Experiencias y viajes', nivelMinimo: 'diamante', perfilesIds: TOP_CLIENTS, descripcion: 'Cupo adicional para acompañante al superar el 115 % de meta.', activo: true },
];
