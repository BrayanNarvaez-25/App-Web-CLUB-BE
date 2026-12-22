# Mapa del repositorio — Backoffice Club de la Energía

Documento de reconocimiento técnico generado en la Fase 0. No incluye cambios funcionales.

## 1. Stack y scripts

- **Runtime y bundler:** Vite 8 (`vite`), React 19 (`react`, `react-dom`), TypeScript 7 (`typescript`), Tailwind CSS v4 (`@tailwindcss/vite`).
- **Iconos y gráficos:** `lucide-react` (trazo `1.75px`, sin emojis) y `recharts`.
- **Scripts en `package.json`:**
  - `npm run dev` — servidor local Vite en puerto `3000` (`--host=0.0.0.0`).
  - `npm run build` — compilación de producción (`vite build`, copia `src/assets` si existe).
  - `npm run preview` — vista previa del build de producción.
  - `npm run lint` — verificación estática de tipos (`tsc --noEmit`).
  - `npm run clean` — limpia `dist` y `server.js`.
  - `npm test` — ejecutor de pruebas unitarias (configurado en Fase 0 con `tsx --test`).

## 2. Estructura de carpetas

```text
App-Web-CLUB-BE/
  index.html                  # Punto de entrada HTML, fuentes Barlow y Barlow Condensed
  package.json                # Dependencias y scripts
  tsconfig.json               # Configuración TypeScript
  vite.config.ts              # Configuración Vite + Tailwind v4
  public/assets/aistudio/     # Logos oficiales de marca y spec original del prototipo
  docs/                       # Documentación de control (CAMBIOS, MAPA, PROGRESO, SUPUESTOS)
  src/
    main.tsx                  # Montaje React en #root
    App.tsx                   # Shell principal: login, layout, switch de 22 módulos, tour
    types.ts                  # Contratos TypeScript de todo el dominio (AppState y entidades)
    constants.ts              # Logos, roles, NAV_ITEMS, permisos, formateadores y exportToCsv
    index.css                 # Tokens CSS de marca, tipografía y utilidades visuales
    store/
      AppContext.tsx          # Estado global en memoria + localStorage, roles, auditoría y toasts
    data/
      seed.ts                 # Datos ficticios iniciales (40 dependientes, 12 negocios, etc.)
    components/
      layout/
        LoginScreen.tsx       # Pantalla de ingreso dividida con selector de rol demo
        Sidebar.tsx           # Navegación lateral negra colapsable (hover, pin, drawer móvil)
        Header.tsx            # Cabecera fija con buscador, alertas, selector de rol y tour
        DemoTour.tsx          # Recorrido guiado interactivo de 10 pasos
      ui/
        DataTable.tsx         # Tabla genérica con búsqueda, orden, paginación, CSV y vista tarjeta
        Modal.tsx             # Modal responsive con cierre por Escape y overlay
        ConfirmDialog.tsx     # Diálogo de confirmación para acciones destructivas
        PageHeader.tsx        # Encabezado estándar de cada módulo
        StatusLabel.tsx       # Etiquetas semánticas de estado
        ToastContainer.tsx    # Notificaciones emergentes
        BrandIcon.tsx         # Mapa de nombres de icono Lucide para el sidebar
    modules/                  # 22 módulos funcionales del backoffice
```

## 3. Dónde vive cada capacidad

