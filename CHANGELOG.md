# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Semantic Versioning](https://semver.org/lang/es/).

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
