import assert from "node:assert/strict";
import { after, describe, test } from "node:test";
import {
  analisisObligatoriosCompletos,
  crearServidorPruebas,
} from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const calculo = await cargar("utils/calculoFactores");
const estados = await cargar("utils/estimacionState");
const { crearAnalisisVacio } = await cargar("utils/analisisValidation");
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");
const { parsearFactores } = await cargar("utils/factoresSchema");
const { proponerFactores, factoresService } = await cargar(
  "services/factoresService",
);
const datos = (extra = {}) => ({
  grupo: "comunes",
  nombre: "Documentación",
  descripcion: "",
  porcentajeBase: 10,
  porcentajeDesarrollo: 90,
  porcentajeCalidad: 10,
  comentario: "",
  ...extra,
});

function proyecto() {
  const estimacion = estados.crearEstimacionVacia();
  estimacion.analisis = analisisObligatoriosCompletos(crearAnalisisVacio);
  estimacion.requerimientos = [
    ["simple", "promedio", 1],
    ["promedio", "promedio", 2],
    ["simple", "simple", 1],
    ["complejo", "complejo", 3],
  ].map(([complejidadCodigo, complejidadRequerimiento, usabilidad], index) => ({
    id: "requerimiento-" + index,
    codigo: "REQ-00" + (index + 1),
    necesidadId: null,
    origen: "Manual",
    nombre: "Necesidad " + (index + 1),
    descripcion: "Descripción del comportamiento",
    complejidadCodigo,
    complejidadRequerimiento,
    usabilidad,
    programa: "Portal de pedidos",
    plataforma: "Web",
    comentario: "",
    entregables: [],
    aplicaciones: [],
    criteriosAceptacion: [],
  }));
  estimacion.proximoCodigoRequerimiento = 5;
  estimacion.estadosEtapas.analisis = "completada";
  estimacion.estadosEtapas.requerimientos = "completada";
  estimacion.estadosEtapas.factores = "pendiente";
  estimacion.etapaActual = "factores";
  return estimacion;
}
function inicializada() {
  const estimacion = proyecto();
  return estados.inicializarFactoresEnEstimacion(
    estimacion,
    proponerFactores(estimacion).factores,
  );
}

describe("Cálculo de Factores con base heredada", () => {
  test("hereda la base y suma los porcentajes de ambos grupos sin redondeo intermedio", () => {
    const estimacion = inicializada(),
      base = calculo.obtenerBaseFactores(estimacion);
    assert.ok(Math.abs(base - 41 / 0.115) < 1e-10);
    const resultado = calculo.resumirFactores(estimacion.factores, base);
    assert.ok(Math.abs(resultado.esfuerzoFactores - base * 0.27) < 1e-10);
    assert.ok(Math.abs(resultado.esfuerzoAcumulado - base * 1.27) < 1e-10);
  });
  test("distribuye el valor sin redondearlo y mantiene un único redondeo de presentación", () => {
    const resultado = calculo.calcularFactor(
      datos({
        porcentajeBase: 12.5,
        porcentajeDesarrollo: 40,
        porcentajeCalidad: 60,
      }),
      33.4,
    );
    assert.ok(Math.abs(resultado.valorHoras - 4.175) < 1e-10);
    assert.ok(Math.abs(resultado.horasDesarrollo - 1.67) < 1e-10);
    assert.ok(Math.abs(resultado.horasCalidad - 2.505) < 1e-10);
    assert.equal(calculo.redondear1Decimal(10.95), 11);
    assert.equal(calculo.redondear1Decimal(1.005 * 10), 10.1);
    assert.equal(calculo.redondear1Decimal(4.35), 4.4);
  });
  test("porcentajes inválidos no contribuyen, cero es válido y un bloque vacío conserva la base", () => {
    const casos = [
      { nombre: " " },
      { porcentajeBase: NaN },
      { porcentajeBase: 100.1 },
      { porcentajeBase: -1 },
      { porcentajeDesarrollo: 50.5 },
      { porcentajeCalidad: NaN },
      { porcentajeDesarrollo: 80, porcentajeCalidad: 10 },
    ];
    for (const extra of casos) {
      assert.ok(calculo.validarFactor(datos(extra)).length);
      assert.equal(calculo.calcularFactor(datos(extra), 127.35), null);
    }
    assert.equal(calculo.calcularFactor(datos(), NaN), null);
    assert.deepEqual(
      calculo.calcularFactor(datos({ porcentajeBase: 0 }), 127.35),
      { valorHoras: 0, horasDesarrollo: 0, horasCalidad: 0 },
    );
    const resumen = calculo.resumirFactores([], 127.35);
    assert.equal(resumen.esfuerzoFactores, 0);
    assert.equal(resumen.esfuerzoAcumulado, 127.35);
    assert.deepEqual(
      calculo.validarFactor(
        datos({ porcentajeDesarrollo: 80, porcentajeCalidad: 10 }),
      ),
      ["porcentajeDesarrollo", "porcentajeCalidad"],
    );
  });
});

