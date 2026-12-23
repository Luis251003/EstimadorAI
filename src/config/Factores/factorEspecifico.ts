import { TIPOS_FACTOR, type FactorCatalogo } from "@/models/Factores/FactorCatalogo";

export const CATALOGO_FACTORES_ESPECIFICOS: readonly FactorCatalogo[] = [
  {
    id: "ESP01",
    nombre: "Experiencia empresarial del equipo",
    descripcion:
      "Brecha de conocimiento del dominio bancario/negocio y reglas funcionales que exigen análisis o validación adicional.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "El equipo ya domina el proceso de negocio y las reglas funcionales están completamente definidas sin ambigüedades.",
      },
      bajo: {
        porcentajeBase: 1,
        criterio:
          "Requiere 1 a 2 sesiones de alineamiento funcional sobre 1 subproceso o producto con reglas de negocio puntuales.",
      },
      medio: {
        porcentajeBase: 2,
        criterio:
          "Abarca 2 a 3 productos o áreas de negocio nuevas para el equipo, con reglas regulatorias o de cálculo que requieren validación formal.",
      },
      alto: {
        porcentajeBase: 4,
        criterio:
          "Dominio crítico completamente nuevo (4 o más productos/flujos o normativa SBS/financiera compleja) que exige levantamiento y validación cruzada continua.",
      },
    },
  },
  {
    id: "ESP02",
    nombre: "Experiencia tecnológica del equipo / Nueva tecnología",
    descripcion:
      "Curva de aprendizaje, pruebas de concepto y adaptación técnica ante lenguajes, frameworks o plataformas nuevas.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "El 100% del stack tecnológico declarado ya es dominado por el equipo sin componentes nuevos.",
      },
      bajo: {
        porcentajeBase: 1,
        criterio:
          "Introduce 1 librería, SDK o versión mayor nueva dentro de un lenguaje/framework ya conocido (1 prueba técnica puntual).",
      },
      medio: {
        porcentajeBase: 3,
        criterio:
          "Introduce 1 framework, motor de BD o servicio cloud nuevo en 2 a 4 módulos, requiriendo 1 prototipo o PoC previo.",
      },
      alto: {
        porcentajeBase: 5,
        criterio:
          "Stack principal o arquitectura nueva para el equipo (2 o más tecnologías críticas nuevas en todo el sistema) que exige PoC formal, lineamientos y remediación de curva.",
      },
    },
  },
  {
    id: "ESP03",
    nombre: "Herramientas utilizadas",
    descripcion:
      "Esfuerzo para adaptar flujos de trabajo, pipelines CI/CD o automatización con herramientas del cliente.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "Se utilizan herramientas estándar ya configuradas y operativas sin adaptación adicional.",
      },
      bajo: {
        porcentajeBase: 1,
        criterio:
          "Ajuste puntual en 1 herramienta existente (p. ej. 1 pipeline, conector o script de automatización local).",
      },
      medio: {
        porcentajeBase: 2,
        criterio:
          "Configuración o integración de 2 a 3 herramientas corporativas (CI/CD, control de versiones, gestores de artefactos o monitoreo) en varios módulos.",
      },
      alto: {
        porcentajeBase: 4,
        criterio:
          "Reconstrucción o adaptación integral de 4 o más herramientas/pipelines corporativos con restricciones estrictas de entorno.",
      },
    },
  },
  {
    id: "ESP04",
    nombre: "Componentes reutilizables",
    descripcion:
      "Adaptación, refactorización y pruebas de compatibilidad sobre librerías o módulos heredados reutilizados.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "Desarrollo desde cero sin reutilización o componentes reutilizados compatibles tal cual (0 cambios de adaptación).",
      },
      bajo: {
        porcentajeBase: 1,
        criterio:
          "Reutilización de 1 a 2 componentes internos con ajustes menores de parámetros o interfaz.",
      },
      medio: {
        porcentajeBase: 2,
        criterio:
          "Adaptación y pruebas de compatibilidad sobre 3 a 5 componentes compartidos con cambios de versión o contrato.",
      },
      alto: {
        porcentajeBase: 5,
        criterio:
          "Reutilización de 6 o más componentes legados o transversales con fuerte acoplamiento que exigen refactorización y regresión cruzada.",
      },
    },
  },
  {
    id: "ESP05",
    nombre: "Reutilización de casos de uso / escenarios de prueba",
    descripcion:
      "Esfuerzo de actualización, mapeo y revalidación de casos de uso o suites de prueba existentes.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "No se reutilizan suites previas o los casos heredados aplican sin modificaciones.",
      },
      bajo: {
        porcentajeBase: 0.5,
        criterio:
          "Actualización menor de hasta 10 casos de prueba o 1 escenario reutilizado.",
      },
      medio: {
        porcentajeBase: 1,
        criterio:
          "Revalidación, mapeo de datos y actualización de 11 a 30 casos de uso/prueba en 2 a 3 flujos.",
      },
      alto: {
        porcentajeBase: 3,
        criterio:
          "Reestructuración y revalidación de más de 30 casos de prueba o suites multicanal con cambios estructurales de reglas.",
      },
    },
  },
  {
    id: "ESP06",
    nombre: "Dependencias externas",
    descripcion:
      "Coordinación técnica, manejo de contratos, mocks, reintentos y pruebas frente a sistemas o proveedores terceros.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "El proyecto es autocontenido y no depende de interfaces, APIs ni aprobaciones técnicas de terceros.",
      },
      bajo: {
        porcentajeBase: 1.5,
        criterio:
          "Depende de 1 interfaz o servicio externo estable con contrato documentado (requiere mocks básicos y pruebas de integración).",
      },
      medio: {
        porcentajeBase: 3,
        criterio:
          "Depende de 2 a 3 sistemas externos o proveedores (p. ej. Core Bancario, burós, pasarelas) con controles de timeout, reintentos y coordinación de ventanas.",
      },
      alto: {
        porcentajeBase: 6,
        criterio:
          "Depende de 4 o más integraciones externas críticas o terceros sin contrato cerrado, con alta latencia, conciliación asíncrona y mesas técnicas continuas.",
      },
    },
  },
  {
    id: "ESP07",
    nombre: "Comunicación",
    descripcion:
      "Sobrecarga de coordinación técnica por múltiples áreas, proveedores, husos horarios o equipos distribuidos.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "Un solo equipo consolidado y un único interlocutor funcional/técnico sin fricción de coordinación.",
      },
      bajo: {
        porcentajeBase: 0.5,
        criterio:
          "Coordinación puntual entre 2 equipos o áreas internas (1 reunión de alineamiento semanal adicional).",
      },
      medio: {
        porcentajeBase: 1,
        criterio:
          "Participan 3 a 4 áreas o equipos con dependencias cruzadas que requieren aclaraciones técnicas frecuentes y actas de acuerdo.",
      },
      alto: {
        porcentajeBase: 2.5,
        criterio:
          "Participan 5 o más equipos/proveedores distribuidos o con desalineación documentada que exige mesas de gobierno y seguimiento diario.",
      },
    },
  },
  {
    id: "ESP08",
    nombre: "Requisito volátil",
    descripcion:
      "Retrabajo de análisis, código y pruebas por cambios frecuentes o requisitos aún no cerrados.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "Alcance y requerimientos 100% cerrados y aprobados sin cambios previstos.",
      },
      bajo: {
        porcentajeBase: 1,
        criterio:
          "Hasta 2 requerimientos con detalles menores por definir que afectan 1 módulo acotado.",
      },
      medio: {
        porcentajeBase: 2,
        criterio:
          "Entre 3 y 5 requerimientos sujetos a ajuste o reglas regulatorias en revisión que impactan 2 a 3 módulos.",
      },
      alto: {
        porcentajeBase: 5,
        criterio:
          "Más de 5 requerimientos volátiles o alcance abierto con cambios iterativos que generan retrabajo en diseño, código y casos de prueba.",
      },
    },
  },
  {
    id: "ESP09",
    nombre: "Migración",
    descripcion:
      "Extracción, transformación, carga (ETL), saneamiento, conciliación y plan de reversa de datos o sistemas.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "No existe migración de datos ni de componentes legados dentro del alcance.",
      },
      bajo: {
        porcentajeBase: 2,
        criterio:
          "Migración acotada de 1 fuente o hasta 5 tablas simples con validación básica de conteos.",
      },
      medio: {
        porcentajeBase: 4,
        criterio:
          "Migración de 2 a 3 fuentes (o 6 a 15 tablas) con reglas de transformación, limpieza de duplicados, conciliación de saldos y 1 ensayo previo.",
      },
      alto: {
        porcentajeBase: 8,
        criterio:
          "Migración crítica masiva (4 o más fuentes o >15 tablas/sistemas legados) con histórico multianual, doble conciliación, 2 o más simulacros y plan formal de rollback.",
      },
    },
  },
  {
    id: "ESP10",
    nombre: "Disponibilidad de SME (Subject Matter Expert)",
    descripcion:
      "Impacto por acceso restringido a especialistas de negocio o técnicos clave para resolver dudas y validar supuestos.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "Los especialistas (SME) tienen disponibilidad confirmada y oportuna durante todo el proyecto.",
      },
      bajo: {
        porcentajeBase: 0.75,
        criterio:
          "Disponibilidad parcial acotada (respuestas en 24-48 h) sobre 1 módulo sin bloquear la ruta crítica.",
      },
      medio: {
        porcentajeBase: 1.5,
        criterio:
          "SME compartido entre proyectos (ventanas limitadas de 1 a 2 sesiones/semana) que obliga a documentar supuestos y validar por lotes.",
      },
      alto: {
        porcentajeBase: 4,
        criterio:
          "Restricción severa o ausencia confirmada de SME en procesos críticos, exigiendo ingeniería inversa, prototipos de validación y replanificación.",
      },
    },
  },
  {
    id: "ESP11",
    nombre: "Retraso en la respuesta del cliente",
    descripcion:
      "Esfuerzo de retrabajo y actualización de artefactos derivado de demoras documentadas en definiciones o aprobaciones.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "Flujo de aprobaciones y definiciones ágil sin demoras previstas ni cuellos de botella.",
      },
      bajo: {
        porcentajeBase: 0.5,
        criterio:
          "Demoras puntuales (2 a 3 días hábiles) en 1 a 2 definiciones menores que requieren ajustes locales.",
      },
      medio: {
        porcentajeBase: 1,
        criterio:
          "Aprobaciones en múltiples niveles (3 a 5 días hábiles) en 2 a 3 hitos que generan revalidación de artefactos.",
      },
      alto: {
        porcentajeBase: 3,
        criterio:
          "Historial o riesgo documentado de demoras prolongadas (>5 días hábiles) en definiciones críticas con retrabajo verificable de código y pruebas.",
      },
    },
  },
  {
    id: "ESP12",
    nombre: "Requisito complejo",
    descripcion:
      "Esfuerzo técnico adicional fuera de la complejidad base: algoritmos avanzados, prototipos o conciliaciones complejas.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "Todos los requerimientos quedan cubiertos por la matriz base de complejidad sin lógica extraordinaria.",
      },
      bajo: {
        porcentajeBase: 1,
        criterio:
          "1 a 2 requerimientos con lógica especial o validación adicional puntual fuera de lo estándar.",
      },
      medio: {
        porcentajeBase: 2,
        criterio:
          "3 a 5 requerimientos de alta complejidad (p. ej. motores de reglas, ML/scoring, concurrencia o conciliación exacta) que exigen diseño técnico extra.",
      },
      alto: {
        porcentajeBase: 4.5,
        criterio:
          "Más de 5 requerimientos críticos complejos (o algoritmos/arquitectura de alta precisión y baja latencia) que requieren prototipos, calibración y validación especializada.",
      },
    },
  },
  {
    id: "ESP13",
    nombre: "Disponibilidad de documentación",
    descripcion:
      "Esfuerzo para reconstruir conocimiento de sistemas legados o reglas existentes por falta de documentación previa.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "La documentación de sistemas existentes y contratos de integración está completa y actualizada.",
      },
      bajo: {
        porcentajeBase: 1,
        criterio:
          "Faltantes menores en 1 interfaz o módulo legado que se resuelven con lectura puntual de código/tablas.",
      },
      medio: {
        porcentajeBase: 2,
        criterio:
          "Documentación incompleta o desactualizada en 2 a 3 componentes existentes, exigiendo ingeniería inversa y levantamiento técnico.",
      },
      alto: {
        porcentajeBase: 4,
        criterio:
          "Ausencia total de documentación en 4 o más módulos/sistemas legados críticos, obligando a reconstruir reglas desde código fuente y datos productivos.",
      },
    },
  },
  {
    id: "ESP14",
    nombre: "Gran volumen de datos",
    descripcion:
      "Diseño de particionamiento, indexación, procesamiento batch/streaming y optimización por alto volumen de registros.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "Volumen de datos estándar/bajo sin exigencias especiales de almacenamiento ni procesamiento masivo.",
      },
      bajo: {
        porcentajeBase: 1.5,
        criterio:
          "Volumen moderado (cientos de miles de registros o 1 proceso batch diario) que requiere indexación y consultas optimizadas.",
      },
      medio: {
        porcentajeBase: 3,
        criterio:
          "Alto volumen cuantificado (millones de registros o 2 a 3 procesos batch/streaming con ventana acotada) que exige particionamiento y tuning.",
      },
      alto: {
        porcentajeBase: 6,
        criterio:
          "Volumen masivo o crecimiento acelerado (decenas/cientos de millones de registros, alta TPS en tiempo real o retención multianual) con arquitectura distribuida y pruebas de volumen.",
      },
    },
  },
  {
    id: "ESP15",
    nombre: "Presencia de herramienta específica",
    descripcion:
      "Incorporación obligatoria de software propietario, motor especializado o plataforma específica del cliente.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "No se impone ninguna herramienta propietaria ni software especializado fuera del stack habitual.",
      },
      bajo: {
        porcentajeBase: 1,
        criterio:
          "Incorpora 1 herramienta específica con configuración acotada en 1 componente (p. ej. librería o conector propietario).",
      },
      medio: {
        porcentajeBase: 2,
        criterio:
          "Exige configurar y habilitar 1 plataforma especializada transversal (p. ej. Feature Store, Control-M, bus MQ, motor BPM/reglas) en 2 a 4 módulos.",
      },
      alto: {
        porcentajeBase: 5,
        criterio:
          "Exige integrar 2 o más herramientas propietarias críticas con licenciamiento, configuración de entornos y soporte especializado.",
      },
    },
  },
  {
    id: "ESP16",
    nombre: "Nivel de experiencia del usuario final",
    descripcion:
      "Adaptación de UX, validaciones guiadas, mensajes claros y pruebas de usabilidad según madurez del usuario final.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "Usuarios técnicos o expertos con dominio previo del flujo; no requiere adaptaciones extra de UX.",
      },
      bajo: {
        porcentajeBase: 0.5,
        criterio:
          "Requiere ayudas contextuales, validaciones básicas y mensajes descriptivos en 1 a 2 pantallas.",
      },
      medio: {
        porcentajeBase: 1.5,
        criterio:
          "Usuarios operativos con curva media (2 a 3 perfiles) que requieren flujos guiados, validaciones preventivas y 1 ronda de ajuste UX.",
      },
      alto: {
        porcentajeBase: 4,
        criterio:
          "Público masivo o baja experiencia digital (banca minorista/PYME multicanal) que exige diseño guiado paso a paso, accesibilidad y 2 o más rondas de validación con usuarios.",
      },
    },
  },
  {
    id: "ESP17",
    nombre: "Documentos de Arquitectura y Gobierno de Datos",
    descripcion:
      "Entregables formales de arquitectura empresarial, linaje, catálogos, clasificación de datos y comités de aprobación.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "No se exigen entregables de Arquitectura Empresarial ni de Gobierno de Datos adicionales al F1.",
      },
      bajo: {
        porcentajeBase: 1,
        criterio:
          "Requiere 1 artefacto puntual (diagrama de arquitectura de solución o inventario básico de tablas).",
      },
      medio: {
        porcentajeBase: 2.5,
        criterio:
          "Requiere 2 a 3 entregables formales (documento SAD, diccionario/clasificación de datos y 1 sesión de comité de arquitectura).",
      },
      alto: {
        porcentajeBase: 6,
        criterio:
          "Exige paquete completo de Arquitectura y Gobierno de Datos (SAD, linaje end-to-end, catálogo corporativo, trazabilidad regulatoria y 2 o más comités de aprobación).",
      },
    },
  },
  {
    id: "ESP18",
    nombre: "Generación de data de prueba",
    descripcion:
      "Construcción de juegos de datos sintéticos, anonimización/enmascaramiento y escenarios frontera para QA.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "Los datos de prueba ya existen y están homologados en el ambiente de certificación.",
      },
      bajo: {
        porcentajeBase: 1,
        criterio:
          "Creación manual o por script simple de 1 juego básico de datos (hasta 5 escenarios principales).",
      },
      medio: {
        porcentajeBase: 2.5,
        criterio:
          "Generación de datos multifuente o anonimización/enmascaramiento de 2 a 4 entidades cubriendo escenarios positivos, negativos y casos borde.",
      },
      alto: {
        porcentajeBase: 6,
        criterio:
          "Construcción de datasets masivos anonimizados/sintéticos replicando datos productivos sensibles con consistencia referencial entre 5 o más tablas/sistemas.",
      },
    },
  },
  {
    id: "ESP19",
    nombre: "Transferencia al equipo ejecutor",
    descripcion:
      "Sesiones de traspaso técnico, runbooks, checklists operativos y acompañamiento al equipo de mantenimiento/soporte.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "El mismo equipo mantiene la solución o la transferencia ya está cubierta en factores estáticos sin brecha adicional.",
      },
      bajo: {
        porcentajeBase: 0.75,
        criterio:
          "Traspaso acotado en 1 sesión técnica con guía rápida de operación y despliegue.",
      },
      medio: {
        porcentajeBase: 1.5,
        criterio:
          "Traspaso estructurado a 1 equipo receptor (2 a 3 sesiones, runbook de incidencias y validación de recepción en 1 pase).",
      },
      alto: {
        porcentajeBase: 4,
        criterio:
          "Traspaso integral a múltiples equipos (operaciones, soporte N2 y mantenimiento) con ensayos de contingencia, manuales operativos y acompañamiento formal.",
      },
    },
  },
  {
    id: "ESP20",
    nombre: "Soporte de Developer a Planificación",
    descripcion:
      "Análisis técnico previo para desglosar dependencias, validar factibilidad y apoyar el plan de entregas.",
    tipo: TIPOS_FACTOR[1],
    porcentajeDesarrollo: 0.5,
    porcentajeCalidad: 0.5,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "La planificación técnica ya está cerrada y no requiere horas adicionales de análisis previo de desarrollo.",
      },
      bajo: {
        porcentajeBase: 0.5,
        criterio:
          "Soporte puntual (1 sesión) para validar secuencia técnica y dependencias de 1 a 2 módulos.",
      },
      medio: {
        porcentajeBase: 1,
        criterio:
          "Análisis técnico de dependencias, estrategia de ramas/despliegues y desglose de tareas para 2 a 4 módulos o 2 entregas.",
      },
      alto: {
        porcentajeBase: 3.5,
        criterio:
          "Diseño técnico detallado del plan de entregas incrementales (3 o más releases o múltiples equipos/sistemas) con evaluación de riesgos técnicos y plan de contingencia.",
      },
    },
  },
];