# Spec de cambios 2 · Backoffice web Club de la Energía (Baterías Ecuador)

Este documento **no pide construir el backoffice de nuevo**. El panel ya existe como prototipo funcional. Aquí solo se listan los **cambios** para cumplir el RFP v2.0 (19/11/2026), por fases y con Git. Alcance: solo frontend, sin backend.

## 0. Cómo usar este documento con Antigravity

1. Abrir en Antigravity el repositorio **existente** del backoffice. Copiar este archivo a `docs/CAMBIOS.md`.
2. Crear (o completar) `AGENTS.md` con el bloque 0.1.
3. Ejecutar **una fase por vez** con el prompt 0.2. Al terminar, el agente se detiene; revisas en el navegador y recién lanzas la siguiente.
4. Si tu versión ofrece modo de planificación, úsalo y revisa el plan antes de aprobar.

### 0.1 Bloque para AGENTS.md

```
Este es un proyecto EXISTENTE. Lee docs/CAMBIOS.md antes de actuar.
- No reescribas ni regeneres pantallas, estilos o datos que ya funcionan. Haz el cambio mínimo en el archivo donde ya vive la lógica.
- Antes de crear algo nuevo, busca si ya existe un componente, servicio o dato reutilizable.
- No cambies el stack, la estructura de carpetas ni las librerías. Adáptate a lo que hay.
- Solo frontend. Sin backend ni llamadas de red reales.
- Sin emojis. Iconos como los que ya usa el proyecto. Tipografías, colores y logos actuales intactos.
- Todo cambio de datos debe registrarse en Auditoría con valores previos y nuevos, como ya hace el panel.
- Trabaja una sola fase por orden. Al terminar corre los scripts de calidad del proyecto, actualiza docs/PROGRESO.md y detente.
- Git: sigue la sección 2 (Conventional Commits, una rama por fase, merge --no-ff y tag). Nunca uses --force ni --no-verify.
- Si algo no está claro, elige el supuesto más simple y regístralo en docs/SUPUESTOS.md.
```

### 0.2 Prompt para cada fase

```
Ejecuta la FASE N de docs/CAMBIOS.md.
1. Crea la rama indicada desde main actualizado.
2. Aplica solo los cambios de esa fase, con commits pequeños según la sección 2.
3. Verifica los criterios de aceptación de cada cambio, corre los scripts de calidad y las pruebas.
4. Actualiza docs/PROGRESO.md y CHANGELOG.md.
5. Haz merge --no-ff a main, crea el tag indicado y detente. Resume qué cambió y qué quedó pendiente.
```

## 1. Lo que ya cumple y no se toca

No modificar, salvo para integrar un cambio de abajo:
- Estética actual: sidebar negro que abre con el mouse y cierra al quitarlo, área clara, Barlow y Barlow Condensed, colores y logos de marca, login dividido, recorrido demo de 10 pasos, sin emojis.
- Los **22 módulos** y su menú agrupado.
- **Roles:** Marketing, Soporte y Solo lectura ven los módulos que marca la matriz del RFP; Solo lectura no puede guardar y muestra "Acción no permitida".
- Dashboard, Negocios y niveles, Puntos y categorías, Aceleradores, Capacitaciones (sin puntos), Canjes en solo lectura, Analítica, Comunicaciones, Notificaciones push, Contenidos, Reportes, Reporte de metas, Segmentos, Usuarios y roles, Auditoría y Configuración.
- Viajes con avance por cliente y meta editable.
- Anulación de garantía que revierte los puntos.
- Aprobación de subdistribuidores, restablecer clave, desactivar y beneficios individuales en Dependientes.

## 2. Estándares de Git

