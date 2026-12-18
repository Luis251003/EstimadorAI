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
const estado = await cargar("utils/estimacionState");
const schema = await cargar("utils/borradoresSchema");
const { ETAPA_IDS } = await cargar("models/Estimacion/EtapaId");
const { generarRequerimientosLocales } = await cargar(
  "services/requerimientosService",
);
const analisisCompleto = () =>
  analisisObligatoriosCompletos(validacion.crearAnalisisVacio);
function confirmar(inicial = estado.crearEstimacionVacia()) {
  const entrada = { ...inicial, analisis: analisisCompleto() };
  const snapshot = {
    estimacionId: entrada.id,
    analisis: structuredClone(entrada.analisis),
  };
  const confirmada = estado.aplicarGeneracion(
    entrada,
    generarRequerimientosLocales(snapshot),
    snapshot,
  );
  assert.ok(confirmada);
  return confirmada;
}

describe("Validación del análisis", () => {
  test("inicia vacío, sin necesidades, y los campos de un carácter son suficientes", () => {
    const vacio = validacion.crearAnalisisVacio();
    assert.equal(vacio.nombre, "");
    assert.deepEqual(vacio.necesidades, []);
    assert.equal(validacion.camposObligatoriosPendientes(vacio).length, 8);
    assert.equal(validacion.contarCamposCompletos(vacio), 0);
    assert.deepEqual(
      validacion.camposObligatoriosPendientes(analisisCompleto()),
      [],
    );
    const otra = validacion.crearAnalisisVacio();
    vacio.entregables.push("No compartir referencias");
    assert.deepEqual(otra.entregables, []);
  });

  test("cada necesidad exige nombre, detalle y entregables; los criterios son recomendados", () => {
    const datos = analisisCompleto();
    datos.necesidades = [validacion.crearNecesidadVacia()];
    assert.equal(validacion.camposObligatoriosPendientes(datos).length, 3);
    const completa = necesidad({ criterios: [] });
    datos.necesidades = [completa];
    assert.equal(validacion.necesidadCompleta(completa), true);
    assert.deepEqual(validacion.camposObligatoriosPendientes(datos), []);
    datos.necesidades.push(
      necesidad({
        id: "nf-2",
        nombre: " ",
        detalle: "\n",
        entregables: [" ", ""],
      }),
    );
    assert.equal(validacion.necesidadCompleta(datos.necesidades[1]), false);
    assert.equal(validacion.camposObligatoriosPendientes(datos).length, 3);
  });

  test("el progreso incluye campos opcionales sin convertirlos en obligatorios", () => {
    const datos = analisisCompleto();
    assert.equal(validacion.contarCamposCompletos(datos), 10);
    datos.riesgos = ["Riesgo documentado"];
    datos.lenguaje = "TypeScript";
    datos.necesidades = [necesidad()];
    assert.equal(validacion.contarCamposCompletos(datos), 11);
    assert.deepEqual(validacion.camposObligatoriosPendientes(datos), []);
  });
});

