# Spec 2 · Backoffice web Club de la Energía (Baterías Ecuador)

## 0. Instrucción para Google AI Studio

Construye un prototipo navegable en **React + TypeScript + Tailwind**, con `lucide-react` para iconos y `recharts` para gráficos. Es un panel web de administración totalmente responsive, sin backend: datos simulados en memoria y guardado opcional en `localStorage` dentro de `try/catch`. Construye por etapas en el orden de la sección 10 y no omitas módulos.

## 1. Producto

Panel interno de Baterías Ecuador para administrar la app del Club de la Energía: participantes, puntos, garantías, comunicaciones, reportes y maestros.

## 2. Reglas obligatorias

- Idioma de la interfaz: español (Ecuador).
- **Prohibido usar emojis** en cualquier texto, botón, dato de ejemplo o mensaje. Todos los iconos son de `lucide-react`, con trazo de 1.75 px.
- Usar únicamente los logos adjuntos. No redibujarlos, recolorearlos, deformarlos, rotarlos ni escribir el nombre de la marca con una fuente para imitarlos.
- Si falta un logo, mostrar un recuadro vacío con su nombre de archivo, nunca uno inventado.
- Datos 100 % ficticios. No usar cédulas, teléfonos ni empresas reales.
- Todo botón visible debe hacer algo: navegar, abrir un modal, cambiar un estado o mostrar un aviso.

## 3. Sistema visual (Manual de Marca Baterías Ecuador)

### Colores (tokens CSS)

| Token | Valor | Uso |
|---|---|---|
| `--be-rojo` | #EE3124 | Acción principal, elemento activo, alertas de marca |
| `--be-rojo-hover` | #C9251A | Hover y presionado (derivado del rojo) |
| `--be-amarillo` | #FDB71A | Destacados, puntos, progreso. Texto encima siempre en negro |
| `--be-negro` | #000000 | Fondos oscuros y texto |
| `--be-gris-7` | #878A8F | Texto secundario sobre oscuro, iconos inactivos |
| `--be-gris-3` | #C7C9C8 | Bordes y separadores en claro |
| `--blanco` | #FFFFFF | Superficies claras y texto sobre oscuro |
| `--sup-1` | #121214 | Tarjetas en modo oscuro (neutro de interfaz) |
| `--sup-2` | #1C1C20 | Tarjetas elevadas y campos en oscuro |
| `--linea-osc` | #2A2A2F | Bordes en oscuro |
| `--fondo-claro` | #F4F5F7 | Fondo de áreas de trabajo claras |

Estados (solo para semántica, no como color de marca): éxito #15803D, advertencia #B45309, error #B91C1C, información #1D4ED8.

Contraste: sobre amarillo, texto negro, nunca blanco. Sobre rojo, texto blanco en 16 px semibold o mayor. No usar `--be-gris-7` para texto pequeño sobre blanco: usar #55585E.

### Tipografía (Google Fonts, obligatoria)

- **Barlow** (400, 500, 600, 700) para interfaz y cuerpo.
- **Barlow Condensed** (700, 800) para títulos, cifras grandes e indicadores.
- No usar ninguna otra familia.
- Escala: 12 / 14 / 16 / 20 / 24 / 32 / 44 px. Campos de formulario a 16 px mínimo en móvil.

### Logos (adjuntos)

| Archivo | Dónde usarlo |
|---|---|
| `logo-horizontal-color.png` | Principal: login, cabecera, sidebar expandido |
| `simbolo-color.png` | Sidebar contraído, favicon, icono de app |
| `logo-vertical-color.png` | Splash y espacios angostos |
| `logo-horizontal-blanco.png` | Versión monocroma sobre fondo oscuro |
| `logo-horizontal-negro.png`, `logo-vertical-negro.png` | Versión monocroma con fondo negro |
| `logo-vertical-blanco.png` | Vertical monocromo sobre fondo oscuro |
| `logo-cuadrado.png` | Portada del login en escritorio |

Reglas: ancho mínimo del logo horizontal 60 px; dejar alrededor un área libre igual al ancho de la letra "E" de ECUADOR; alinear a la izquierda o derecha en cabeceras.

### Recursos gráficos

- Líneas inclinadas del símbolo como patrón sutil (SVG/CSS, opacidad baja) en cabeceras, login y estados vacíos.
- Eslogan "La potencia del Ecuador": solo en login y splash, como texto en Barlow ExtraBold.
- Radios: 8 px en campos y botones, 14 px en tarjetas. Sombras suaves solo en claro.