- **Línea base:** si no hay repositorio, `git init -b main` y un commit `chore(repo): línea base del prototipo existente`. Con `git status` limpio, crear el tag `baseline-prototipo`. Si hay cambios sin guardar, preguntar antes de seguir.
- **Ramas:** `main` siempre compila. Una rama por fase: `feat/…` o `fix/…` según corresponda (nombres en la tabla de fases). Cambios menores: `chore/…`, `docs/…`, `test/…`, `refactor/…`.
- **Commits (Conventional Commits 1.0):** `tipo(alcance): descripción`. Tipos: `feat`, `fix`, `refactor`, `style`, `test`, `docs`, `chore`, `build`, `ci`, `perf`. Descripción en español, imperativo, minúscula, sin punto final, máximo 72 caracteres. Alcances: `dependientes`, `modulos`, `perfiles`, `beneficios`, `viajes`, `garantias`, `auditoria`, `permisos`, `segmentos`, `comunicaciones`, `reportes`, `dominio`, `repo`. Pie opcional `Refs: RFP F17`.
- **Atómicos:** un cambio lógico por commit, cada uno compila. Prohibidos `wip`, `varios` y `fix` sin alcance.
- **Ejemplos:** `feat(modulos): ampliar el maestro a 19 módulos en cuatro grupos` · `fix(garantias): exigir motivo al anular y liberar la serie` · `feat(dependientes): desbloquear usuarios tras intentos fallidos` · `feat(beneficios): agregar la pestaña de solicitudes`.
- **Hooks:** si el proyecto aún no tiene Husky y commitlint, agregarlos en la Fase 0 en un commit `chore(repo)` aparte (pre-commit con lint, commit-msg con commitlint). Si ya existen, no tocarlos.
- **Cierre de fase:** calidad en verde, `git merge --no-ff <rama>`, tag anotado de la tabla, borrar la rama local. Con remoto, abrir Pull Request en lugar del merge local.
- **Tags:** si ya hay tags de versión, seguir su numeración subiendo el minor por fase. Si no, la base es `v0.1.0` y cada fase sube el minor. La tabla usa esa segunda numeración.
- **CHANGELOG.md:** formato Keep a Changelog, una entrada por fase.
- **Prohibido:** `git push --force`, `--no-verify`, reescribir historia de `main`, `git add .` sin revisar `git status`, subir `.env` ni `node_modules`.

## 3. Cambios por fase

| Fase | Contenido | Rama | Tag |
|---|---|---|---|
| 0 | Reconocimiento y línea base | `chore/fase-00-reconocimiento` | `v0.1.0` |
| 1 | Maestros: módulos, perfiles y beneficios | `feat/fase-01-maestros` | `v0.2.0` |
| 2 | Participantes: desbloqueo y carga masiva | `feat/fase-02-participantes` | `v0.3.0` |
| 3 | Viajes y garantías | `feat/fase-03-viajes-garantias` | `v0.4.0` |
| 4 | Verificación de lo pendiente | `fix/fase-04-verificacion` | `v0.5.0` |
| 5 | Cierre y regresión | `chore/fase-05-cierre` | `v0.6.0` |

### Fase 0 · Reconocimiento y línea base
**Sin cambiar funcionalidad.** Leer el repositorio y escribir `docs/MAPA.md` con: stack y scripts, estructura de carpetas, dónde está cada cosa (rutas, roles y permisos, módulos del panel, datos simulados, auditoría, tablas y modales reutilizables, importación de CSV, recorrido demo) y qué pruebas existen. Dejar listos los scripts de calidad y, si no hay, agregar un ejecutor de pruebas mínimo en un commit `chore(repo)` aparte. Crear `docs/PROGRESO.md`, `docs/SUPUESTOS.md` y `CHANGELOG.md`. Aplicar la línea base de la sección 2.
*Criterio de salida:* `MAPA.md` completo, tag `baseline-prototipo` creado, nada de funcionalidad modificada.

