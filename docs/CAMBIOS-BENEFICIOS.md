# Spec de cambios 3 · Beneficios de clientes (Backoffice)

Reemplaza la asignación por unidades del módulo **Beneficios** en `App-Web-CLUB-BE` por un esquema de **monto mensual por cliente** (modo `monto` o `categoria`), **Ejecución por local con evidencia**, **Campañas con ventana de ajuste**, **Cierre de periodo** y **Reporte CSV/Excel** (fases B0 a B4 y B7).

## Pestañas del módulo Beneficios
`Plan y montos` · `Ejecución` · `Campañas` · `Cierre de periodo` · `Reporte` · `Solicitudes`

## Requerimientos (B1–B10)
- **B1:** Plan y montos por nivel y cliente (modo `monto` o `categoria` con suma validada <= monto mensual, etiqueta `Personalizado`, Auditoría).
- **B2:** Retirar asignación por unidades; beneficios individuales quedan como detalle opcional de categoría.
- **B3:** Ejecución por cliente y periodo: resumen (asignado, ejecutado, saldo, avance), tabla y registro por local con evidencia (imagen/PDF simulado), validación de límite con autorización del Administrador con motivo.
- **B4:** Anular ejecución con motivo obligatorio (>= 10 caracteres, vacío al abrir) devolviendo el monto al saldo.
- **B5:** Vista por local dentro de Ejecución con total ejecutado por tienda y categoría.
- **B6:** Campañas editables únicamente en periodo `en_ajuste`; bloqueadas en `abierto` con aviso `"Se podrá editar al cerrar el periodo"`.
- **B7:** Cierre de periodo (`abierto` -> `en_ajuste` -> `cerrado`), traslado de saldo por cliente y reapertura solo por Administrador con motivo.
- **B8:** Reporte con filtros (periodo, cliente, tipo, nivel, local, categoría, estado), gráfico de barras ejecutado vs asignado y descarga CSV y Excel.
- **B9:** Permisos: Administrador y Marketing editan; Solo lectura consulta; Soporte no ve Ejecución, Campañas, Cierre ni Reporte; solo Administrador cierra y reabre.
- **B10:** Semilla realista (8 clientes con 2–4 locales, montos por nivel Diamante 1.550 / Oro 1.200 / Plata 800 / Bronce 450, 3 periodos, 25 campañas, ~60 ejecuciones, caso cercano al límite y caso con saldo en cero).
