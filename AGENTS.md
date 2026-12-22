# Instrucciones para agentes — Backoffice Club de la Energía

Este es un proyecto EXISTENTE. Lee `docs/CAMBIOS.md` antes de actuar.

- No reescribas ni regeneres pantallas, estilos o datos que ya funcionan. Haz el cambio mínimo en el archivo donde ya vive la lógica.
- Antes de crear algo nuevo, busca si ya existe un componente, servicio o dato reutilizable.
- No cambies el stack, la estructura de carpetas ni las librerías. Adáptate a lo que hay.
- Solo frontend. Sin backend ni llamadas de red reales.
- Sin emojis. Iconos como los que ya usa el proyecto (`lucide-react`, trazo `1.75px`). Tipografías (`Barlow`, `Barlow Condensed`), colores y logos actuales intactos.
- Todo cambio de datos debe registrarse en Auditoría con valores previos y nuevos, como ya hace el panel.
- Trabaja una sola fase por orden. Al terminar corre los scripts de calidad del proyecto, actualiza `docs/PROGRESO.md` y detente.
- Git: sigue la sección 2 de `docs/CAMBIOS.md` (Conventional Commits, una rama por fase, `merge --no-ff` a `develop` y `main`, tag anotado y borrado de la rama de fase para conservar únicamente `main` y `develop`). Nunca uses `--force` ni `--no-verify`.
- Si algo no está claro, elige el supuesto más simple y regístralo en `docs/SUPUESTOS.md`.

## Reglas de Clean Code aplicables

- Archivos nuevos o extraídos deben mantenerse pequeños (objetivo <= 100 líneas, máximo 150 líneas cuando esté justificado) y con una única responsabilidad.
- No escribir comentarios que expliquen qué hace el código; usar nombres descriptivos. Solo se permite un comentario breve de una línea cuando explica un porqué no obvio.
- No dejar bloques comentados, código muerto, TODOs sin ticket ni `console.log` de depuración.
- Extraer piezas de UI reutilizables en `src/components/ui/` sin acoplarlas a lógica de negocio del dominio.
- No agregar dependencias innecesarias ni abstracciones especulativas (YAGNI).

## Reglas para Beneficios (Spec 3)
- Lee `docs/CAMBIOS-BENEFICIOS.md` antes de modificar Beneficios.
- Reemplaza solo la pantalla y la lógica de Beneficios; conserva `Solicitudes`, `Auditoría` y permisos.
- Usa el contrato exacto de la sección 4 (`PlanBeneficios`, `MontoPorNivel`, `Local`, `Periodo`, `Campana`, `Ejecucion`).
- Todo cambio de datos en Beneficios queda en Auditoría con valores previos y nuevos.