describe("Navegación, confirmaciones y snapshots", () => {
  test("solo la confirmación válida de análisis abre requerimientos", () => {
    const inicial = estado.crearEstimacionVacia();
    assert.equal(estado.puedeAccederEtapa(inicial, "analisis"), true);
    assert.equal(estado.puedeAccederEtapa(inicial, "requerimientos"), false);
    const confirmada = confirmar(inicial);
    assert.equal(estado.puedeAccederEtapa(confirmada, "requerimientos"), true);
    for (const etapa of ETAPA_IDS.slice(2))
      assert.equal(estado.puedeAccederEtapa(confirmada, etapa), false, etapa);
    const falsaConfirmacion = {
      ...inicial,
      estadosEtapas: { ...inicial.estadosEtapas, analisis: "completada" },
    };
    assert.equal(
      estado.puedeAccederEtapa(falsaConfirmacion, "requerimientos"),
      false,
    );
  });

  test("volver atrás conserva contenido y una edición invalida las confirmaciones", () => {
    const confirmada = confirmar();
    const atras = { ...confirmada, etapaActual: "analisis" };
    assert.deepEqual(atras.analisis, confirmada.analisis);
    const sinCambios = estado.editarAnalisis(
      atras,
      structuredClone(atras.analisis),
    );
    assert.equal(sinCambios.estadosEtapas.analisis, "completada");
    const editada = estado.editarAnalisis(confirmada, {
      ...confirmada.analisis,
      observaciones: "Cambio opcional",
    });
    assert.equal(editada.estadosEtapas.requerimientos, "desactualizada");
    assert.deepEqual(editada.requerimientos, confirmada.requerimientos);
    assert.equal(editada.etapaActual, "analisis");
    assert.equal(editada.analisis.nombre, confirmada.analisis.nombre);
    assert.equal(estado.puedeAccederEtapa(editada, "requerimientos"), true);
  });

  test("dirty compara contenido y confirmaciones e ignora la etapa visible y el orden de claves", () => {
    const guardada = confirmar();
    const navegada = { ...guardada, etapaActual: "requerimientos" };
    assert.equal(estado.tieneCambiosSinGuardar(navegada, guardada), false);
    const reordenada = {
      ...guardada,
      analisis: Object.fromEntries(Object.entries(guardada.analisis).reverse()),
    };
    assert.equal(estado.tieneCambiosSinGuardar(reordenada, guardada), false);
    assert.equal(
      estado.tieneCambiosSinGuardar(
        {
          ...guardada,
          estadosEtapas: {
            ...guardada.estadosEtapas,
            requerimientos: "desactualizada",
          },
        },
        guardada,
      ),
      true,
    );
    assert.equal(
      estado.tieneCambiosSinGuardar(
        { ...guardada, extraidos: ["nombre"] },
        guardada,
      ),
      true,
    );
    const snapshot = estado.clonarEstimacion(guardada);
    snapshot.analisis.entregables.push("Otro entregable");
    assert.equal(estado.tieneCambiosSinGuardar(snapshot, guardada), true);
    assert.deepEqual(guardada.analisis.entregables, ["E"]);
  });

  test("editar un campo humano retira solo su procedencia y conserva las otras etiquetas", () => {
    const anterior = { ...analisisCompleto(), necesidades: [necesidad()] };
    const origen = [
      "nombre",
      "objetivo",
      "necesidades.nf-1.nombre",
      "necesidades.nf-1.detalle",
    ];
    const siguiente = structuredClone(anterior);
    siguiente.necesidades[0].detalle = "Detalle revisado";
    assert.deepEqual(
      estado.conservarProcedencia(anterior, siguiente, origen),
      origen.filter((ruta) => !ruta.endsWith(".detalle")),
    );
    const sinNecesidades = { ...anterior, necesidades: [] };
    assert.deepEqual(
      estado.conservarProcedencia(anterior, sinNecesidades, origen),
      ["nombre", "objetivo"],
    );
  });

  test("cargar un snapshot corrige una ruta bloqueada y conserva datos desactualizados sin mutar la entrada", () => {
    const original = {
      ...confirmar(),
      etapaActual: "documento-final",
    };
    const normalizada = estado.normalizarEstimacion(original);
    assert.equal(normalizada.estadosEtapas.analisis, "completada");
    assert.equal(normalizada.etapaActual, "analisis");
    assert.equal(original.etapaActual, "documento-final");
    assert.equal(original.estadosEtapas["documento-final"], "bloqueada");
    original.analisis.nombre = "";
    assert.deepEqual(
      estado.normalizarEstimacion(original).estadosEtapas.requerimientos,
      "desactualizada",
    );
  });
});

describe("Contrato de borradores", () => {
  test("solo serializa el dominio y elimina archivos y estado de UI", () => {
    const entrada = {
      ...estado.crearEstimacionVacia(),
      archivo: new File(["privado"], "documento.docx"),
      validacionVisible: true,
      analisis: { ...analisisCompleto(), archivo: "no persistir" },
    };
    const salida = schema.parsearEstadoEstimacion(entrada);
    assert.equal("archivo" in salida, false);
    assert.equal("validacionVisible" in salida, false);
    assert.equal("archivo" in salida.analisis, false);
    assert.deepEqual(salida.analisis, analisisCompleto());
  });

  test("rechaza tipos inválidos, IDs duplicados, etapas desconocidas y borradores inconsistentes", () => {
    const estimacion = estado.crearEstimacionVacia();
    assert.throws(
      () =>
        schema.parsearEstadoEstimacion({
          ...estimacion,
          etapaActual: "inventada",
        }),
      /formato/,
    );
    assert.throws(
      () =>
        schema.parsearEstadoEstimacion({
          ...estimacion,
          analisis: { ...estimacion.analisis, entregables: [123] },
        }),
      /formato/,
    );
    assert.throws(
      () =>
        schema.parsearEstadoEstimacion({
          ...estimacion,
          analisis: {
            ...estimacion.analisis,
            necesidades: [necesidad(), necesidad()],
          },
        }),
      /formato/,
    );
    const borrador = {
      id: estimacion.id,
      nombre: "",
      actualizadoEn: new Date().toISOString(),
      estimacion,
    };
    assert.throws(
      () => schema.parsearBorrador({ ...borrador, id: "otro-id" }),
      /formato/,
    );
    assert.throws(
      () => schema.parsearBorrador({ ...borrador, actualizadoEn: "sin fecha" }),
      /formato/,
    );
    assert.throws(
      () => schema.parsearAlmacenBorradores({ version: 2, borradores: [] }),
      /formato/,
    );
    assert.throws(
      () =>
        schema.parsearAlmacenBorradores({
          version: 1,
          borradores: [borrador, borrador],
        }),
      /formato/,
    );
  });
});
