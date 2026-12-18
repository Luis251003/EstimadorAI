import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { createElement, useContext } from "react";
import { renderToString } from "react-dom/server";
import {
  analisisObligatoriosCompletos,
  crearServidorPruebas,
} from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas({ testingMock: false });
const { EstimacionContext, EstimacionProvider } = await server.ssrLoadModule(
  "/src/store/EstimacionContext.tsx",
);
const estados = await cargar("utils/estimacionState");
const { crearAnalisisVacio } = await cargar("utils/analisisValidation");
const { aRequerimiento } = await cargar(
  "services/requerimiento/requerimientosHelper",
);
const { borradoresService } = await cargar(
  "services/borrador/borradoresService",
);
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");
const { leerRespuestaTesting } = await cargar("utils/testingAgenteSchema");
const { solicitarTesting } = await cargar("services/testingAgenteService");
const { crearEntradaTesting } = await cargar("utils/testingMapper");
const { calcularPestanasFactores } = await cargar("utils/acumuladosFactores");
const { formatearHoras } = await cargar("utils/formatosEstimacion");
const { testingService } = await cargar("services/testingService");
const { factoresService, proponerFactores } = await cargar(
  "services/factoresService",
);

const original = globalThis.fetch;
after(async () => {
  globalThis.fetch = original;
  await server.close();
});

function proyecto() {
  const estado = estados.crearEstimacionVacia();
  estado.analisis = analisisObligatoriosCompletos(crearAnalisisVacio);
  const datos = { estimacionId: estado.id, analisis: estado.analisis };
  const req = aRequerimiento(
    {
      codigo: "REQ-001",
      nombre: "Acceso",
      descripcion: "Ingreso",
      complejidadCodigo: "simple",
      complejidadRequerimiento: "promedio",
      usabilidad: 1,
      lenguaje: estado.analisis.lenguaje,
      plataforma: "Web",
      necesidadId: null,
    },
    estado.id,
  );
  return estados.aplicarGeneracion(estado, [req], datos);
}

function propuesta(baseDesarrollo, regresion = 38) {
  const actividades = [
    ["f4-uat-1", "UAT", 33, true],
    ["f4-uat-2", "UAT Ciclo 2", 25, false],
    ["f4-regresion", "Pruebas de regresión", regresion, false],
  ].map(([id, nombre, parametro, referenciaUat1], i) => ({
    id,
    nombre,
    parametro,
    referenciaUat1,
    origen: "IA",
    equipo: "Calidad",
    comentario:
      i === 2 && !regresion ? "No aplica." : "Justificación del agente",
    metodo: i === 2 ? "fijo" : "desarrollo",
    aplica: i !== 2 || regresion > 0,
    horas: i === 2 ? parametro : baseDesarrollo * (parametro / 100),
  }));
  const totalHoras = actividades.reduce((total, a) => total + a.horas, 0);
  return {
    actividades,
    baseDesarrollo,
    totalHoras,
    puntaje: 3.75,
    nivel: "alto",
    criterios: Object.fromEntries(
      Object.entries({
        funcional: 4,
        integraciones: 3,
        criticidad: 5,
        impacto: 5,
        requisitos: 2,
        ambiente: 3,
        automatizacion: null,
        historial: 3,
      }).map(([k, puntaje]) => [k, { puntaje, evidencia: k }]),
    ),
    rangoHoras: [totalHoras - Math.min(regresion, 18), totalHoras + 15.6],
    avisos: ["Validar con Calidad."],
  };
}

function montar(estimacion = proyecto()) {
  let ctx;
  function Capturar() {
    ctx = useContext(EstimacionContext);
    return null;
  }
  renderToString(
    createElement(EstimacionProvider, null, createElement(Capturar)),
  );
  ctx.cargarBorrador({ estimacion });
  return ctx;
}