## 4. Sidebar desplegable

- **Contraído:** 72 px, solo iconos y `simbolo-color.png`.
- **Al pasar el mouse:** se expande a 264 px con etiquetas y `logo-horizontal-color.png`.
- **Al quitar el mouse:** se cierra solo.
- Transición de 220 ms ease-out; abrir con retardo de 80 ms y cerrar con 200 ms para evitar parpadeos.
- Expandido se superpone al contenido, sin moverlo.
- Fondo negro. Activo: fondo rojo, texto blanco y barra amarilla de 3 px a la izquierda.
- Grupos con título; el grupo del elemento activo queda abierto.
- En contraído, los contadores pendientes se ven como punto amarillo sobre el icono.
- Accesible: se expande también con foco de teclado y se cierra con Escape.
- Botón "Fijar navegación" al pie (apagado por defecto).
- **Táctil o menos de 1024 px:** no hay hover. Se convierte en panel lateral que abre con botón de menú y cierra al tocar fuera o al elegir una opción.

## 5. Diseño responsive

Probar en 360, 390, 768, 1024, 1440 y 1920 px. Sin desplazamiento horizontal de página. Áreas táctiles de 44 px como mínimo.

### Estilo del backoffice

Como la maqueta actual: sidebar negro, área de trabajo clara (`--fondo-claro`), tarjetas blancas, cabecera fija con título del módulo, buscador, notificaciones, "Recorrido demo", selector de rol (demo) y usuario.

- **Login:** en escritorio, pantalla dividida: panel rojo con logo, patrón de líneas y tres beneficios a la izquierda; formulario a la derecha. En móvil, una columna.
- **Tablas:** búsqueda, filtros, orden, paginación, estados con etiqueta, exportar CSV. En menos de 768 px cada fila se vuelve tarjeta.
- **Altas y ediciones:** modal o panel lateral con validación; a pantalla completa en móvil.
- Toda acción muestra confirmación y queda en Auditoría. Las destructivas piden confirmar.
- Diseñar estados vacío, cargando y error.

## 6. Roles

| Rol | Acceso |
|---|---|
| Administrador | Todo |
| Marketing | Todo excepto Usuarios, Configuración y los maestros de Segmentos, Módulos y Perfiles |
| Soporte | Dashboard, Dependientes, Negocios, Canjes, Garantías |
| Solo lectura | Ve todo menos Usuarios y Configuración; no puede guardar |

El sidebar muestra solo lo permitido.

## 7. Módulos (menú lateral)

| Grupo | Módulo (icono Lucide) | Contenido |
|---|---|---|
| General | Dashboard (`LayoutDashboard`) | Indicadores: dependientes activos, activaciones, puntos otorgados, canjes. Gráfico de activaciones por mes, "Atención requerida", top distribuidores, capacitación vigente, resumen del catálogo |
| Participantes | Dependientes (`Users`) | Cédula, nombre, distribuidor y tienda, perfil, estado, saldo, puntos del periodo, activaciones, último ingreso. Alta, edición, carga masiva CSV con validación previa, restablecer clave, activar o desactivar, beneficios individuales. Aprobar subdistribuidores pendientes |
| Participantes | Negocios y niveles (`Store`) | Tiendas, dependientes, puntos proyectados, tipo, nivel, perfil y beneficios. Carga masiva de niveles |
| Programa de puntos | Puntos y categorías (`Award`) | Editar puntos y factor por tipo de batería, rangos de categorías, ajustes manuales con motivo |
| Programa de puntos | Aceleradores (`Rocket`) | Nombre, condición, dirigido a, multiplicador, vigencia, estado, destacado |
| Programa de puntos | Viajes (`Plane`) | Meta anual, compras, sobrecumplimiento y avance por destino; meta editable por cliente |
| Programa de puntos | Capacitaciones (`GraduationCap`) | Video y examen mensual, aprobados, certificado, publicar. No otorgan puntos |
| Catálogo (proveedor) | Canjes (`Package`) | **Solo lectura.** Pedido, fecha, dependiente, premio, puntos, estado, guía. Llegan por API del proveedor. Exportar CSV |
| Catálogo (proveedor) | Analítica (`BarChart3`) | Embudo de canje, más vistos y canjeados, búsquedas, banners, canjes por rango de puntos, puntos sin usar |
| Operación | Garantías y mantenimientos (`BatteryCharging`) | Dos pestañas, filtros por distribuidor, tipo y fechas. Anular una garantía revierte sus puntos |
| Comunicación | Comunicaciones (`Megaphone`) | Campañas por correo, SMS y WhatsApp: eventos, plantillas, resultados, registro de envíos y bajas |
| Comunicación | Notificaciones push (`Bell`) | Redactar, segmentar, programar, ver alcance; solo a quienes aceptaron |
| Comunicación | Contenidos (`FileText`) | Textos legales con versiones, preguntas frecuentes, contacto |
| Análisis | Reportes (`LineChart`) | Descargas CSV de participantes, garantías, puntos, canjes y exámenes |
| Análisis | Reporte de metas (`Target`) | Meta de activación y comercial frente a lo real por negocio y mes. Informa; el nivel no baja solo |
| Maestros | Segmentos, tipos y niveles (`Network`) | Segmento Dependientes (Dependiente, Subdistribuidor) y Clientes (Distribuidor, Mayorista, Detallista); niveles Diamante, Oro, Plata, Bronce con presupuesto y metas por tipo |
| Maestros | Módulos (`Blocks`) | Catálogo de módulos de la app, activar o desactivar |
| Maestros | Perfiles (`IdCard`) | Crear perfiles y elegir qué módulos ve cada uno |
| Maestros | Beneficios (`Gift`) | Beneficio, categoría, nivel mínimo, perfiles que lo traen |
| Sistema | Usuarios y roles (`ShieldCheck`) | Usuarios del panel y matriz de permisos |
| Sistema | Auditoría (`History`) | Fecha, usuario, rol, módulo, detalle. No editable |
| Sistema | Configuración (`Settings`) | Plazo de entrega, reintentos de examen, vencimiento de puntos, datos de contacto |

