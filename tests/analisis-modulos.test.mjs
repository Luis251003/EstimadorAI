import assert from "node:assert/strict";
import { after, describe, test } from "node:test";
import {
  crearServidorPruebas,
  analisisObligatoriosCompletos,
  necesidad,
} from "./helpers.mjs";
const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const validacion = await cargar("utils/analisisValidation");
const modulos = await cargar("pages/Analisis/utils/modulosAnalisis");
const completo = () =>
  analisisObligatoriosCompletos(validacion.crearAnalisisVacio);
describe("Obligatorios y avance de módulos", () => {
  test("inicia con el primero pendiente abierto y sólo el módulo5 no tiene obligatorios", () => {
    const vacio = validacion.crearAnalisisVacio();
    assert.deepEqual(validacion.pendientesPorModulo(vacio), {
      1: 4,
      2: 2,
      3: 1,
      4: 1,
      5: 0,
    });
    assert.deepEqual(modulos.abiertosIniciales(vacio), {
      1: true,
      2: false,
      3: false,
      4: false,
      5: false,
    });
    assert.deepEqual(
      modulos.abiertosIniciales({ ...completo(), lenguaje: "" }),
      { 1: false, 2: false, 3: false, 4: true, 5: false },
    );
  });
  test("lenguaje y al menos una necesidad completa bloquean el avance", () => {
    const datos = completo();
    datos.lenguaje = "";
    assert.deepEqual(validacion.camposObligatoriosPendientes(datos), [
      "Lenguaje de programación",
    ]);
    datos.lenguaje = "TypeScript";
    datos.necesidades = [];
    assert.deepEqual(validacion.camposObligatoriosPendientes(datos), [
      "Necesidades funcionales",
    ]);
    datos.necesidades = [
      necesidad(),
      necesidad({ id: "segunda", entregables: [] }),
    ];
    assert.equal(validacion.pendientesPorModulo(datos)[3], 1);
    assert.equal(
      validacion.camposObligatoriosPendientes(datos)[0],
      "Necesidad 2: entregables",
    );
  });
  test("sólo una transición a completo avanza; reabrir manualmente y módulos opcionales se respetan", () => {
    assert.equal(modulos.debeAvanzarModulo(1, 0, 1, false), true);
    assert.equal(modulos.debeAvanzarModulo(1, 1, 1, false), false);
    assert.equal(modulos.debeAvanzarModulo(0, 0, 4, false), false);
    assert.equal(modulos.debeAvanzarModulo(1, 0, 1, true), false);
    assert.equal(modulos.debeAvanzarModulo(1, 0, 5, false), false);
  });
  test("al confirmar salta a un módulo posterior con pendientes, sin marcarlo completo", () => {
    const datos = completo();
    datos.lenguaje = "";
    assert.equal(modulos.siguienteModuloPendiente(datos, 1), 4);
    assert.equal(modulos.siguienteModuloPendiente(datos, 4), undefined);
    assert.deepEqual(validacion.pendientesPorModulo(datos), {
      1: 0,
      2: 0,
      3: 0,
      4: 1,
      5: 0,
    });
    assert.equal(modulos.moduloDelCampo("necesidades"), 3);
    assert.equal(modulos.moduloDelCampo("riesgos"), 5);
  });
});