let guardado, llamadas;
beforeEach(() => {
  llamadas = [];
  guardado = null;
  borradoresService.guardar = async ({ estimacion }) => {
    guardado = parsearEstadoEstimacion(estimacion);
    return { borrador: { estimacion: guardado } };
  };
  factoresService.inicializar = async (datos) => proponerFactores(datos);
  globalThis.fetch = (url, init) => {
    const { promise, resolve } = Promise.withResolvers();
    const entrada = JSON.parse(init.body);
    llamadas.push({
      url,
      init,
      entrada,
      resolve,
      responder: (horas) =>
        resolve(Response.json(propuesta(entrada.baseDesarrollo, horas))),
    });
    return promise;
  };
});

const esperar = (ctx) => ctx.guardarTesting({ accion: "inicializar" });
async function generar(ctx) {
  assert.equal(await ctx.completarRequerimientos(), true);
  llamadas.at(-1).responder();
  await esperar(ctx);
  await ctx.guardarBorrador();
}

test("el ejemplo F4 conserva precisión, evidencia nula y regresión excluida", () => {
  const base = 313.04347826086956;
  const dto = leerRespuestaTesting(propuesta(base), base);
  assert.equal(dto.totalHoras, 219.56521739130437);
  assert.equal(formatearHoras(dto.totalHoras), "219.6 h");
  assert.equal(dto.criterios.automatizacion.puntaje, null);
  const excluida = leerRespuestaTesting(propuesta(base, 0), base)
    .actividades[2];
  assert.equal(excluida.aplica, false);
  assert.equal(excluida.horas, 0);
  assert.equal(excluida.comentario, "No aplica.");
});

test("rechaza bases ajenas, filas duplicadas, horas inconsistentes y metadatos inválidos", () => {
  const dto = propuesta(100);
  assert.throws(() => leerRespuestaTesting(dto, 99));
  for (const modificar of [
    (d) => d.actividades.pop(),
    (d) => (d.actividades[1].id = d.actividades[0].id),
    (d) => d.actividades[0].horas++,
    (d) => (d.actividades[2].aplica = false),
    (d) => d.totalHoras++,
    (d) => (d.criterios.impacto.puntaje = 6),
    (d) => (d.rangoHoras = [1, 2]),
  ]) {
    const copia = structuredClone(dto);
    modificar(copia);
    assert.throws(() => leerRespuestaTesting(copia, 100));
  }
});

test("solo arranca tras guardar Requerimientos y comparte la petición entre pestañas", async () => {
  const estado = proyecto();
  const ctx = montar(estado);
  const pausa = Promise.withResolvers();
  const guardar = borradoresService.guardar;
  borradoresService.guardar = async (datos) => {
    await pausa.promise;
    return guardar(datos);
  };
  const confirmacion = ctx.completarRequerimientos();
  assert.equal(llamadas.length, 0);
  pausa.resolve();
  assert.equal(await confirmacion, true);
  assert.equal(guardado.etapaActual, "factores");
  const [{ url, init, entrada }] = llamadas;
  assert.equal(url, "http://127.0.0.1:8081/api/a2/testing");
  assert.equal(init.method, "POST");
  assert.deepEqual(Object.keys(entrada), [
    "baseDesarrollo",
    "analisis",
    "requerimientos",
  ]);
  assert.deepEqual(
    entrada.analisis.necesidades[0].criteriosAceptacion,
    estado.analisis.necesidades[0].criterios,
  );
  assert.equal(entrada.analisis.lenguaje, estado.analisis.lenguaje);
  assert.equal("comentario" in entrada.requerimientos[0], false);
  assert.equal("id" in entrada.requerimientos[0], false);
  assert.equal(
    entrada.baseDesarrollo,
    calcularPestanasFactores(estado).indicadores["comunes-especificos"].base,
  );
  const enCurso = esperar(ctx);
  ctx.inicializarDirectos();
  await ctx.guardarRiesgos({ accion: "inicializar" });
  await ctx.guardarBorrador();
  assert.equal(guardado.testingInicializado, false);
  assert.deepEqual(guardado.actividadesTesting, []);
  await assert.rejects(ctx.completarFactores(), /Testing/);
  llamadas[0].responder();
  await enCurso;
  await ctx.completarFactores();
  assert.equal(llamadas.length, 1);
  assert.equal(guardado.actividadesTesting[1].metodo, "desarrollo");
  assert.equal(guardado.actividadesTesting[1].parametro, 25);
  assert.equal(guardado.etapaActual, "resumen");
  assert.equal(
    calcularPestanasFactores(guardado).testing.total,
    guardado.evaluacionTesting.respuesta.totalHoras,
  );
});