## 8. Reglas y datos de ejemplo

- **Puntos por batería:** FE 10, HP 20, HD 30, SHD 40, MP 60, MHD 60, EFB 60, AGM 60.
- **Categorías:** Rayo FE (hasta 5.000), Full Equipo (6.500), High Power (8.000), Mega Power (10.000), Heavy Duty (13.000), Legend AGM (sin tope).
- **Niveles (unidades al año / % mínimo de registro):** Bronce 2.000 / 75, Plata 2.200 / 80, Oro 2.420 / 85, Diamante 2.662 / 90, editables por tipo de negocio.
- **Semilla:** 40 dependientes, 12 negocios ficticios, 40 garantías, 18 mantenimientos, 8 canjes.
- Los cambios en los maestros deben reflejarse en el resto del panel.

## 9. Recorrido demo

### Comportamiento común

- Se ofrece al primer ingreso ("Iniciar recorrido" / "Ahora no") y se puede repetir desde el botón "Recorrido demo" (icono `PlayCircle`) en la cabecera.
- Resalta el elemento con un foco (fondo atenuado) y un globo con título, texto de máximo dos líneas y "Paso X de Y".
- Controles: Anterior, Siguiente, Saltar. Teclado: flechas y Escape.
- Navega solo entre pantallas y abre el sidebar cuando un paso apunta a él (y lo deja fijo mientras dura ese paso).
- Si el elemento no está visible en el tamaño actual, el globo se muestra como hoja inferior.
- "Reiniciar demo" restaura los datos de ejemplo.

Diez pasos para Administrador: menú lateral, indicadores, atención requerida, alta de dependiente, niveles de negocio, puntos por batería, nuevo acelerador, anular garantía, campaña, auditoría.

## 10. Orden de construcción
1. Tokens, tipografías, logos, login, sidebar y cabecera.
2. Componentes base: tabla, filtros, modal, avisos, etiquetas.
3. Dashboard y Participantes.
4. Programa de puntos, Catálogo y Operación.
5. Comunicación y Análisis.
6. Maestros y Sistema.
7. Recorrido demo y revisión responsive.

## 11. Criterios de aceptación
- [ ] Ningún emoji en todo el panel.
- [ ] Solo Barlow y Barlow Condensed; solo los colores de la sección 3.
- [ ] Sidebar abre al pasar el mouse y cierra al quitarlo; en táctil abre con botón.
- [ ] Los 22 módulos navegan y respetan el rol.
- [ ] El rol Solo lectura no puede guardar.
- [ ] Cada cambio aparece en Auditoría.
- [ ] Sin desplazamiento horizontal en 360 px.
