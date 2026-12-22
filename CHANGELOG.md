# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Semantic Versioning](https://semver.org/lang/es/).

## [0.12.0] - 2026-12-22

### Changed
- Recorrido demo (`DemoTour.tsx`) actualizado con los 3 nuevos pasos de Beneficios: Plan y montos, Ejecución por local y Cierre de periodo + Reporte (Fase B7).

## [0.11.0] - 2026-12-22

### Added
- Pestañas `Campañas` (`CampanasTab.tsx`), `Cierre de periodo` (`CierrePeriodoTab.tsx`) y `Reporte` (`ReporteBeneficiosTab.tsx`) con bloqueo de campañas en periodo abierto, cierre/reapertura por Administrador con traslado de saldo, gráfico de barras y exportación CSV y Excel (B6–B9, Fase B4).

## [0.10.0] - 2026-12-22

### Added
- Pestaña `Ejecución` (`EjecucionTab.tsx`, `EjecucionFormModal.tsx`, `AnularEjecucionModal.tsx`) con resumen superior (asignado, ejecutado, saldo, avance), registro por local con evidencia, control de sobregiro con motivo de Administrador, anulación con motivo obligatorio y vista por local (B3, B4, B5, Fase B3).

## [0.9.0] - 2026-12-22

### Added
- Pestaña `Plan y montos` (`PlanMontosTab.tsx`, `PlanEditorModal.tsx`) con tabla editable por nivel/perfil, lista de clientes con etiqueta `Personalizado`, editor de modo `Monto`/`Categoría` con suma validada y registro en Auditoría (B1, B2, Fase B2).

## [0.8.0] - 2026-12-22

### Added
- Contrato de Beneficios (`src/types/benefitsContract.ts`), reglas de negocio (`src/domain/benefitsRules.ts`), semilla B10 con 8 clientes, 20 locales, 3 periodos, 25 campañas y 60 ejecuciones (`src/data/benefitsSeed.ts`), hook de estado con Auditoría (`src/store/useBenefitsStore.ts`) y pruebas unitarias (`tests/benefitsRules.test.ts`) (Fase B1).

## [0.7.0] - 2026-12-22

### Added
- Documentación de reconocimiento de Beneficios (`docs/CAMBIOS-BENEFICIOS.md`, `docs/MAPA-BENEFICIOS.md`), reglas en `AGENTS.md` y alcances `ejecucion` y `periodos` en `.githooks/commit-msg` (Fase B0).

## [0.6.0] - 2026-12-22

### Changed
- Actualizados textos del recorrido demo (`DemoTour.tsx`) para reflejar carga masiva `.csv`/`.xlsx`, desbloqueo de participantes, campañas por evento y anulación de garantías con motivo obligatorio y liberación de serie.

### Added
- Suite de regresión integral (`tests/regression.test.ts`) validando los 4 roles contra los 22 módulos, ausencia total de emojis y eliminación de nombres heredados en todo `src/`.

## [0.5.0] - 2026-12-22

### Added
- Comunicaciones ampliado a 5 pestañas (`Campañas`, `Eventos` con 7 mensajes automáticos con interruptor, `Plantillas` con vista previa multimedia, `Seguimiento` y `Consentimiento y baja`) y creación de campañas por 8 eventos con modo de envío, frecuencia y reintentos.
- Segmentos con alta de nuevos tipos y niveles, asignación de perfil por tipo, cálculo de presupuesto de dependientes (1,5 % de ventas) y reglas de activación de beneficios.
- Capacitaciones con configuración de certificado (firmante, cargo, prefijo de folio), indicadores, exportación CSV e interruptor `Puntos por capacitación` desactivado.
- Aceleradores con segmentación por tipo, perfil, nivel o cédula y cálculo de alcance en tiempo real.
- Puntos con fechas editables de vencimiento y reinicio de metas y aviso `aplica desde la siguiente activación`.
- Canjes con filtros por usuario, premio y fechas; Analítica del catálogo con selector de periodo a 7, 30 y 90 días.
- Configuración ampliada con valor del punto, intentos fallidos antes del bloqueo, duración de sesión y estados del canje.
- Pruebas de matriz de permisos y parámetros operativos (`tests/verification.test.ts`).

