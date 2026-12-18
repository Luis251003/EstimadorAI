import assert from "node:assert/strict";
import { after, test } from "node:test";
import {
  analisisObligatoriosCompletos,
  crearServidorPruebas,
  necesidad,
} from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas({ mocks: false });
after(() => server.close());
const { adaptarRespuestaA1 } = await cargar("services/estimacionA1");
const { requerimientosService, idEstimacionPendiente } = await cargar(
  "services/requerimiento/requerimientosService",
);
const { crearAnalisisVacio } = await cargar("utils/analisisValidation");
const {
  aplicarGeneracion,
  confirmarRequerimientos,
  crearEstimacionVacia,
  normalizarEstimacion,
} = await cargar("utils/estimacionState");
const {
  calcularRequerimiento,
  sumarRequerimientos,
  motivoBloqueoRequerimientos,
  validarRequerimiento,
} = await cargar("utils/calculoRequerimientos");
const { obtenerBaseFactores } = await cargar("utils/calculoFactores");
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");

const analisis = {
  ...analisisObligatoriosCompletos(crearAnalisisVacio),
  nombre: "Portal de pedidos",
  alcance: "Portal web para gestionar pedidos",
  exclusiones: ["Pagos"],
  restricciones: ["Sin bases públicas"],
  riesgos: ["Disponibilidad del ERP"],
  requisitosNoFuncionales: ["Debe responder en dos segundos"],
  lenguaje: "Java",
  necesidades: [
    necesidad({
      nombre: "Registrar pedidos",
      detalle: "Permite registrar y validar pedidos",
      aplicaciones: ["Portal"],
      criterios: ["El pedido conserva su identificador"],
    }),
  ],
};
const fila = (cambios = {}) => ({
  "Código de requerimiento": "REQ-001",
  Nombre: "Registrar pedidos",
  Descripción: "Guardar el pedido en el portal web",
  "Complejidad de código": "Promedio",
  "Complejidad del requerimiento": "Completo",
  Usabilidad: 2,
  Tamaño: 6,
  "Tamaño total": 12,
  "Esfuerzo programado (horas)": 12 / 0.115,
  ...cambios,
});
const resultado = (...filas) => ({
  id: "22d3e84a-d1c9-4a3f-9d2e-e3c9369fe814",
  estado: "completo",
  resultado: { Requerimientos: filas },
  avisos: [],
});

test("una plataforma personalizada existente como IBS no se marca como faltante", () => {
  const requerimiento = {
    nombre: "Acceder al sistema",
    descripcion: "Permitir el acceso mediante la plataforma IBS.",
    complejidadCodigo: "promedio",
    complejidadRequerimiento: "simple",
    usabilidad: 1,
    lenguaje: "Java",
    plataforma: "IBS",
    comentario: "",
  };
  assert.deepEqual(
    validarRequerimiento(requerimiento, requerimiento.plataforma),
    [],
  );
});

