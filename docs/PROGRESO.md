# Progreso de implementación — Backoffice Club de la Energía

| Fase | Estado | Rama | Tag | Notas |
|---|---|---|---|---|
| Fase 0 · Reconocimiento y línea base | Completada | `chore/fase-00-reconocimiento` | `v0.1.0` | Línea base `baseline-prototipo`, mapa, guías, pruebas mínimas y hooks listos |
| Fase 1 · Maestros: módulos, perfiles y beneficios | Completada | `feat/fase-01-maestros` | `v0.2.0` | M1-M6 completados: 19 módulos, 5 perfiles, 38 beneficios, matriz, personalización y 6 solicitudes |
| Fase 2 · Participantes: desbloqueo y carga masiva | Completada | `feat/fase-02-participantes` | `v0.3.0` | P1-P5 completados: bloqueado/desbloquear, carga .csv/.xlsx, Excel, historial y ajuste por cédula |
| Fase 3 · Viajes y garantías | Completada | `feat/fase-03-viajes-garantias` | `v0.4.0` | V1, G1 y G2 completados: postulaciones/cupos, motivo obligatorio (>=10) y liberación de serie |
| Fase 4 · Verificación de lo pendiente | Completada | `fix/fase-04-verificacion` | `v0.5.0` | Verificados y completados los 12 puntos pendientes (ver detalle abajo) |
| Fase 5 · Cierre y regresión | Completada | `chore/fase-05-cierre` | `v0.6.0` | Regresión integral de 4 roles, tour demo actualizado, 21/21 pruebas y build en verde |
| Fase B0 · Reconocimiento Beneficios | Completada | `chore/fase-b0-reconocimiento` | `v0.7.0` | `docs/CAMBIOS-BENEFICIOS.md`, `docs/MAPA-BENEFICIOS.md`, `AGENTS.md` y scopes commit-msg |
| Fase B1 · Dominio Beneficios | Completada | `feat/fase-b1-dominio` | `v0.8.0` | Contrato, semilla B10 y reglas puras con pruebas en verde |
| Fase B2 · Plan y montos | Completada | `feat/fase-b2-plan-montos` | `v0.9.0` | B1 y B2: montos por nivel, editor de plan validado y retiro de unidades |
| Fase B3 · Ejecución y locales | Completada | `feat/fase-b3-ejecucion` | `v0.10.0` | B3, B4 y B5: registro por local con evidencia, anulación con motivo y vista por local |
| Fase B4 · Campañas, cierre y reporte | Completada | `feat/fase-b4-cierre-reporte` | `v0.11.0` | B6-B9: campañas con ventana de ajuste, cierre de periodo, reporte CSV/Excel + gráfico y permisos |
| Fase B7 · Cierre Beneficios | Completada | `chore/fase-b7-cierre` | `v0.12.0` | Recorrido demo (3 pasos), auditoría, 24/24 pruebas y build en verde |

## Registro de verificación · Fase 4

- **Comunicaciones:** completadas las 5 pestañas (`Campañas`, `Eventos` con 7 mensajes automáticos, `Plantillas` con vista previa multimedia, `Seguimiento` y `Consentimiento y baja`), selector de 8 eventos, modo de envío, frecuencia y reintentos.
- **Contenidos:** textos legales versionados verificados; WhatsApp oficial de soporte ahora editable directamente con Auditoría.
- **Reporte de metas:** etiqueta explícita `Cumple` / `No cumple` en pantalla y CSV, más vista tarjeta en móvil `< 768px`.
- **Segmentos:** alta de nuevo tipo y nuevo nivel, asignación de perfil por tipo, presupuesto de dependientes al 1,5 % de ventas y reglas de activación de beneficios.
- **Capacitaciones:** firmante, cargo y prefijo de folio editables, indicadores y exportación CSV, e interruptor `Puntos por capacitación` desactivado.
- **Aceleradores:** segmentación por tipo, perfil, nivel o cédula y cálculo de alcance en tiempo real.
- **Puntos:** fechas editables de vencimiento de puntos y reinicio de metas, más aviso `aplica desde la siguiente activación`.
- **Canjes y Analítica:** filtros de Canjes por estado, usuario, premio y fechas (solo lectura); selector de ventana 7 / 30 / 90 días en Analítica.
- **Configuración:** agregados valor del punto, intentos fallidos antes del bloqueo, duración de sesión y estados del canje.
- **Permisos, Auditoría y responsive:** matriz de permisos verificada y probada en `tests/verification.test.ts`; Auditoría inmutable con valores previos y nuevos.