test("sin guardado exitoso no se envía el proyecto", async () => {
  const ctx = montar();
  borradoresService.guardar = async () => {
    throw new Error("sin espacio");
  };
  await assert.rejects(ctx.completarRequerimientos(), /sin espacio/);
  assert.equal(llamadas.length, 0);
});

test("reabrir o reconfirmar no duplica y al cambiar entradas se respetan ediciones, altas y bajas", async () => {
  const ctx = montar();
  await generar(ctx);
  const datos = {
    nombre: "Ajuste",
    metodo: "fijo",
    parametro: 14,
    comentario: "Manual",
  };
  await ctx.guardarTesting({ accion: "editar", id: "f4-uat-2", datos });
  await ctx.guardarTesting({ accion: "eliminar", id: "f4-uat-1" });
  await ctx.guardarTesting({ accion: "agregar", datos });
  ctx.cargarBorrador({ estimacion: guardado });
  await ctx.completarRequerimientos();
  assert.equal(llamadas.length, 1);
  const req = guardado.requerimientos[0];
  await ctx.guardarRequerimiento(
    { ...req, comentario: "", descripcion: "Cambio de alcance" },
    req.id,
  );
  await ctx.completarRequerimientos();
  assert.equal(llamadas.length, 2);
  assert.equal(guardado.testingInicializado, false);
  llamadas[1].responder(24);
  await esperar(ctx);
  await ctx.guardarBorrador();
  assert.deepEqual(
    guardado.actividadesTesting.map((a) => a.parametro),
    [14, 24, 14],
  );
  assert.equal(
    guardado.evaluacionTesting.respuesta.actividades[1].parametro,
    25,
  );
});

test("un error no introduce datos simulados y el reintento se guarda", async () => {
  const ctx = montar();
  await ctx.completarRequerimientos();
  llamadas[0].resolve(Response.json({}, { status: 503 }));
  await esperar(ctx);
  await ctx.guardarBorrador();
  assert.equal(guardado.testingInicializado, false);
  const reintento = esperar(ctx);
  llamadas[1].responder();
  await reintento;
  await ctx.guardarBorrador();
  assert.equal(guardado.testingInicializado, true);
});

test("un cambio de proyecto o de análisis cancela respuestas tardías incluso si el transporte ignora abort", async () => {
  const ctx = montar();
  await ctx.completarRequerimientos();
  const primera = esperar(ctx);
  const nuevo = proyecto();
  ctx.cargarBorrador({ estimacion: nuevo });
  await ctx.completarRequerimientos();
  const segunda = esperar(ctx);
  llamadas[0].responder();
  await primera;
  ctx.actualizarAnalisis({ ...nuevo.analisis, nombre: "Proyecto nuevo" });
  llamadas[1].responder();
  await segunda;
  await ctx.guardarBorrador();
  assert.equal(
    llamadas.every((p) => p.init.signal.aborted),
    true,
  );
  assert.equal(guardado.id, nuevo.id);
  assert.deepEqual(guardado.actividadesTesting, []);
});