test("envía el DTO de análisis sin transformarlo y reanuda con el ID del orquestador", async (t) => {
  const vistas = [];
  const respuesta = [
    {
      codigo: "REQ-001",
      nombre: "Registrar pedidos",
      descripcion: "Guardar el pedido en el portal web",
      complejidadCodigo: "promedio",
      complejidadRequerimiento: "complejo",
      usabilidad: 2,
      necesidadId: null,
      lenguaje: "Java",
      plataforma: "Web",
    },
  ];
  const idRespuesta = "22d3e84a-d1c9-4a3f-9d2e-e3c9369fe814";
  t.mock.method(globalThis, "fetch", async (ruta, init) => {
    vistas.push({ ruta, init });
    if (vistas.length === 1)
      return Response.json(
        { detail: { id: idRespuesta, mensaje: "Análisis pendiente." } },
        { status: 502 },
      );
    return Response.json(respuesta);
  });
  const estimacionId = "estimacion-local";
  let reintentarId;
  await assert.rejects(
    requerimientosService.generar(analisis, estimacionId),
    (error) => {
    reintentarId = idEstimacionPendiente(error);
    return (
      error.message === "Análisis pendiente." && reintentarId === idRespuesta
    );
    },
  );
  const salida = await requerimientosService.generar(analisis, estimacionId, {
    reintentarId,
  });
  assert.equal(vistas.length, 2);
  assert.match(vistas[0].ruta, /\/api\/a1\/estimaciones$/);
  const entrada = JSON.parse(vistas[0].init.body);
  assert.deepEqual(entrada, analisis);
  assert.match(vistas[1].ruta, new RegExp("/" + idRespuesta + "/reanudar$"));
  assert.equal(vistas[1].init.method, "POST");
  assert.equal(vistas[1].init.body, undefined);
  assert.equal(Array.isArray(salida), true);
  assert.equal(salida.length, 1);
  assert.equal(salida[0].id, estimacionId + ":REQ-001");
  assert.equal(salida[0].necesidadId, null);
  assert.equal(salida[0].complejidadRequerimiento, "complejo");
  assert.deepEqual(Object.keys(salida[0]), [
    "id",
    "codigo",
    "nombre",
    "descripcion",
    "complejidadCodigo",
    "complejidadRequerimiento",
    "usabilidad",
    "necesidadId",
    "plataforma",
    "comentario",
    "origen",
    "lenguaje",
    "productividad",
    "tamanio",
    "tamanioTotal",
    "esfuerzo",
  ]);
  assert.equal(salida[0].tamanioTotal, salida[0].tamanio * salida[0].usabilidad);
  assert.equal(salida[0].esfuerzo, salida[0].tamanioTotal / salida[0].productividad);
  const estadoBase = { ...crearEstimacionVacia(), id: estimacionId, analisis };
  const snapshot = { estimacionId, analisis };
  const estadoGenerado = aplicarGeneracion(
    estadoBase,
    salida,
    snapshot,
  );
  assert.equal(estadoGenerado.requerimientos[0].necesidadId, null);
  assert.equal(
    parsearEstadoEstimacion(estadoGenerado).requerimientos[0].necesidadId,
    null,
  );
  assert.throws(
    () =>
      aplicarGeneracion(
        estadoBase,
        [{ ...salida[0], necesidadId: "necesidad-desconocida" }],
        snapshot,
      ),
    /asociación a una necesidad/,
  );
});

test("aplica varios componentes por necesidad, preserva cálculos al recargar y alimenta Factores", () => {
  const respuesta = adaptarRespuestaA1(
    resultado(
      fila(),
      fila({ "Código de requerimiento": "REQ-002", Nombre: "Validar pedidos" }),
    ),
    analisis,
  );
  const inicial = { ...crearEstimacionVacia(), analisis };
  const requerimientos = respuesta.requerimientos.map((item) => ({
    id: inicial.id + ":" + item.codigo,
    codigo: item.codigo,
    nombre: item.nombre,
    descripcion: item.descripcion,
    complejidadCodigo: item.complejidadCodigo,
    complejidadRequerimiento: item.complejidadRequerimiento,
    usabilidad: item.usabilidad,
    necesidadId: item.necesidadId,
    lenguaje: item.calculoA1.lenguaje,
    plataforma: item.plataforma,
    programa: "Portal",
    origen: "IA",
    productividad:
      (item.calculoA1.tamanoBase * item.usabilidad) /
      item.calculoA1.esfuerzo,
    tamanio: item.calculoA1.tamanoBase,
    tamanioTotal: item.calculoA1.tamanoBase * item.usabilidad,
    esfuerzo: item.calculoA1.esfuerzo,
  }));
  const estimacion = aplicarGeneracion(inicial, requerimientos, {
    estimacionId: inicial.id,
    analisis,
  });
  const recuperada = parsearEstadoEstimacion(estimacion);
  const [primero, segundo] = recuperada.requerimientos;
  assert.equal(primero.necesidadId, analisis.necesidades[0].id);
  assert.equal(primero.programa, "Portal");
  assert.equal(segundo.necesidadId, null);
  assert.equal(segundo.plataforma, "Web");
  assert.equal(
    calcularRequerimiento(primero, analisis.lenguaje).esfuerzo,
    12 / 0.115,
  );
  const editado = { ...primero, complejidadCodigo: "simple", usabilidad: 3 };
  assert.equal(
    calcularRequerimiento(editado, analisis.lenguaje).tamanoTotal,
    9,
  );
  assert.ok(Math.abs(obtenerBaseFactores(recuperada) - 24 / 0.115) < 1e-10);
  assert.equal(confirmarRequerimientos(recuperada).etapaActual, "factores");
});

