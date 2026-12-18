# Estimador de proyectos · Análisis, Requerimientos y Factores

Frontend React con **Análisis**, **Requerimientos** y **Factores**. El arranque normal conecta con los agentes de `agente0-karim`. Los cálculos y los borradores se resuelven en el navegador.

## Ejecutar

Requiere Node.js 22.12+; se recomienda Node 24. Desde la carpeta del proyecto:

```powershell
npm.cmd ci
npm.cmd run dev
```

Abre [http://127.0.0.1:5173](http://127.0.0.1:5173). `npm.cmd run dev` inicia únicamente el servidor de desarrollo de Vite; inicia la API por separado si necesitas el modo conectado. Para usar otro puerto del frontend, ejecuta `npm.cmd run dev -- --port 5174`.

La aplicación comienza con campos vacíos. Al entrar a Factores se incorpora su catálogo inicial. Consulta los requisitos de la [conexión con A1](#conexión-con-a1). Para usar los servicios simulados, define `VITE_USE_MOCK_SERVICES=true` en `.env.local` y reinicia Vite.

## Rutas y estados de las etapas

El orden y las direcciones se definen en `src/routes/routeDefinitions.ts`, compartido por el router, el stepper y el pie.

| Etapa | Ruta | Alcance |
| --- | --- | --- |
| Análisis | `/analisis` | Implementada; entrada predeterminada. |
| Requerimientos | `/requerimientos` | Implementada; se habilita después de generar. |
| Factores | `/factores/comunes` | Implementada; se habilita al confirmar Requerimientos. `/factores` redirige aquí. |
| Resumen | `/resumen` | Consolidado de horas por origen y disciplina. La confirmación habilita Roles y costos. |
| Roles y costos | `/roles-costos` | Distribución editable por disciplina, tarifas PEN y presupuesto. Confirma el acceso a Fases y costos. |
| Fases y costos | `/fases-costos` | Vista de horas y presupuesto por fase. Habilita Cronograma al confirmar la distribución. |
| Cronograma | `/cronograma` | Estructura base; inicialmente bloqueada. |
| Documento final | `/documento-final` | Estructura base; inicialmente bloqueada. |

`/` redirige a `/analisis`. Una dirección desconocida muestra la página 404 con el layout. Los guards también impiden entrar a una etapa bloqueada escribiendo su URL.

`estimacion.estadosEtapas` es la fuente central de estados: **bloqueada**, **pendiente**, **completada** y **desactualizada**. El paso activo se determina por la ruta. Se pueden revisitar las etapas completadas o desactualizadas; una etapa pendiente posterior requiere que su anterior esté completa. Entrar a una página base no la completa.

Editar Análisis conserva los requerimientos y sus ediciones, pero marca Requerimientos como desactualizado. Las etapas posteriores ya completadas también pasan a desactualizadas; las que aún no se completaron quedan bloqueadas. Si Análisis conserva sus obligatorios válidos, puede seguir figurando como completado; si falta alguno, vuelve a pendiente.

Antes de reemplazar resultados existentes, la generación pide confirmar **Regenerar** o **Mantener los actuales**. Mantenerlos no borra las filas ni elimina el aviso de desactualización: se pueden revisar y confirmar desde Requerimientos. Un cambio guardado en esa pantalla que modifica el esfuerzo total desactualiza las etapas posteriores que ya estaban completas.

## Análisis del proyecto

Para generar se requieren nombre, descripción, objetivo, problema, alcance, al menos un entregable del proyecto, lenguaje de programación y al menos una necesidad funcional. Todas las necesidades agregadas deben tener nombre, detalle y al menos un entregable; los criterios de aceptación son recomendados.

Los cinco módulos son acordeones. Al iniciar se abre el primero con pendientes; al completar uno y salir del campo o confirmar un elemento, se contrae y abre el siguiente con pendientes. Escribir no cambia los acordeones. Se pueden abrir y cerrar manualmente sin perder datos. Contraídos conservan ícono, título y estado; los obligatorios pendientes se muestran en rojo. El módulo 5 es opcional y nunca se contrae automáticamente.

### Cargar un documento

**Cargar Documento y Autocompletar** abre el modal para adjuntar un documento de Word (`.docx`), Excel (`.xlsx`) o PDF (`.pdf`) de hasta 10 MB. El servicio envía el archivo original como `multipart/form-data` a la API de análisis, que puede usar OCR si Tesseract está configurado.

La extracción completa campos vacíos y conserva los valores existentes. Cada campo incorporado muestra **Extraído del documento** hasta que se modifica. Tras extraer se reorganizan los acordeones y se muestran los obligatorios pendientes.

Se puede seleccionar **Actualizar también los datos extraídos anteriormente** para corregir una carga previa.

El modal muestra carga, progreso, resultados y errores recuperables. Un archivo ilegible o sin información reconocible permite reintentar o cambiar el documento. No hay controles visibles para simular errores. Cancelar o fallar no incorpora cambios parciales.

### Generar requerimientos

**Analizar y continuar** guarda primero un borrador y después inicia la generación. El modal bloquea la página, presenta el progreso de las necesidades y permite cancelar con confirmación, también mediante Esc. Durante la operación se avisa al recargar o cerrar la pestaña.

En la demo se deriva un requerimiento por necesidad funcional. El modo conectado envía los 16 campos de A1 y puede devolver varios requerimientos por necesidad.

El resultado se aplica de una sola vez si todavía corresponde al proyecto y al análisis vigentes. Entonces Análisis queda completado, se abre Requerimientos, el foco pasa al título y aparece el aviso con la cantidad real generada. Una cancelación conserva los resultados anteriores; un error permite reintentar o volver al formulario.

## Requerimientos

La pantalla permite ver el detalle, agregar, editar y eliminar filas. Las altas manuales llevan **Manual**; editar una fila generada conserva su origen **IA**. Los códigos de nuevas filas usan `REQ-001`, `REQ-002`, etc. El contador `proximoCodigoRequerimiento` se persiste en el store y nunca retrocede: eliminar o regenerar no reutiliza códigos anteriores.

El buscador consulta código y nombre. Los filtros de complejidad admiten varias opciones. Las tres tarjetas y la fila de totales usan todos los requerimientos.

Los paneles de detalle, alta y edición reutilizan el mismo drawer. El formulario calcula en vivo y valida nombre, descripción, complejidades, usabilidad, programa y plataforma. Un nombre repetido muestra una advertencia que no bloquea. Los cambios sin guardar se protegen al cerrar con X, Esc, velo o Cancelar. El guardado deshabilita el botón para evitar envíos dobles; si falla, conserva el formulario y ofrece reintentar.

Eliminar siempre pide confirmación. Al finalizar se recalculan los totales y aparece el aviso con el código eliminado. Eliminar la última fila conserva el acceso a la pantalla y muestra **Aún no hay requerimientos**. La búsqueda sin coincidencias muestra **No se encontraron requerimientos** y permite limpiar los filtros.

**Continuar** sólo se habilita con al menos un requerimiento, todos sus obligatorios válidos, Análisis completo y esfuerzo calculable. El botón explica el bloqueo mediante tooltip y muestra la cantidad de incompletos. Al confirmar, Requerimientos queda completado y se habilita Factores.

### Configuración del cálculo

`src/utils/calculoRequerimientos.ts` contiene la función pura compartida por filas, paneles, totales y validación del avance. El Word no incluye los nueve tamaños de Requerimientos ni las tasas por lenguaje. `src/config/requerimientos.ts` conserva como provisionales la matriz preexistente de A1 y la productividad genérica de 0.115. Los TODO de ese archivo identifican dónde incorporar el catálogo definitivo.

| Complejidad del código / del requerimiento | Simple | Promedio | Complejo |
| --- | --- | --- | --- |
| Simple | 1 | 2 | 3 |
| Promedio | 2 | 4 | 6 |
| Complejo | 4 | 7 | 10 |

- Tamaño total = tamaño base × usabilidad.
- Esfuerzo = tamaño total ÷ productividad del lenguaje. Con el catálogo provisional se aplica la tasa genérica a cualquier lenguaje elegido. Si falta el lenguaje, el esfuerzo queda pendiente.
- La tabla, los paneles, los borradores y los totales utilizan la clasificación vigente y el mismo cálculo local. Las horas se muestran con un decimal y los totales mantienen la precisión interna.

## Factores de ajuste

Las pestañas de Factores se definen en `config/pestanasFactores.ts`. El orden es `/factores/comunes`, `/factores/testing`, `/factores/estaticos`, `/factores/soporte-ito` y `/factores/riesgos`. La ruta anterior `/factores/estaticos-ito` redirige a Estáticos. Todas respetan el guard de Factores y las flechas permiten recorrerlas. Riesgos permite consultar, agregar, editar y eliminar factores de contingencia por disciplina.

La base de esfuerzo proviene de las horas de Requerimientos. El catálogo inicial de seis factores comunes está en `config/factores.ts`. El servicio local propone factores específicos según las tecnologías declaradas y la complejidad de los requerimientos.

La inicialización ocurre una vez por estimación. Eliminar factores no provoca que vuelvan a aparecer al recargar un borrador. Los porcentajes se conservan cuando cambia la base y las horas se recalculan. La distribución acepta porcentajes entre 0 y 100 que sumen 100, con precisión decimal.

- `calculoFactores.ts` calcula valor = base × porcentaje y reparte ese valor entre Desarrollo y Calidad.
- `calculoGestion.ts` calcula días × 8 × dedicación por etapa y agrega los roles.
- `calculoTesting.ts` resuelve horas fijas, porcentajes de la base y porcentajes de UAT 1. Toda la carga se asigna a Calidad.
- `calculoEstaticosIto.ts` suma Desarrollo y Calidad, las seis etapas por perfil y todas las categorías para el KPI.
- `calculoRiesgos.ts` suma las horas directas de Gestión, Desarrollo, Calidad y Soporte ITO y las agrega al acumulado de Estáticos e ITO. El catálogo simulado se conserva en el borrador de cada estimación.
- El Word no fija redondeos intermedios para Factores. Se suman las cifras completas y `redondeo.ts` aplica mitad hacia arriba únicamente al formatear los resultados.

Cada alta, edición o eliminación confirmada se guarda como borrador. **Continuar a Resumen** en Riesgos completa Factores y habilita Resumen. **Volver a Requerimientos** permite guardar, descartar o cancelar cuando hay cambios pendientes. Los errores de guardado conservan los datos escritos y permiten reintentar.

### Decisiones y TODO

| Área | Pendientes de especificación |
| --- | --- |
| Requerimientos | Matriz oficial de tamaños y tasas por lenguaje. |
| Comunes y Específicos | Repartos iniciales por equipo, porcentajes y comentarios de las propuestas específicas. |
| Gestión | Días desde el futuro Cronograma, dedicaciones sugeridas, comentarios, máximo de días y texto de eliminación de la última etapa. |
| Testing | Valores sugeridos, límite de longitud del nombre, comentarios, ayudas por método, bloqueo y ayuda de UAT 1. |
| Estáticos e ITO | Reparto por equipo de los factores de Misc cuyo detalle falta, máximos de horas y de longitud de nombre, valores y comentarios sugeridos, asignación de perfiles ITO, avisos de duplicados y diseño de las categorías personalizadas. |
| Interacción | Revisar textos propuestos para cargas, estados vacíos, avisos, validación, bloqueos y notificaciones. Incluye errores al inicializar, guardar, reintentar, eliminar, acceder a un elemento retirado o detectar cambios concurrentes. |
| Servicios y alcance | Contratos reales de Comunes y Específicos, Gestión, Testing, Estáticos e ITO, Riesgos y la propuesta inicial de Roles y costos. Cronograma y Documento final conservan su estado de desarrollo. |
| Fases y costos | Falta confirmar a qué roles corresponden las horas estáticas de CAB/Implementación y PIR/Cierre. La pantalla distingue las celdas pendientes y el desglose confirmado. |

El Word lista dos etiquetas para continuar desde Comunes. Se usa **Continuar a Gestión** y el guardado que cierra Factores queda en Riesgos. Para Misc se conserva de forma provisional el reparto existente a Desarrollo en las filas que solo indican un total. El resumen de extracción utiliza los campos globales y los de cada necesidad del estado actual, que pueden exceder el denominador de ejemplo.

## Estado compartido y persistencia

`main.tsx` envuelve la app con `EstimacionProvider`, `ToastProvider` y `BrowserRouter`. `useEstimacion()` expone análisis, requerimientos, factores, estados de etapas, etapa actual, procedencia y contador de códigos. Los estados visuales, filtros, mensajes y archivos seleccionados no forman parte del borrador.

El borrador se guarda automáticamente tras una pausa breve al editar la estimación. **Guardar borrador** permite guardarlo en cualquier momento. Ambos guardados muestran una notificación al completarse. Los borradores se recuperan desde **Historial**. Antes de generar se guarda un borrador, y las operaciones confirmadas de Requerimientos y Factores se persisten antes de aplicar el cambio.

`borradoresService` guarda en localStorage la última versión de cada proyecto con su fecha. Los borradores incluyen los estados de etapas, las filas y el siguiente código. Se pueden recuperar borradores anteriores desde la interfaz.

Para recuperarlo, abre **Historial**. La lista permite buscar por nombre y ordena primero los más recientes. Los borradores permanecen en ese navegador y origen. Los errores de cuota, acceso o datos dañados se muestran sin reemplazar silenciosamente lo almacenado.

La navegación no marca cambios de contenido. Al abandonar una estimación con cambios, el diálogo permite **Guardar**, **Descartar** o **Cancelar**.

## Conexión con A1

El frontend no inicia ni administra las API. Para usar el modo conectado, inicia los servicios por separado:

```dotenv
VITE_USE_MOCK_SERVICES=false
VITE_API_BASE_URL=
```

Con la URL vacía, Vite reenvía las rutas relativas `/api/` a `http://127.0.0.1:8001` para la ficha, estimación y análisis de componentes. La extracción de documentos se envía directamente a `POST http://127.0.0.1:8081/api/a1/documentos/extraer` como `multipart/form-data`, con el archivo en el campo `archivo`; la respuesta debe ser un `DatosAnalisisResponseDTO` JSON. La API de extracción debe permitir CORS desde el origen del frontend (por ejemplo, `http://127.0.0.1:5173`).

Gestión, Testing y Estáticos e ITO conservan sus cálculos locales. El orquestador publica los agentes de documentos, ficha y estimación de requerimientos. La entrega de la ficha a A2 está definida en la API y requiere un agente A2 para consumirla.

Los borradores y Factores comunes y específicos operan en el navegador. `VITE_USE_MOCK_SERVICES=true` mantiene la generación de requerimientos y los demás servicios configurados en modo simulado; la extracción de documentos siempre requiere la API de análisis en `127.0.0.1:8081`.

## Dónde está cada pieza

| Carpeta | Responsabilidad |
| --- | --- |
| `public/`, `src/assets/` | Archivos públicos e imágenes importadas. |
| `src/components/` | Botones, campos, etiquetas, chips, modal, drawer, filtros, estado vacío, toast y stepper compartidos. |
| `src/config/` | Entorno, cliente HTTP, matriz de tamaños, productividad y catálogo inicial de factores. |
| `src/hooks/` | Acceso al contexto, borradores, acciones globales y toast. |
| `src/layouts/` | Navbar, riel, sidebar, contenido y navegación inferior. |
| `src/models/` | Modelos del dominio y DTOs Request/Response por módulo. |
| `src/pages/Analisis/` | Formulario, acordeones y flujos de extracción y generación. |
| `src/pages/Requerimientos/` | Tabla, resumen, toolbar, paneles, formulario, filtros y hooks exclusivos. |
| `src/pages/Factores/` | Pestañas, KPI, tablas por grupo, paneles, formulario y hooks exclusivos. |
| `src/routes/` | Definición de rutas y guards. |
| `src/services/` | Catálogos, generación, extracción y persistencia; adaptadores locales y reales. |
| `src/store/` | Contextos de estimación y avisos; estados de etapas y contador persistido. |
| `src/utils/` | Cálculo, validación, snapshots y contratos sin React. |
| `tests/` | Pruebas de dominio y servicios con Node Test y Vite SSR. |

Las importaciones internas usan el alias `@/`. `App.tsx` sólo renderiza las rutas. No se utiliza `any`.

## Agregar una página o componente

1. Crea `src/pages/MiModulo/MiModuloPage.tsx`, su CSS y los componentes o hooks exclusivos dentro del módulo.
2. Registra la página en `src/routes/routeDefinitions.ts`. Define su validación y transición de estados en `utils/estimacionState.ts`; visitar una ruta no debe completarla.
3. Coloca los controles reutilizables en `src/components/Nombre/Nombre.tsx`, un componente por archivo y nombres PascalCase.
4. Define contratos Request/Response en `models/MiModulo/` y las llamadas en `services/miModuloService.ts`.
5. Para un dominio global nuevo, crea su contexto en `store/` y su hook `useNombreDominio` en `hooks/`. Las funciones puras van en `utils/`.

## Verificación y producción

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run preview
```

Las pruebas cubren validación, acordeones, estados de etapas, snapshots, persistencia, extracción, generación por necesidad, cálculos, códigos, filtros y redondeo y dependencias de factores. Cargan los módulos con Vite SSR sin requerir una API.

`package-lock.json` permite usar `npm.cmd ci`. TypeScript separa `tsconfig.app.json` y `tsconfig.node.json`. Al publicar, configura el hosting para devolver `index.html` en las rutas de la SPA, como `/analisis` y `/requerimientos`.