test("si la IA llega durante un guardado se conserva también el cambio concurrente", async () => {
  const ctx = montar();
  await ctx.completarRequerimientos();
  await ctx.inicializarFactores();
  const pausa = Promise.withResolvers();
  const guardar = borradoresService.guardar;
  borradoresService.guardar = async (datos) => {
    await pausa.promise;
    return guardar(datos);
  };
  const guardando = ctx.eliminarFactor("ia-experiencia-tecnologica");
  const peticion = esperar(ctx);
  llamadas[0].responder();
  await new Promise((resolve) => setTimeout(resolve, 15));
  pausa.resolve();
  await Promise.all([guardando, peticion]);
  await ctx.guardarBorrador();
  assert.equal(guardado.testingInicializado, true);
  assert.equal(
    guardado.factores.some((f) => f.id === "ia-experiencia-tecnologica"),
    false,
  );
});

test("F4 puede responder antes de que terminen Comunes y Específicos", async () => {
  const ctx = montar();
  await ctx.completarRequerimientos();
  const pausa = Promise.withResolvers();
  factoresService.inicializar = async (datos) => {
    await pausa.promise;
    return proponerFactores(datos);
  };
  const comunes = ctx.inicializarFactores();
  llamadas[0].responder();
  await esperar(ctx);
  pausa.resolve();
  await comunes;
  await ctx.guardarBorrador();
  assert.ok(guardado.factoresInicializados && guardado.testingInicializado);
});

test("conserva borradores anteriores y actualiza solo la simulación intacta al reconfirmar", async () => {
  const estado = estados.confirmarRequerimientos(proyecto());
  const { actividades } = testingService.aplicar(
    { accion: "inicializar" },
    [],
    crearEntradaTesting(estado).baseDesarrollo,
  );
  const antiguo = estados.actualizarTestingEnEstimacion(estado, actividades);
  const ctx = montar(antiguo);
  assert.equal(llamadas.length, 0);
  await ctx.completarRequerimientos();
  assert.deepEqual(guardado.actividadesTesting, actividades);
  assert.equal(guardado.testingInicializado, false);
  llamadas[0].responder();
  await esperar(ctx);
  await ctx.guardarBorrador();
  assert.equal(guardado.actividadesTesting[0].id, "f4-uat-1");
  antiguo.actividadesTesting[0].nombre = "Personalizado";
  antiguo.testingInicializado = false;
  ctx.cargarBorrador({ estimacion: antiguo });
  await ctx.completarRequerimientos();
  assert.equal(llamadas.length, 1);
  assert.equal(guardado.actividadesTesting[0].nombre, "Personalizado");
});

test("mensajes de error de contrato y disponibilidad", async () => {
  for (const [status, texto] of [
    [422, /Requerimientos/],
    [502, /inválida/],
    [503, /Ollama/],
    [504, /demasiado/],
  ]) {
    const pendiente = solicitarTesting(
      crearEntradaTesting(proyecto()),
      new AbortController().signal,
    );
    llamadas.at(-1).resolve(Response.json({}, { status }));
    await assert.rejects(pendiente, texto);
  }
});

test("restaurar una generación interrumpida no dispara otra petición automática", async () => {
  const ctx = montar();
  await ctx.completarRequerimientos();
  const pendiente = esperar(ctx);
  ctx.cargarBorrador({ estimacion: guardado });
  ctx.descartarCambios();
  assert.equal(llamadas.length, 1);
  llamadas[0].responder();
  await pendiente;
  const retry = esperar(ctx);
  assert.equal(llamadas.length, 2);
  llamadas[1].responder();
  await retry;
});

test("los comentarios internos no invalidan la evaluación de F4", async () => {
  const { huellaTesting } = await cargar("utils/testingMapper");
  const entrada = crearEntradaTesting(proyecto());
  const original = await huellaTesting(entrada);
  entrada.requerimientos[0].comentario = "Nota local";
  assert.equal(await huellaTesting(entrada), original);
  entrada.requerimientos[0].descripcion = "Cambio funcional";
  assert.notEqual(await huellaTesting(entrada), original);
});