### Fase 1 · Maestros: módulos, perfiles y beneficios
| ID | Cambio | RFP | Aceptación |
|---|---|---|---|
| M1 | **Módulos: de 8 a 19 en cuatro grupos.** Hoy dice "8 de 8 activos". Cargar los 19 módulos de la app (ids de la sección 4), cada uno con estado Activo o Inactivo, agrupados así: **Principal** (Inicio, Registrar garantía, Mantenimiento y reconocimiento); **Puntos y premios** (Catálogo y canjes, Mis canjes, Mis puntos y categorías, Aceleradores, Capacitaciones); **Negocio** (Resumen, Mi equipo, Tablero, Garantías, Club, Beneficios, Viajes, Mis clientes); **Cuenta e información** (Comunicaciones, Mi perfil y actualización de datos, Términos, LOPDP y preguntas frecuentes). Un módulo inactivo deja de mostrarse y no se puede asignar a un perfil | F17, RF-ADM-MOD-01 y 02 | Se ven 19 módulos en 4 grupos; desactivar uno lo quita de los perfiles que lo tenían |
| M2 | **Perfiles: de 4 a 5 iniciales, uno por tipo,** con nombres **Dependiente, Subdistribuidor, Distribuidor, Mayorista y Detallista** (hoy "Dependiente estándar", "Cliente comercial", etc.). Cargar la matriz de módulos de la sección 4 como configuración inicial. Mantener editar y duplicar; **no se puede desactivar un perfil con usuarios ni duplicar nombres** | F17, RF-ADM-PER-01 a 05 | Cinco perfiles con la matriz inicial; las dos restricciones validan |
| M3 | **Beneficios: de 6 a 38 en 5 categorías.** Categorías: Branding y señalética, Pauta digital, Material POP, Soporte y capacitación, Experiencias y viajes. Generar 38 beneficios ficticios repartidos (8, 8, 8, 7 y 7), cada uno con nivel mínimo y perfiles que lo incluyen | F17, RF-ADM-BEN-01 | Se listan 38, filtrables por categoría |
| M4 | **Matriz beneficios × perfiles** (tabla con interruptores) y **asignación usuario por usuario**, con etiqueta **"Personalizado"** cuando difiere de lo que da su perfil y nivel. Dos usuarios del mismo tipo y nivel pueden tener beneficios distintos | F17, RF-ADM-BEN-02 a 05 | Cambiar un beneficio a un usuario muestra la etiqueta y queda en Auditoría |
| M5 | **Pestaña "Solicitudes" en Beneficios:** negocio, beneficio, fecha y estado (Enviada, En evaluación, Aprobada, Entregada, Rechazada); cambiar estado con comentario y auditoría. Semilla de 6 solicitudes | F14, RF-DBE-03 | El cambio de estado se guarda y queda en Auditoría |
| M6 | **Unificar los nombres de tipo.** Reemplazar "Cliente comercial", "Cliente estratégico" y "Dependiente estándar" por los cinco tipos en Beneficios, Segmentos y cualquier otra pantalla o dato | F2, F16 | Ninguna pantalla usa los nombres antiguos |

Pruebas: perfil con usuarios no se desactiva; nombres duplicados rechazados; módulo inactivo no asignable.

### Fase 2 · Participantes: desbloqueo y carga masiva
| ID | Cambio | RFP | Aceptación |
|---|---|---|---|
| P1 | **Estado "Bloqueado" y acción "Desbloquear".** Agregar el estado a la lista de Dependientes (con filtro y semilla de 2 usuarios bloqueados) y la acción en la fila. Desbloquear exige confirmación y queda en Auditoría. Si la configuración tiene el límite de intentos fallidos, mostrarlo | F1, RF-ACC-05 | Desbloquear cambia el estado a Activo y deja registro |
| P2 | **Carga masiva por archivo.** Hoy "Carga masiva CSV" pide pegar texto. Agregar selector y arrastrar y soltar de archivos **.csv y .xlsx**, vista previa, **validación por fila con el error de cada una**, botón Importar solo con filas válidas y **plantilla descargable**. Conservar la opción de pegar texto. Aplicar el mismo componente a la carga masiva de niveles en Negocios y niveles | F1, F16, RF-ACC-07, RF-ADM-SEG-09 | Un archivo con filas válidas e inválidas importa solo las válidas y lista los errores |
| P3 | **Descarga masiva de participantes y saldos** en CSV y Excel desde Dependientes y Reportes | F7, RF-PTS-07 | Se descargan ambos formatos |
| P4 | **Historial del participante.** En el detalle de un dependiente, ver su historial de garantías y de puntos | F18, RF-ADM-DIS-03 | Se muestra el historial |
| P5 | **Ajuste manual de puntos por cédula** con motivo obligatorio; no deja el saldo negativo; queda en Auditoría y en el historial | F7, RF-PTS-07 | Sin motivo no se habilita el botón |

Pruebas: filas inválidas no se importan; ajuste sin motivo rechazado; saldo no negativo.

