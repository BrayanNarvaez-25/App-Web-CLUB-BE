# Supuestos y decisiones registradas

## Supuestos del RFP a confirmar con el cliente (Sección 6 de CAMBIOS.md)

- El RFP no define cuáles son los 19 módulos ni sus grupos; la agrupación de M1 en cuatro grupos es propuesta.
- El RFP pide 38 beneficios en 5 categorías sin listarlos; las categorías y los beneficios son ficticios.
- La matriz de permisos agrupa Comunicaciones con Notificaciones push y Reporte de metas con Reportes por afinidad.
- Cupos, destinos y presupuestos son de ejemplo.

## Decisiones técnicas de Fase 0

- **Pruebas unitarias mínimas:** se utiliza el runner nativo de Node (`node --test` ejecutado vía `tsx --test`, dependencia ya instalada) para no agregar frameworks pesados innecesarios (YAGNI).
- **Hooks de Git:** se validan commits con Conventional Commits 1.0 y lint en pre-commit mediante hooks nativos de Git configurados en `.githooks/` (`core.hooksPath=.githooks`) o Husky/commitlint sin alterar dependencias productivas.
- **Convivencia con CLEANCODE.md:** se aplican las reglas de código limpio (archivos nuevos <= 100-150 líneas, sin emojis, sin comentarios redundantes, sin `console.log`, componentes UI reutilizables en `src/components/ui/`, ramas por fase) respetando la estructura y stack React + Vite existentes tal como indica `docs/CAMBIOS.md`.
- **Ramas de trabajo:** cada fase se desarrolla en su rama dedicada y al cerrarse se integra con `merge --no-ff` en `develop` y `main`, dejando únicamente `main` y `develop` activas.
