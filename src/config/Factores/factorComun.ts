import { TIPOS_FACTOR, type FactorCatalogo } from "@/models/Factores/Factor";


export const CATALOGO_FACTORES_COMUNES: readonly FactorCatalogo[] = [
  {
    id: "FAC01",
    nombre: "Documentación",
    descripcion:
      "Elaboración y actualización de artefactos técnicos, funcionales y manuales del proyecto.",
    tipo: TIPOS_FACTOR[0],
    porcentajeDesarrollo: 0.9,
    porcentajeCalidad: 0.1,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "El proyecto ya cuenta con documentación cubierta por la entidad o queda explícitamente fuera de alcance (0 entregables documentales).",
      },
      bajo: {
        porcentajeBase: 3,
        criterio:
          "Se requiere únicamente documentación básica del desarrollo para el equipo técnico (1 a 2 artefactos locales: README, notas de pase o comentarios de código).",
      },
      medio: {
        porcentajeBase: 6,
        criterio:
          "Abarca 2 a 4 módulos o requiere entre 3 y 5 entregables formales solicitados por el cliente (especificación técnica, contratos API/OpenAPI, diccionario de datos o guía operativa).",
      },
      alto: {
        porcentajeBase: 10,
        criterio:
          "Cubre todo el sistema (5 o más módulos) o exige documentación integral multicanal con trazabilidad formal, manuales de usuario/operación y expediente de auditoría o regulatorio (p. ej. SBS).",
      },
    },
  },
  {
    id: "FAC02",
    nombre: "Quality Control",
    descripcion:
      "Inspecciones, checklists y verificaciones de calidad sobre los entregables antes de certificación.",
    tipo: TIPOS_FACTOR[0],
    porcentajeDesarrollo: 1.0,
    porcentajeCalidad: 0.0,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "El control de calidad ya está cubierto por otra área de la entidad o queda explícitamente excluido del alcance.",
      },
      bajo: {
        porcentajeBase: 5,
        criterio:
          "Revisión básica interna sobre 1 módulo o flujo principal mediante checklist de entregables y verificación puntual antes del pase.",
      },
      medio: {
        porcentajeBase: 8,
        criterio:
          "Control de calidad formal sobre 2 a 4 módulos o flujos con reglas de negocio, validando trazabilidad de entregables y al menos 1 ciclo formal de revisión cruzada.",
      },
      alto: {
        porcentajeBase: 12,
        criterio:
          "Cubre todo el sistema (5 o más módulos) o procesos críticos/regulatorios con múltiples puertas de control, validaciones cruzadas de conciliación y evidencias formales de auditoría.",
      },
    },
  },
  {
    id: "FAC03",
    nombre: "Entrenamiento de usuario",
    descripcion:
      "Sesiones de capacitación, demos guiadas y material de formación para usuarios finales u operadores.",
    tipo: TIPOS_FACTOR[0],
    porcentajeDesarrollo: 1.0,
    porcentajeCalidad: 0.0,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "No aplica al proyecto, los flujos y roles de usuario permanecen intactos o la entidad asume la capacitación (valor por defecto si no se solicitan sesiones ni manuales de formación).",
      },
      bajo: {
        porcentajeBase: 3,
        criterio:
          "Capacitación puntual para 1 perfil de usuario o equipo interno (1 sesión demo de 1 a 2 horas y guía rápida de uso).",
      },
      medio: {
        porcentajeBase: 5,
        criterio:
          "Entrenamiento estructurado para 2 a 3 perfiles o áreas usuarias (2 a 3 talleres prácticos con escenarios de negocio y manual de usuario).",
      },
      alto: {
        porcentajeBase: 8,
        criterio:
          "Despliegue formativo completo para 4 o más perfiles, múltiples agencias/sedes o usuarios masivos (4 o más sesiones, entornos de práctica y material audiovisual/guías formales).",
      },
    },
  },
  {
    id: "FAC04",
    nombre: "Developer Quality Assurance",
    descripcion:
      "Aseguramiento técnico en construcción: revisiones de código, pruebas unitarias, estáticas y de contrato.",
    tipo: TIPOS_FACTOR[0],
    porcentajeDesarrollo: 1.0,
    porcentajeCalidad: 0.0,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "El aseguramiento técnico ya está incluido dentro de las horas base o no se requieren controles adicionales de código ni pruebas unitarias.",
      },
      bajo: {
        porcentajeBase: 5,
        criterio:
          "Revisión de código entre pares y pruebas unitarias básicas sobre 1 módulo o hasta 5 requerimientos funcionales sin integraciones complejas.",
      },
      medio: {
        porcentajeBase: 7,
        criterio:
          "Pruebas unitarias y de integración técnica sobre 2 a 4 módulos (o 6 a 12 requerimientos), incluyendo análisis estático (p. ej. SonarQube) y validación de contratos API.",
      },
      alto: {
        porcentajeBase: 10,
        criterio:
          "Aseguramiento técnico integral en todo el sistema (5 o más módulos o >12 requerimientos), cobertura automatizada exigida por umbral, pruebas de contrato/tolerancia a fallos y múltiples plataformas.",
      },
    },
  },
  {
    id: "FAC05",
    nombre: "Pruebas de rendimiento",
    descripcion:
      "Evaluación de tiempos de respuesta, concurrencia, carga, estrés y estabilidad bajo volumen.",
    tipo: TIPOS_FACTOR[0],
    porcentajeDesarrollo: 1.0,
    porcentajeCalidad: 0.0,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "Fuera de alcance, sin requisitos no funcionales de latencia/concurrencia/volumen o el rendimiento ya lo valida un área externa.",
      },
      bajo: {
        porcentajeBase: 3,
        criterio:
          "Verificación puntual de tiempos de respuesta en 1 flujo o servicio crítico (1 corrida de prueba con carga nominal básica).",
      },
      medio: {
        porcentajeBase: 5,
        criterio:
          "Pruebas de carga y concurrencia sobre 2 a 4 flujos o servicios con SLA explícito (p. ej. latencia p95/p99 o TPS definidos) en 1 a 2 ciclos con ajuste básico.",
      },
      alto: {
        porcentajeBase: 8,
        criterio:
          "Pruebas integrales de carga, estrés, picos y resistencia sobre todo el sistema o procesos batch críticos (3 o más ciclos, múltiples ambientes, monitoreo de recursos y afinamiento).",
      },
    },
  },
  {
    id: "FAC06",
    nombre: "Pruebas de seguridad (SSA)",
    descripcion:
      "Validación de controles de seguridad, cifrado, accesos, vulnerabilidades y cumplimiento normativo.",
    tipo: TIPOS_FACTOR[0],
    porcentajeDesarrollo: 1.0,
    porcentajeCalidad: 0.0,
    niveles: {
      ninguno: {
        porcentajeBase: 0,
        criterio:
          "Fuera de alcance, sin exposición nueva ni tratamiento de datos sensibles, o la evaluación de seguridad la cubre íntegramente el área de Ciberseguridad del cliente.",
      },
      bajo: {
        porcentajeBase: 3,
        criterio:
          "Verificación puntual de 1 a 2 controles básicos (autenticación, roles o cifrado en tránsito) y escaneo estático inicial en un componente interno.",
      },
      medio: {
        porcentajeBase: 5,
        criterio:
          "Validación de múltiples controles de seguridad (autenticación/autorización, cifrado en tránsito y reposo, sanitización de entradas) sobre 2 a 4 módulos con manejo de datos personales o financieros y 1 ciclo de remediación.",
      },
      alto: {
        porcentajeBase: 8,
        criterio:
          "Evaluación integral SSA en todo el sistema (servicios expuestos externamente, secreto bancario o exigencia regulatoria SBS/PCI) con pruebas SAST/DAST/pentest, 2 o más ciclos de remediación y evidencias formales de cierre.",
      },
    },
  },
];