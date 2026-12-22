# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Semantic Versioning](https://semver.org/lang/es/).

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