### Changed
- Contenidos permite editar directamente el WhatsApp oficial de soporte con registro en Auditoría.
- Reporte de metas muestra `Cumple` / `No cumple` en tabla, CSV y tarjetas móviles.

## [0.4.0] - 2026-12-22

### Added
- Pestaña `Postulaciones` en Viajes con 4 registros semilla en los estados `Postulada`, `En revisión` y `Confirmada`, cupos editables por destino, contador de ocupación y bloqueo al superar el cupo máximo.
- Estado explícito de serie (`Registrada` / `Liberada`) en Garantías con liberación automática al anular y registro `"serie liberada"` en Auditoría.
- Pruebas unitarias de Fase 3 (`tests/tripsWarranties.test.ts`).

### Fixed
- El modal de anulación de garantía ahora inicia con el campo de motivo vacío (placeholder informativo) y exige al menos 10 caracteres para habilitar `Anular y revertir puntos`.

## [0.3.0] - 2026-12-22

### Added
- Estado `Bloqueado` en Dependientes (2 usuarios en semilla, filtro y acción `Desbloquear` con confirmación, límite de intentos fallidos y Auditoría).
- Componente reutilizable `BulkUploadModal` con arrastrar/soltar y selector de archivos `.csv` y `.xlsx`, plantillas descargables, pegado de texto, vista previa con errores por fila e importación exclusiva de filas válidas (aplicado a Dependientes y Negocios y niveles).
- Exportación en Excel (`.xlsx`) y CSV para participantes y saldos desde Dependientes y Reportes.
- Modal de historial por participante con pestañas de garantías y movimientos de puntos.
- Ajuste manual de puntos con búsqueda por cédula, motivo obligatorio (botón deshabilitado sin motivo) y validación estricta de saldo no negativo.
- Pruebas unitarias de Fase 2 (`tests/participants.test.ts`).

## [0.2.0] - 2026-12-22

### Added
- Catálogo maestro ampliado a 19 módulos de la app en 4 grupos (`Principal`, `Puntos y premios`, `Negocio`, `Cuenta e información`) con remoción automática en perfiles al desactivar un módulo.
- 5 perfiles iniciales unificados (`Dependiente`, `Subdistribuidor`, `Distribuidor`, `Mayorista`, `Detallista`) con matriz inicial del RFP, edición, duplicación y validaciones de unicidad y usuarios asignados.
- 38 beneficios en 5 categorías (`Branding y señalética`, `Pauta digital`, `Material POP`, `Soporte y capacitación`, `Experiencias y viajes`), filtrables por categoría.
- Matriz beneficios x perfiles con interruptores, asignación individual por usuario con etiqueta `Personalizado` y pestaña `Solicitudes` con 6 registros semilla y flujo de estados con comentario obligatorio.
- Pruebas unitarias de reglas de dominio para Maestros (`tests/masters.test.ts`).

### Changed
- Eliminados los nombres heredados (`Cliente comercial`, `Cliente estratégico`, `Dependiente estándar`, `Subdistribuidor activo`) en datos y pantallas.

## [0.1.0] - 2026-12-22

### Added
- Línea base del prototipo existente etiquetada como `baseline-prototipo`.
- Documentación de control del proyecto: `AGENTS.md`, `docs/CAMBIOS.md`, `docs/MAPA.md`, `docs/PROGRESO.md` y `docs/SUPUESTOS.md`.
- Ejecutor de pruebas unitarias mínimo (`npm test` con `tsx --test`) y prueba base de permisos y semilla.
- Hooks de Git (`pre-commit` con verificación de tipos y `commit-msg` con validación de Conventional Commits 1.0).
