import assert from "node:assert/strict";
import { after, describe, test } from "node:test";
import {
  analisisObligatoriosCompletos,
  crearServidorPruebas,
} from "./helpers.mjs";
const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const calculo = await cargar("utils/calculoRequerimientos");
const estado = await cargar("utils/estimacionState");
const validacion = await cargar("utils/analisisValidation");
const schema = await cargar("utils/borradoresSchema");
const servicio = await cargar("services/requerimientosService");
const datos = (extra = {}) => ({
  nombre: "Consulta",
  descripcion: "Permitir consultar pedidos",
  complejidadCodigo: "simple",
  complejidadRequerimiento: "simple",
  usabilidad: 1,
  programa: "Portal de pedidos",
  plataforma: "Web",
  comentario: "",
  ...extra,
});
const fila = (extra = {}) => ({
  ...datos(),
  id: "req-prueba",
  codigo: "REQ-001",
  necesidadId: null,
  origen: "Manual",
  entregables: [],
  aplicaciones: [],
  criteriosAceptacion: [],
  ...extra,
});
function generada() {
  const inicial = {
    ...estado.crearEstimacionVacia(),
    analisis: analisisObligatoriosCompletos(validacion.crearAnalisisVacio),
  };
  const request = {
    estimacionId: inicial.id,
    analisis: structuredClone(inicial.analisis),
  };
  return estado.aplicarGeneracion(
    inicial,
    servicio.generarRequerimientosLocales(request),
    request,
  );
}
describe("Cálculo de requerimientos", () => {
  test("aplica la matriz provisional y multiplica la usabilidad antes de dividir por productividad", () => {
    const casos = [
      ["simple", "complejo", 2, 3, 6],
      ["promedio", "simple", 3, 2, 6],
      ["complejo", "promedio", 3, 7, 21],
    ];
    for (const [codigo, requerimiento, usabilidad, base, total] of casos) {
      assert.deepEqual(
        calculo.calcularRequerimiento(
          datos({
            complejidadCodigo: codigo,
            complejidadRequerimiento: requerimiento,
            usabilidad,
          }),
          "TypeScript",
        ),
        {
          tamanoBase: base,
          tamanoTotal: total,
          productividad: 0.115,
          esfuerzo: total / 0.115,
        },
      );
    }
  });
  test("todos los obligatorios incompletos producen guiones y no contribuyen a totales", () => {
    for (const extra of [
      { nombre: " " },
      { descripcion: "" },
      { complejidadCodigo: null },
      { complejidadRequerimiento: null },
      { usabilidad: null },
      { usabilidad: 0 },
      { programa: "" },
      { plataforma: "" },
    ]) {
      const entrada = datos(extra),
        resultado = calculo.calcularRequerimiento(entrada, "TypeScript");
      assert.equal(resultado.tamanoBase, null);
      assert.equal(resultado.tamanoTotal, null);
      assert.equal(resultado.esfuerzo, null);
      assert.equal(calculo.validarRequerimiento(entrada).length > 0, true);
    }
    const totales = calculo.sumarRequerimientos(
      [fila(), fila({ id: "otro", codigo: "REQ-002", usabilidad: null })],
      "TypeScript",
    );
    assert.deepEqual(totales, {
      cantidad: 2,
      tamanoBase: 1,
      tamanoTotal: 1,
      esfuerzo: 1 / 0.115,
      incompletos: 1,
      validos: 1,
    });
  });
  test("sin lenguaje los tamaños se calculan y el esfuerzo queda pendiente", () => {
    const estimacion = generada();
    estimacion.analisis.lenguaje = "";
    assert.equal(
      calculo.calcularRequerimiento(estimacion.requerimientos[0], "").esfuerzo,
      null,
    );
    assert.ok(
      calculo.sumarRequerimientos(estimacion.requerimientos, "").tamanoTotal >
        0,
    );
    assert.match(
      calculo.motivoBloqueoRequerimientos(estimacion),
      /lenguaje de programación/,
    );
    assert.equal(estado.confirmarRequerimientos(estimacion), null);
  });
  test("suma las horas con precisión completa y utiliza toda la colección", () => {
    const filas = [
      fila(),
      fila({ id: "dos", codigo: "REQ-002" }),
      fila({ id: "tres", codigo: "REQ-003" }),
    ];
    assert.ok(
      Math.abs(
        calculo.sumarRequerimientos(filas, "TypeScript").esfuerzo - 3 / 0.115,
      ) < 1e-10,
    );
    assert.equal(calculo.sumarRequerimientos(filas, "TypeScript").cantidad, 3);
  });
});
describe("Edición, códigos y etapas dependientes", () => {
  test("borrar nunca reutiliza códigos y la ruta vacía sigue disponible para un alta", () => {
    const inicial = generada(),
      codigoInicial = inicial.requerimientos[0].codigo;
    const alta = estado.guardarRequerimientoEnEstimacion(inicial, datos());
    assert.equal(alta.requerimiento.codigo, "REQ-002");
    assert.equal(alta.requerimiento.origen, "Manual");
    const borrada = estado.eliminarRequerimientoEnEstimacion(
      alta.estimacion,
      alta.requerimiento.id,
    );
    const otra = estado.guardarRequerimientoEnEstimacion(
      borrada,
      datos({ nombre: "Otra consulta" }),
    );
    assert.equal(otra.requerimiento.codigo, "REQ-003");
    const vacia = otra.estimacion.requerimientos.reduce(
      (actual, item) =>
        estado.eliminarRequerimientoEnEstimacion(actual, item.id),
      otra.estimacion,
    );
    assert.equal(vacia.requerimientos.length, 0);
    assert.equal(estado.puedeAccederEtapa(vacia, "requerimientos"), true);
    assert.equal(
      calculo.motivoBloqueoRequerimientos(vacia),
      "Agrega al menos un requerimiento",
    );
    assert.equal(
      estado.guardarRequerimientoEnEstimacion(vacia, datos()).requerimiento
        .codigo,
      "REQ-004",
    );
    assert.equal(codigoInicial, "REQ-001");
  });
  test("editar conserva código y origen; completar habilita Factores y cambiar esfuerzo lo desactualiza", () => {
    const original = generada(),
      completa = estado.confirmarRequerimientos(original);
    assert.ok(completa);
    assert.equal(completa.estadosEtapas.requerimientos, "completada");
    assert.equal(estado.puedeAccederEtapa(completa, "factores"), true);
    completa.estadosEtapas.factores = "completada";
    completa.estadosEtapas.resumen = "completada";
    const actual = original.requerimientos[0];
    const editada = estado.guardarRequerimientoEnEstimacion(
      completa,
      { ...actual, usabilidad: 3 },
      actual.id,
    );
    assert.equal(editada.requerimiento.codigo, actual.codigo);
    assert.equal(editada.requerimiento.origen, "IA");
    assert.equal(editada.estimacion.estadosEtapas.factores, "desactualizada");
    assert.equal(editada.estimacion.estadosEtapas.resumen, "desactualizada");
    assert.equal(editada.estimacion.estadosEtapas.requerimientos, "pendiente");
    assert.equal(original.requerimientos[0].usabilidad, 1);
  });
  test("cambiar análisis conserva ediciones y sólo regenerar las reemplaza con códigos nuevos", () => {
    const inicial = generada(),
      manual = estado.guardarRequerimientoEnEstimacion(
        inicial,
        datos({ nombre: "Mi edición" }),
      );
    const cambiada = estado.editarAnalisis(manual.estimacion, {
      ...manual.estimacion.analisis,
      objetivo: "Nuevo objetivo",
    });
    assert.equal(cambiada.estadosEtapas.requerimientos, "desactualizada");
    assert.equal(cambiada.requerimientos.length, 2);
    assert.equal(cambiada.requerimientos[1].nombre, "Mi edición");
    const request = {
      estimacionId: cambiada.id,
      analisis: structuredClone(cambiada.analisis),
    };
    const regenerada = estado.aplicarGeneracion(
      cambiada,
      servicio.generarRequerimientosLocales(request),
      request,
    );
    assert.equal(regenerada.requerimientos.length, 1);
    assert.equal(regenerada.requerimientos[0].codigo, "REQ-003");
    assert.equal(regenerada.estadosEtapas.requerimientos, "pendiente");
    assert.equal(
      estado.confirmarRequerimientos(cambiada).estadosEtapas.requerimientos,
      "completada",
    );
  });
  test("la migración de borradores legacy conserva datos, deja campos nuevos pendientes y eleva el contador", () => {
    const actual = generada(),
      legacy = { ...actual, etapasCompletadas: ["analisis"] };
    delete legacy.estadosEtapas;
    delete legacy.proximoCodigoRequerimiento;
    legacy.requerimientos = legacy.requerimientos.map((item) => {
      const copia = { ...item, codigo: "RF-007" };
      for (const campo of [
        "origen",
        "complejidadCodigo",
        "complejidadRequerimiento",
        "usabilidad",
        "programa",
        "plataforma",
        "comentario",
      ])
        delete copia[campo];
      return copia;
    });
    const migrada = schema.parsearEstadoEstimacion(legacy);
    assert.equal(migrada.requerimientos[0].codigo, "REQ-007");
    assert.equal(migrada.proximoCodigoRequerimiento, 8);
    assert.equal(migrada.requerimientos[0].complejidadCodigo, null);
    assert.equal(migrada.estadosEtapas.requerimientos, "pendiente");
    assert.equal("etapasCompletadas" in migrada, false);
    assert.equal(
      calculo.validarRequerimiento(migrada.requerimientos[0]).length > 0,
      true,
    );
  });
  test("catálogos incluyen ejemplos solicitados y los programas reales escritos en Análisis", () => {
    const analisis = analisisObligatoriosCompletos(
      validacion.crearAnalisisVacio,
    );
    analisis.nombre = "Gestor documental";
    analisis.necesidades[0].aplicaciones = ["ERP financiero"];
    const catalogos = servicio.crearCatalogosRequerimientos(analisis);
    for (const programa of [
      "CRM Clientes",
      "Portal de pedidos",
      "Módulo de reportes",
      "Facturación",
      "Gestor documental",
      "ERP financiero",
    ])
      assert.equal(catalogos.programas.includes(programa), true);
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
  });
});