test("recalcula borradores con horas antiguas o pendientes para cualquier lenguaje", () => {
  for (const lenguaje of ["Java", "Python", "Go", "Ruby", "Python, Go"]) {
    const datos = { ...analisis, lenguaje };
    const inicial = { ...crearEstimacionVacia(), analisis: datos };
    const respuesta = adaptarRespuestaA1(
      resultado(
        fila({ "Esfuerzo programado (horas)": 12 / 0.105 }),
        fila({
          "Código de requerimiento": "REQ-002",
          "Esfuerzo programado (horas)": null,
        }),
      ),
      datos,
    );
    respuesta.avisos = [
      "REQ-002: falta una productividad configurada para el lenguaje declarado y asignable; esfuerzo pendiente.",
    ];
    const guardada = aplicarGeneracion(inicial, respuesta, {
      estimacionId: inicial.id,
      analisis: datos,
    });
    const recuperada = normalizarEstimacion(parsearEstadoEstimacion(guardada));
    for (const requerimiento of recuperada.requerimientos) {
      assert.deepEqual(calcularRequerimiento(requerimiento, lenguaje), {
        tamanoBase: 6,
        tamanoTotal: 12,
        productividad: 0.115,
        esfuerzo: 12 / 0.115,
      });
    }
    assert.deepEqual(recuperada.avisosEstimacion, []);
    assert.equal(
      sumarRequerimientos(recuperada.requerimientos, lenguaje).validos,
      2,
    );
    assert.equal(confirmarRequerimientos(recuperada).etapaActual, "factores");
  }
});

test("el esfuerzo base usa la clasificación y la usabilidad vigentes con precisión completa", () => {
  const respuesta = adaptarRespuestaA1(
    resultado(
      fila({
        "Complejidad de código": "Simple",
        "Complejidad del requerimiento": "Simple",
        Usabilidad: 1,
        Tamaño: 1,
        "Tamaño total": 1,
        "Esfuerzo programado (horas)": 1 / 0.105,
      }),
      fila({
        "Código de requerimiento": "REQ-002",
        "Complejidad del requerimiento": "Promedio",
        Tamaño: 4,
        "Tamaño total": 8,
        "Esfuerzo programado (horas)": 8 / 0.105,
      }),
      fila({
        "Código de requerimiento": "REQ-003",
        "Complejidad de código": "Completo",
        Usabilidad: 3,
        Tamaño: 10,
        "Tamaño total": 30,
        "Esfuerzo programado (horas)": 30 / 0.105,
      }),
    ),
    analisis,
  );
  const [primero, ...resto] = respuesta.requerimientos;
  const requerimientos = [{ ...primero, usabilidad: 2 }, ...resto];
  assert.ok(
    Math.abs(obtenerBaseFactores({ requerimientos, analisis }) - 40 / 0.115) <
      1e-10,
  );
});

test("un requerimiento manual usa la productividad uniforme", () => {
  const datos = {
    nombre: "Procesar ventas",
    descripcion: "Lee un archivo de ventas",
    programa: "Portal de ventas",
    plataforma: "Web",
    comentario: "",
    complejidadCodigo: "promedio",
    complejidadRequerimiento: "complejo",
    usabilidad: 2,
  };
  assert.deepEqual(calcularRequerimiento(datos, analisis.lenguaje), {
    tamanoBase: 6,
    tamanoTotal: 12,
    productividad: 0.115,
    esfuerzo: 12 / 0.115,
  });
});

const analisisConsola = {
  ...analisisObligatoriosCompletos(crearAnalisisVacio),
  nombre: "Sistema de análisis de ventas",
  descripcion: "Aplicación en Python con un menú de consola",
  alcance: "Procesa archivos CSV y genera gráficos desde la línea de comandos",
  lenguaje: "Python",
};
const filasConsola = [
  "Carga de archivos CSV",
  "Cálculo de indicadores",
  "Generación de gráficos",
  "Menú de consola",
].map((nombre, indice) => {
  const codigo = indice === 1 ? "Promedio" : "Simple";
  const tamano = indice === 1 ? 4 : 2;
  return fila({
    "Código de requerimiento": "REQ-00" + (indice + 1),
    Nombre: nombre,
    Descripción: nombre,
    "Complejidad de código": codigo,
    "Complejidad del requerimiento": "Promedio",
    Tamaño: tamano,
    "Tamaño total": tamano * 2,
    "Esfuerzo programado (horas)": (tamano * 2) / 0.115,
  });
});