### Fase 3 · Viajes y garantías
| ID | Cambio | RFP | Aceptación |
|---|---|---|---|
| V1 | **Postulaciones a viajes.** Hoy Viajes solo muestra el avance por cliente. Agregar la pestaña **Postulaciones** con cliente, destino, fecha y estado **Postulada, En revisión, Confirmada** y comentario; **cupos por destino** editables y contador de cupos ocupados; no se pueden confirmar más postulaciones que cupos. Semilla con una postulación en cada estado | F14, RF-ADM-VIA-05 | Confirmar sobre el cupo máximo se bloquea; cada cambio queda en Auditoría |
| G1 | **Anular garantía: motivo obligatorio.** Hoy el campo viene con un texto de ejemplo y anula incluso vacío. El campo debe comenzar **vacío**, con ayuda gris que no cuenta como valor, y el botón "Anular y revertir puntos" solo se habilita con un motivo de al menos 10 caracteres | F5, F18, RF-GAR-11 | Con el campo vacío el botón está deshabilitado |
| G2 | **Liberar la serie al anular.** Tras anular, la serie vuelve a estar disponible para activarse otra vez (estado "Registrada" se quita) y se muestra en el detalle y en Auditoría "serie liberada". Verificar el comportamiento actual y corregirlo si no ocurre | F5, F18, RF-GAR-11 | La serie anulada puede activarse de nuevo en la app (si ambas apps comparten datos de demo) o queda marcada como libre |

Pruebas: anular sin motivo no se habilita; anular revierte los puntos y libera la serie.

### Fase 4 · Verificación de lo pendiente
Estas funciones **no se probaron a fondo** al revisar el prototipo. El agente las prueba una por una en el navegador; si algo falla o falta, lo corrige con un commit propio, y si cumple, lo anota en `docs/PROGRESO.md` sin tocar nada.

- **Comunicaciones:** pestañas Campañas, Eventos, Plantillas, Seguimiento y Consentimiento y baja; crear una **campaña por evento** (activación, mantenimiento, reconocimiento, primer ingreso, canje, cambio de estado de pedido, cumpleaños, próximo mantenimiento); plantillas con arte, GIF o video, variables y vista previa por canal; envío inmediato, programado o diferido; límite de frecuencia y reintentos; registro de envíos con estado; solo a quienes autorizaron.
- **Mensajes automáticos** con interruptor para activar o desactivar cada uno (bienvenida, recuperación de clave, comprobante de canje, cumpleaños, confirmación al cliente final, acreditación de puntos, estado de cuenta mensual).
- **Contenidos:** textos legales versionados con autor y fecha, y número oficial de WhatsApp de soporte editable.
- **Reporte de metas:** histórico mensual por negocio con Cumple o No cumple, exportable; informativo, no baja el nivel.
- **Segmentos:** crear un tipo y un nivel nuevos; presupuesto anual de beneficios y metas por tipo y nivel; presupuesto de dependientes por tipo de negocio con el 1,5 % de ventas; reglas de activación de beneficios (meta de activación, meta comercial y meses consecutivos); asignar un perfil a cada tipo.
- **Capacitaciones:** firmante, cargo y prefijo de folio del certificado; indicadores y exportación; **interruptor "Puntos por capacitación"** desactivado.
- **Aceleradores:** público por tipo, perfil, nivel o cédula, y el **cálculo del alcance** en pantalla.
- **Puntos:** fechas de vencimiento de puntos y de reinicio de metas editables; aviso "aplica desde la siguiente activación" al cambiar parámetros.
- **Canjes:** sin acciones de crear, editar ni cancelar; filtros por estado, usuario, premio y fechas; exportación. **Analítica:** a 7, 30 y 90 días.
- **Configuración:** valor del punto, plazo de entrega, reintentos de examen, vencimiento, intentos fallidos antes del bloqueo, duración de sesión, estados del canje, WhatsApp y correo de soporte.
- **Permisos por rol** contra la matriz de la sección 4, incluidos Dashboard (Soporte y Solo lectura solo ven) y Auditoría (Soporte sin acceso).
- **Auditoría:** cada cambio de las fases anteriores aparece con valores previos y nuevos; no es editable.
- Sin desplazamiento horizontal en 360 px; las tablas pasan a tarjetas por debajo de 768 px en las pantallas modificadas.

### Fase 5 · Cierre y regresión
Recorrer los cuatro roles de punta a punta. Correr todas las pruebas. Actualizar el recorrido demo si algún paso apunta a algo que cambió (módulos, perfiles, anulación de garantía con motivo). Completar `CHANGELOG.md`. *Salida:* criterios de la sección 5 cumplidos.

## 4. Datos de referencia