describe("Propuesta y ciclo de vida de Factores", () => {
  test("las reglas dependen de tecnología y complejidad reales, con el orden de la captura", () => {
    const estimacion = proyecto(),
      respuesta = proponerFactores(estimacion);
    assert.equal(
      respuesta.factores.filter((item) => item.grupo === "comunes").length,
      6,
    );
    const especificos = respuesta.factores.filter(
      (item) => item.grupo === "especificos",
    );
    assert.deepEqual(
      especificos.map((item) => item.nombre),
      ["Experiencia tecnológica / Nueva tecnología", "Requisito complejo"],
    );
    assert.equal(especificos[0].descripcion, "TypeScript");
    assert.equal(especificos[1].descripcion, "Necesidad 4");
    assert.deepEqual(
      proponerFactores(estimacion),
      respuesta,
      "la misma entrada produce la misma respuesta",
    );
    estimacion.analisis.lenguaje = "";
    estimacion.requerimientos = estimacion.requerimientos.map((item) => ({
      ...item,
      complejidadCodigo: "simple",
      complejidadRequerimiento: "simple",
    }));
    assert.equal(proponerFactores(estimacion).factores.length, 6);
  });
  test("borrar todos conserva la inicialización y no resucita factores en una visita posterior", () => {
    const inicial = proyecto(),
      estimacion = inicializada();
    assert.equal(inicial.factoresInicializados, false);
    assert.deepEqual(inicial.factores, []);
    const vacia = estimacion.factores.reduce(
      (actual, factor) => estados.eliminarFactorEnEstimacion(actual, factor.id),
      estimacion,
    );
    assert.equal(vacia.factoresInicializados, true);
    assert.deepEqual(vacia.factores, []);
    assert.equal(
      estados.inicializarFactoresEnEstimacion(
        vacia,
        proponerFactores(vacia).factores,
      ),
      vacia,
    );
    const leida = parsearEstadoEstimacion(JSON.parse(JSON.stringify(vacia)));
    assert.equal(leida.factoresInicializados, true);
    assert.deepEqual(leida.factores, []);
  });
  test("editar conserva origen e identidad; el grupo no cambia; un alta manual no muta el original", () => {
    const original = inicializada(),
      previo = structuredClone(original),
      existente = original.factores.at(-1);
    const editada = estados.guardarFactorEnEstimacion(
      original,
      { ...existente, porcentajeBase: 3 },
      existente.id,
    );
    assert.equal(editada.factor.id, existente.id);
    assert.equal(editada.factor.origen, "IA");
    assert.throws(
      () =>
        estados.guardarFactorEnEstimacion(
          original,
          { ...existente, grupo: "comunes" },
          existente.id,
        ),
      /grupo/,
    );
    const alta = estados.guardarFactorEnEstimacion(
      original,
      datos({ nombre: "  Migración  " }),
    );
    assert.equal(alta.factor.origen, "Manual");
    assert.equal(alta.factor.nombre, "Migración");
    assert.deepEqual(original, previo);
  });
  test("el cambio de base conserva porcentajes y desactualiza el bloque de Estimación", () => {
    const estimacion = estados.confirmarFactores(inicializada());
    estimacion.estadosEtapas.resumen = "completada";
    estimacion.estadosEtapas["roles-costos"] = "completada";
    const requerimiento = estimacion.requerimientos[0];
    const cambio = estados.guardarRequerimientoEnEstimacion(
      estimacion,
      { ...requerimiento, usabilidad: 3 },
      requerimiento.id,
    ).estimacion;
    assert.ok(
      Math.abs(calculo.obtenerBaseFactores(cambio) - 45 / 0.115) < 1e-10,
    );
    assert.deepEqual(cambio.factores, estimacion.factores);
    assert.equal(cambio.estadosEtapas.factores, "desactualizada");
    assert.equal(cambio.estadosEtapas.resumen, "desactualizada");
    assert.equal(cambio.estadosEtapas["roles-costos"], "completada");
    assert.ok(
      Math.abs(
        calculo.resumirFactores(
          cambio.factores,
          calculo.obtenerBaseFactores(cambio),
        ).esfuerzoAcumulado -
          (45 / 0.115) * 1.27,
      ) < 1e-10,
    );
    assert.throws(() => estados.confirmarFactores(cambio), /Requerimientos/);
  });
  test("continuar guarda el estado completo y habilita Resumen; sólo los cambios de totales lo invalidan", () => {
    const completa = estados.confirmarFactores(inicializada());
    assert.equal(completa.estadosEtapas.factores, "completada");
    assert.equal(completa.estadosEtapas.resumen, "pendiente");
    assert.equal(completa.etapaActual, "resumen");
    completa.estadosEtapas.resumen = "completada";
    const existente = completa.factores[0];
    const comentario = estados.guardarFactorEnEstimacion(
      completa,
      { ...existente, comentario: "Revisión acordada" },
      existente.id,
    ).estimacion;
    assert.equal(comentario.estadosEtapas.resumen, "completada");
    const numerica = estados.guardarFactorEnEstimacion(
      completa,
      { ...existente, porcentajeBase: 11 },
      existente.id,
    ).estimacion;
    assert.equal(numerica.estadosEtapas.resumen, "desactualizada");
    assert.equal(estados.tieneCambiosSinGuardar(comentario, completa), true);
  });
  test("migra borradores sin Factores y rechaza porcentajes corruptos o ids duplicados", () => {
    const legacy = proyecto();
    delete legacy.factores;
    delete legacy.factoresInicializados;
    const migrada = parsearEstadoEstimacion(legacy);
    assert.equal(migrada.factoresInicializados, false);
    assert.deepEqual(migrada.factores, []);
    const factor = inicializada().factores[0];
    assert.throws(
      () => parsearFactores([{ ...factor, porcentajeBase: NaN }]),
      /inválido/,
    );
    assert.throws(() => parsearFactores([factor, factor]), /inválido/);
    assert.throws(
      () =>
        parsearEstadoEstimacion({ ...migrada, factoresInicializados: "sí" }),
      /no es válido/,
    );
  });
  test("la simulación cancela su espera sin devolver un catálogo tardío", async () => {
    const controller = new AbortController(),
      promesa = factoresService.inicializar(proyecto(), controller.signal);
    controller.abort();
    await assert.rejects(promesa, { name: "AbortError" });
  });
});