test("la plataforma Consola se ofrece y se asigna a los requerimientos de un proyecto de consola", async () => {
  const catalogos =
    await requerimientosService.obtenerCatalogos(analisisConsola);
  assert.deepEqual(catalogos.plataformas, [
    "Web",
    "API",
    "Consola",
    "Móvil",
    "Proceso interno",
    "Tableros y reportes",
    "Datos y almacenamiento",
    "Alertas y notificaciones",
  ]);
  const respuesta = adaptarRespuestaA1(
    resultado(...filasConsola),
    analisisConsola,
  );
  assert.deepEqual(
    respuesta.requerimientos.map((item) => item.plataforma),
    Array(4).fill("Consola"),
  );
  const inicial = { ...crearEstimacionVacia(), analisis: analisisConsola };
  const estimacion = aplicarGeneracion(inicial, respuesta, {
    estimacionId: inicial.id,
    analisis: analisisConsola,
  });
  assert.equal(motivoBloqueoRequerimientos(estimacion), null);
  assert.equal(confirmarRequerimientos(estimacion).etapaActual, "factores");
  assert.ok(Math.abs(obtenerBaseFactores(estimacion) - 20 / 0.115) < 1e-10);
});

test("al cargar un borrador se recupera Consola en filas vacías y se respetan las plataformas elegidas", () => {
  const respuesta = adaptarRespuestaA1(
    resultado(...filasConsola),
    analisisConsola,
  );
  const inicial = { ...crearEstimacionVacia(), analisis: analisisConsola };
  const anterior = aplicarGeneracion(inicial, respuesta, {
    estimacionId: inicial.id,
    analisis: analisisConsola,
  });
  anterior.requerimientos[0].plataforma = "";
  anterior.requerimientos[1].plataforma = "API";
  const borrador = normalizarEstimacion(parsearEstadoEstimacion(anterior));
  assert.equal(anterior.requerimientos[0].plataforma, "");
  assert.equal(borrador.requerimientos[0].plataforma, "Consola");
  assert.equal(borrador.requerimientos[1].plataforma, "API");
  assert.equal(confirmarRequerimientos(borrador).etapaActual, "factores");
  assert.ok(Math.abs(obtenerBaseFactores(borrador) - 20 / 0.115) < 1e-10);
});

test("la evidencia del requerimiento tiene prioridad sobre el alcance general", () => {
  const respuesta = adaptarRespuestaA1(
    resultado(
      fila({ Descripción: "Publicar los resultados en un portal web" }),
      fila({
        "Código de requerimiento": "REQ-002",
        Descripción: "Compartir los resultados entre la consola y una API",
      }),
    ),
    analisisConsola,
  );
  assert.deepEqual(
    respuesta.requerimientos.map((item) => item.plataforma),
    ["Web", ""],
  );
});

test("vincula componentes renombrados, distingue API de móvil y guarda tecnologías documentadas", () => {
  const contexto = {
    ...analisis,
    frameworks: ["SHAP"],
    necesidades: [
      necesidad({
        id: "nf-ajena",
        nombre: "Publicar avisos",
        entregables: ["Pantalla de avisos"],
      }),
      necesidad({
        nombre: "Motor que estima el riesgo",
        detalle: "Evalúa con SHAP y genera resultados en un servicio REST.",
        entregables: ["Motor de Scoring"],
        aplicaciones: ["Banca móvil"],
      }),
    ],
  };
  const respuesta = adaptarRespuestaA1(
    resultado(
      fila({
        Nombre: "Motor de Scoring",
        Descripción: "Calcula el puntaje",
        "Necesidad de origen": 1,
        Plataforma: "API",
        Tecnologías: ["SHAP", "Docker"],
      }),
      fila({
        "Código de requerimiento": "REQ-002",
        Nombre: "Job diario",
        Descripción: "Actualiza el puntaje",
        "Necesidad de origen": 2,
        Plataforma: "Proceso interno",
      }),
      fila({
        "Código de requerimiento": "REQ-003",
        Nombre: "Pantalla de alertas",
        Descripción: "Muestra resultados",
        "Necesidad de origen": 2,
      }),
    ),
    contexto,
  );
  const inicial = { ...crearEstimacionVacia(), analisis: contexto };
  const recuperada = parsearEstadoEstimacion(
    aplicarGeneracion(inicial, respuesta, {
      estimacionId: inicial.id,
      analisis: contexto,
    }),
  );
  assert.deepEqual(
    recuperada.requerimientos.map((item) => item.plataforma),
    ["API", "Proceso interno", "Móvil"],
  );
  assert.ok(
    recuperada.requerimientos.every(
      (item) => item.necesidadId === contexto.necesidades[1].id,
    ),
  );
  assert.deepEqual(recuperada.requerimientos[0].tecnologias, ["SHAP"]);
});