**Ids de módulo de la app** (los mismos que usa la app de usuarios):

| id | Módulo | Dep. | Subdist. | Distrib. | Mayor. | Detall. |
|---|---|:-:|:-:|:-:|:-:|:-:|
| `inicio` | Inicio | Sí | Sí | - | - | Sí |
| `activar` | Registrar garantía | Sí | Sí | Sí | Sí | Sí |
| `mantenimiento` | Mantenimiento y reconocimiento | Sí | Sí | Sí | Sí | Sí |
| `catalogo` | Catálogo y canjes | Sí | Sí | - | - | Sí |
| `canjes` | Mis canjes | Sí | Sí | - | - | Sí |
| `puntos` | Mis puntos y categorías | Sí | Sí | - | - | Sí |
| `aceleradores` | Aceleradores | Sí | Sí | - | - | Sí |
| `capacitaciones` | Capacitaciones | Sí | Sí | - | - | Sí |
| `resumen` | Resumen del negocio | - | - | Sí | Sí | Sí |
| `equipo` | Mi equipo | - | - | Sí | Sí | - |
| `tablero` | Tablero de registro | - | - | Sí | Sí | Sí |
| `garantias` | Garantías (solo lectura) | - | - | Sí | Sí | Sí |
| `club` | Club de la Energía | - | - | Sí | Sí | Sí |
| `beneficios` | Beneficios | - | - | Sí | Sí | Sí |
| `viajes` | Viajes | - | - | Sí | Sí | Sí |
| `clientes` | Mis clientes | - | - | Sí | - | - |
| `comunicaciones` | Comunicaciones | - | - | Sí | Sí | Sí |
| `perfil` | Mi perfil y actualización de datos | Sí | Sí | Sí | Sí | Sí |
| `terminos` | Términos, LOPDP y preguntas frecuentes | Sí | Sí | Sí | Sí | Sí |

**Matriz de permisos del panel** (E editar, V ver, - sin acceso):

| Módulo | Administrador | Marketing | Soporte | Solo lectura |
|---|:-:|:-:|:-:|:-:|
| Dashboard | E | V | V | V |
| Dependientes; Negocios y niveles | E | E | E | V |
| Puntos y categorías; Aceleradores; Viajes; Capacitaciones | E | E | - | V |
| Analítica del catálogo | E | E | - | V |
| Canjes (consulta) | V | V | V | V |
| Garantías y mantenimientos | E | E | E | V |
| Comunicaciones; Notificaciones push; Contenidos; Reportes; Reporte de metas; Beneficios | E | E | - | V |
| Segmentos, tipos y niveles; Módulos; Perfiles | E | - | - | V |
| Usuarios y roles; Configuración | E | - | - | - |
| Auditoría | V | V | - | V |

## 5. Criterios de aceptación finales

- [ ] Módulos: 19 en cuatro grupos. Perfiles: cinco iniciales con nombres de tipo. Beneficios: 38 en cinco categorías.
- [ ] Matriz beneficios × perfiles, asignación por usuario con etiqueta "Personalizado" y pestaña de solicitudes con estados.
- [ ] Estado Bloqueado y acción Desbloquear en Dependientes.
- [ ] Carga masiva por archivo .csv y .xlsx con errores por fila y plantilla.
- [ ] Postulaciones a viajes con cupos y tres estados.
- [ ] Anular garantía solo con motivo; revierte puntos y libera la serie.
- [ ] Ninguna pantalla usa los nombres "Cliente comercial", "Cliente estratégico" ni "Dependiente estándar".
- [ ] Lo de la Fase 4 verificado o corregido y anotado.
- [ ] Nada de lo de la sección 1 cambió de aspecto o comportamiento; sin emojis nuevos.
- [ ] Todo cambio nuevo queda en Auditoría con valores previos y nuevos.
- [ ] Historial con Conventional Commits y un tag por fase.

## 6. Supuestos a confirmar con el cliente

- El RFP no define cuáles son los 19 módulos ni sus grupos; la agrupación de M1 es propuesta.
- El RFP pide 38 beneficios en 5 categorías sin listarlos; las categorías y los beneficios son ficticios.
- La matriz de permisos agrupa "Comunicaciones" con "Notificaciones" y "Reporte de metas" con "Reportes" por afinidad.
- Cupos, destinos y presupuestos son de ejemplo.