- **Navegación (sin React Router):** estado `activeModule: ModuleId` en `src/store/AppContext.tsx` y renderizado por `switch (activeModule)` en `src/App.tsx`. La definición del menú (9 grupos y 22 módulos) vive en `NAV_ITEMS` y `NAV_GROUPS` en `src/constants.ts`.
- **Roles y permisos:** tipos `RoleId` (`administrador`, `marketing`, `soporte`, `solo_lectura`) en `src/types.ts`; metadatos en `ROLE_META`, acceso por módulo en `canAccessModule()` y permiso de escritura en `canWrite()` en `src/constants.ts`; bloqueo de escritura con toast en `guardWrite()` dentro de `src/store/AppContext.tsx`.
- **Datos simulados y persistencia:** generados en `createSeedState()` (`src/data/seed.ts`) y persistidos en `localStorage` bajo la clave `be_club_energia_backoffice_v1` en `src/store/AppContext.tsx` (con `try/catch` y función `resetDemo()`).
- **Auditoría:** helper `addAudit(modulo, accion, detalle)` en `src/store/AppContext.tsx`, que antepone entradas inmutables a `state.auditLogs`, visualizadas y exportables en `src/modules/AuditoriaModule.tsx`.
- **Tablas y modales reutilizables:** `src/components/ui/DataTable.tsx` (incluye exportación CSV via `exportToCsv` de `src/constants.ts` y paso a tarjetas en móvil `< 768px`), `src/components/ui/Modal.tsx` y `src/components/ui/ConfirmDialog.tsx`.
- **Importación CSV actual:** implementada como pegado de texto con vista previa en `src/modules/DependientesModule.tsx` (`handleValidateCsv`, `handleImportValidCsv`) y carga masiva de niveles en `src/modules/NegociosModule.tsx`.
- **Recorrido demo:** `src/components/layout/DemoTour.tsx` con `TOUR_STEPS` (10 pasos que navegan por módulos usando selectores `[data-tour="..."]`).

## 4. Los 22 módulos del panel (`src/modules/`)

| Grupo | Archivo | Responsabilidad actual |
|---|---|---|
| General | `DashboardModule.tsx` | KPIs, gráfico de activaciones, atención requerida, top distribuidores |
| Participantes | `DependientesModule.tsx` | CRUD dependientes, aprobación subdistribuidores, CSV pegado, beneficios individuales |
| Participantes | `NegociosModule.tsx` | Gestión de negocios, niveles, metas y carga masiva de niveles |
| Programa de puntos | `PuntosModule.tsx` | Puntos/factor por batería, rangos de categorías y ajustes manuales |
| Programa de puntos | `AceleradoresModule.tsx` | Campañas multiplicadoras por vigencia y audiencia |
| Programa de puntos | `ViajesModule.tsx` | Metas anuales de viaje y avance por negocio |
| Programa de puntos | `CapacitacionesModule.tsx` | Videos, exámenes mensuales, certificados (sin puntos) |
| Catálogo (proveedor) | `CanjesModule.tsx` | Consulta solo lectura de pedidos del proveedor y exportación CSV |
| Catálogo (proveedor) | `AnaliticaCatalogoModule.tsx` | Embudo de canje, premios destacados, búsquedas y puntos sin usar |
| Operación | `GarantiasModule.tsx` | Garantías (con anulación y reversión de puntos) y mantenimientos |
| Comunicación | `ComunicacionesModule.tsx` | Campañas por correo, SMS y WhatsApp, plantillas y bajas |
| Comunicación | `PushModule.tsx` | Envío segmentado de notificaciones push |
| Comunicación | `ContenidosModule.tsx` | Textos legales versionados, preguntas frecuentes y contacto |
| Análisis | `ReportesModule.tsx` | Descarga CSV de participantes, garantías, puntos, canjes y exámenes |
| Análisis | `ReporteMetasModule.tsx` | Cumplimiento de activación y comercial por negocio y mes |
| Maestros | `SegmentosModule.tsx` | Segmentos, tipos de negocio, niveles, presupuestos y metas |
| Maestros | `ModulosAppModule.tsx` | Catálogo de módulos visibles en la app móvil (8 actualmente) |
| Maestros | `PerfilesModule.tsx` | Perfiles y módulos asignados (4 actualmente) |
| Maestros | `BeneficiosModule.tsx` | Catálogo de beneficios por categoría, nivel y perfil (6 actualmente) |
| Sistema | `UsuariosModule.tsx` | Usuarios del panel y matriz de permisos |
| Sistema | `AuditoriaModule.tsx` | Historial inmutable de acciones en el panel |
| Sistema | `ConfiguracionModule.tsx` | Parámetros globales de operación y contacto |

## 5. Estado de pruebas antes de Fase 0

- No existía ninguna suite de pruebas automatizadas ni configuración de hooks de Git (`husky` / `commitlint`).
- Existía únicamente verificación de tipos (`npm run lint` -> `tsc --noEmit`) y build (`npm run build` -> `vite build`), ambos pasando sin errores sobre la línea base `baseline-prototipo`.