test("clasifica componentes técnicos sin confundirlos con las aplicaciones que los consumen", () => {
  const casos = [
    ["Cálculo SHAP y dictamen", "Proceso interno"],
    ["Reglas de segmentación preventiva", "Proceso interno"],
    ["Motor de políticas de dictamen", "Proceso interno"],
    ["Motor de políticas de dictamen API", "API"],
    ["Dashboard MLOps", "Tableros y reportes"],
    ["Dashboard de jobs", "Tableros y reportes"],
    ["Dashboard web de calidad", "Web"],
    ["Repositorio inmutable de logs", "Datos y almacenamiento"],
    ["Alertas de degradación", "Alertas y notificaciones"],
    ["Alertas de un pipeline", "Alertas y notificaciones"],
    ["Pantalla de alertas", ""],
    ["Cola de eventos de alertas", "Proceso interno"],
    [
      "Visibilidad de operación",
      "Tableros y reportes",
      "Crea un tablero de seguimiento",
    ],
  ];
  const contexto = {
    ...analisis,
    descripcion: "Sistema de evaluación crediticia",
    alcance: "Clasificar y monitorear riesgos",
    necesidades: [necesidad({ aplicaciones: ["Base de Datos de Auditoría"] })],
  };
  const respuesta = adaptarRespuestaA1(
    resultado(
      ...casos.map(([Nombre, , Descripción], indice) =>
        fila({
          "Código de requerimiento":
            "REQ-" + String(indice + 1).padStart(3, "0"),
          Nombre,
          Descripción: Descripción ?? "Componente del monitoreo de riesgo",
          "Necesidad de origen": 1,
        }),
      ),
    ),
    contexto,
  );
  assert.deepEqual(
    respuesta.requerimientos.map((item) => item.plataforma),
    casos.map(([, plataforma]) => plataforma),
  );
});

test("un borrador móvil recupera las plataformas de interfaz y servicios sin recalcular horas", () => {
  const analisisMovil = {
    ...analisis,
    nombre: "Afiliación a pagos automáticos",
    descripcion: "Permitir la afiliación desde la aplicación móvil del banco",
    alcance: "Afiliación, gestión y ejecución de pagos automáticos",
  };
  const componentes = [
    [
      "Diseño de interfaz de afiliación",
      "Seleccionar el proveedor y elegir una cuenta bancaria",
    ],
    [
      "Servicio backend para registrar afiliaciones",
      "Registrar las afiliaciones y validar los datos",
    ],
    ["Integración con APIs de proveedores", "Validar el código de suministro"],
    [
      "Pantalla de consulta de afiliaciones",
      "Mostrar las afiliaciones activas",
    ],
    [
      "Compartir resultados",
      "Compartir los resultados entre la consola y una API",
    ],
    ["Validación de saldo", "Verificar el saldo antes de ejecutar el pago"],
  ].map(([Nombre, descripcion], indice) =>
    fila({
      "Código de requerimiento": "REQ-00" + (indice + 1),
      Nombre,
      Descripción: descripcion,
    }),
  );
  const esperado = ["Móvil", "API", "API", "Móvil", "", "Móvil"];
  const respuesta = adaptarRespuestaA1(
    resultado(...componentes),
    analisisMovil,
  );
  assert.deepEqual(
    respuesta.requerimientos.map((item) => item.plataforma),
    esperado,
  );

  const inicial = { ...crearEstimacionVacia(), analisis: analisisMovil };
  const anterior = aplicarGeneracion(inicial, respuesta, {
    estimacionId: inicial.id,
    analisis: analisisMovil,
  });
  anterior.requerimientos[3].plataforma = "Web";
  for (const indice of [0, 1, 2, 5])
    anterior.requerimientos[indice].plataforma = "";
  anterior.requerimientos[5].origen = "Manual";
  delete anterior.requerimientos[5].calculoA1;
  const borrador = normalizarEstimacion(parsearEstadoEstimacion(anterior));
  assert.deepEqual(
    borrador.requerimientos.map((item) => item.plataforma),
    ["Móvil", "API", "API", "Web", "", ""],
  );
  assert.equal(anterior.requerimientos[0].plataforma, "");
  assert.match(
    motivoBloqueoRequerimientos(borrador),
    /2 requerimientos incompletos/,
  );

  borrador.requerimientos[4].plataforma = "API";
  borrador.requerimientos[5].plataforma = "Móvil";
  assert.equal(confirmarRequerimientos(borrador).etapaActual, "factores");
  assert.equal(
    sumarRequerimientos(borrador.requerimientos, borrador.analisis.lenguaje)
      .validos,
    6,
  );
});
