import assert from "node:assert/strict";
import { after, describe, test } from "node:test";
import {
  analisisObligatoriosCompletos,
  crearServidorPruebas,
  necesidad,
} from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const validacion = await cargar("utils/analisisValidation");
const servicio = await cargar("services/requerimientosService");
const estado = await cargar("utils/estimacionState");
const schema = await cargar("utils/borradoresSchema");
const request = () => ({
  estimacionId: "estimacion-prueba",
  analisis: {
    ...analisisObligatoriosCompletos(validacion.crearAnalisisVacio),
    lenguaje: "TypeScript",
    necesidades: [
      necesidad({
        id: "nf-pagos",
        nombre: "Registrar pago",
        detalle: "Registrar el pago y su comprobante",
        entregables: ["Formulario de pago", "Consulta de comprobantes"],
        aplicaciones: ["Portal"],
        criterios: ["El pago conserva su identificador"],
      }),
      necesidad({
        id: "nf-reportes",
        nombre: "Consultar reporte",
        detalle: "Consultar pagos por estado",
        entregables: ["Reporte de pagos"],
      }),
    ],
  },
});
describe("Generación de requerimientos y confirmación atómica", () => {
  test("deriva una fila determinista por necesidad, conserva el nombre y no muta la entrada", () => {
    const entrada = request();
    const original = structuredClone(entrada);
    const respuesta = servicio.generarRequerimientosLocales(entrada);
    assert.equal(respuesta.requerimientos.length, 2);
    assert.deepEqual(respuesta, servicio.generarRequerimientosLocales(entrada));
    assert.deepEqual(entrada, original);
    assert.deepEqual(
      respuesta.requerimientos.map((item) => item.codigo),
      ["REQ-001", "REQ-002"],
    );
    assert.deepEqual(
      respuesta.requerimientos.map((item) => item.nombre),
      entrada.analisis.necesidades.map((item) => item.nombre),
    );
    assert.equal(respuesta.requerimientos[0].necesidadId, "nf-pagos");
    assert.match(respuesta.requerimientos[0].descripcion, /Registrar el pago/);
    assert.equal(respuesta.requerimientos[0].programa, "Portal");
    assert.equal(respuesta.requerimientos[0].origen, "IA");
    assert.deepEqual(respuesta.requerimientos[0].criteriosAceptacion, [
      "El pago conserva su identificador",
    ]);
    assert.equal(
      new Set(respuesta.requerimientos.map((item) => item.id)).size,
      2,
    );
    const modificada = structuredClone(entrada);
    modificada.analisis.necesidades[0].detalle =
      "Validar comprobante y registrar el pago";
    assert.notDeepEqual(
      respuesta,
      servicio.generarRequerimientosLocales(modificada),
    );
  });
  test("no genera con lenguaje vacío ni necesidades incompletas y valida cobertura", () => {
    const entrada = request();
    entrada.analisis.lenguaje = "";
    assert.throws(
      () => servicio.generarRequerimientosLocales(entrada),
      /obligatorios/,
    );
    const incompleta = request();
    incompleta.analisis.necesidades[0].entregables = [];
    assert.throws(
      () => servicio.generarRequerimientosLocales(incompleta),
      /obligatorios/,
    );
    const completa = request();
    const respuesta = servicio.generarRequerimientosLocales(completa);
    const extranjera = structuredClone(respuesta);
    extranjera.requerimientos[0].necesidadId = "fuera-del-analisis";
    assert.throws(
      () => servicio.validarCobertura(completa, extranjera),
      /corresponde/,
    );
  });
  test("sólo una respuesta completa del snapshot vigente abre Requerimientos y una edición la invalida", () => {
    const entrada = request();
    const original = {
      ...estado.crearEstimacionVacia(),
      id: entrada.estimacionId,
      analisis: entrada.analisis,
    };
    const respuesta = servicio.generarRequerimientosLocales(entrada);
    const sinGenerar = {
      ...original,
      estadosEtapas: { ...original.estadosEtapas, analisis: "completada" },
    };
    assert.equal(estado.puedeAccederEtapa(sinGenerar, "requerimientos"), false);
    const confirmada = estado.aplicarGeneracion(original, respuesta, entrada);
    assert.equal(confirmada.etapaActual, "requerimientos");
    assert.equal(confirmada.estadosEtapas.analisis, "completada");
    assert.equal(confirmada.estadosEtapas.requerimientos, "pendiente");
    assert.deepEqual(confirmada.requerimientos, respuesta.requerimientos);
    assert.equal(estado.puedeAccederEtapa(confirmada, "requerimientos"), true);
    assert.deepEqual(original.requerimientos, []);
    const cambiada = estado.editarAnalisis(confirmada, {
      ...confirmada.analisis,
      objetivo: "Objetivo revisado",
    });
    assert.deepEqual(cambiada.requerimientos, confirmada.requerimientos);
    assert.equal(cambiada.estadosEtapas.requerimientos, "desactualizada");
    assert.equal(estado.puedeAccederEtapa(cambiada, "requerimientos"), true);
    assert.equal(estado.aplicarGeneracion(cambiada, respuesta, entrada), null);
    assert.equal(
      estado.aplicarGeneracion(
        { ...original, id: "otro-proyecto" },
        respuesta,
        entrada,
      ),
      null,
    );
  });
  test("los borradores antiguos se leen sin resultados; los nuevos conservan el resultado y participan en dirty", () => {
    const entrada = request();
    const original = {
      ...estado.crearEstimacionVacia(),
      id: entrada.estimacionId,
      analisis: entrada.analisis,
    };
    const legacy = { ...original };
    delete legacy.requerimientos;
    assert.deepEqual(schema.parsearEstadoEstimacion(legacy).requerimientos, []);
    const confirmada = estado.aplicarGeneracion(
      original,
      servicio.generarRequerimientosLocales(entrada),
      entrada,
    );
    assert.deepEqual(
      schema.parsearEstadoEstimacion(confirmada).requerimientos,
      confirmada.requerimientos,
    );
    assert.equal(estado.tieneCambiosSinGuardar(confirmada, original), true);
    assert.equal(
      estado.tieneCambiosSinGuardar(
        { ...confirmada, etapaActual: "analisis" },
        confirmada,
      ),
      false,
    );
  });
  test("el servicio publica progreso real y entrega sólo al terminar, capturando su snapshot", async () => {
    const entrada = request();
    const original = structuredClone(entrada);
    const avances = [];
    const inicio = performance.now();
    const tarea = servicio.requerimientosService.generar(entrada, {
      onProgreso: (progreso) => avances.push({ ...progreso }),
    });
    entrada.analisis.necesidades[0].detalle =
      "Cambio externo después de comenzar";
    const respuesta = await tarea;
    assert.ok(performance.now() - inicio >= 3000);
    assert.deepEqual(
      respuesta,
      servicio.generarRequerimientosLocales(original),
    );
    assert.equal(avances[0].paso, 0);
    assert.equal(avances.at(-1).paso, 3);
    assert.equal(avances.at(-1).analizadas, 2);
    assert.equal(
      avances.some(
        (progreso) => progreso.paso === 1 && progreso.analizadas === 1,
      ),
      true,
    );
    assert.ok(
      avances.every((progreso) => progreso.analizadas <= progreso.total),
    );
  });
  test("cancelar corta el servicio sin resultado ni confirmación parcial", async () => {
    const entrada = request();
    const controller = new AbortController();
    const avances = [];
    const tarea = servicio.requerimientosService.generar(entrada, {
      signal: controller.signal,
      onProgreso: (p) => avances.push({ ...p }),
    });
    controller.abort();
    await assert.rejects(tarea, (error) => error.name === "AbortError");
    assert.deepEqual(avances, [{ paso: 0, analizadas: 0, total: 2 }]);
  });
});
