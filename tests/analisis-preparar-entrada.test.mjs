import assert from "node:assert/strict";
import { after, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas({ mocks: false });
after(() => server.close());
const { prepararEntrada } = await cargar("services/analisis/analisis");

test("prepararEntrada transforma el DTO de análisis en la entrada A1", () => {
  const entrada = prepararEntrada({
    nombre: " Portal de pagos ",
    descripcion: "Descripción",
    objetivo: "Objetivo",
    problema: "Problema",
    alcance: "Alcance",
    restricciones: [" Autenticación corporativa "],
    entregables: ["Portal"],
    exclusiones: ["Efectivo"],
    necesidades: [
      {
        id: "nf-1",
        nombre: " Registrar pago ",
        detalle: " Guardar el pago ",
        entregables: [" Comprobante "],
        aplicaciones: [" Portal "],
        criterios: [" Debe confirmar "],
      },
    ],
    requisitosNoFuncionales: ["Disponible"],
    lenguaje: " TypeScript ",
    frameworks: [" React "],
    basesDatos: [" PostgreSQL "],
    herramientas: [" Git "],
    integraciones: [" API bancaria "],
    riesgos: [" Latencia "],
    observaciones: " Nota ",
  });

  assert.equal(entrada.nombre, "Portal de pagos");
  assert.equal(entrada.lenguajes, "TypeScript");
  assert.match(entrada.funcionales, /Necesidad #1\nRegistrar pago\nGuardar el pago/);
  assert.match(entrada.funcionales, /Criterios de aceptación:\nDebe confirmar/);
  assert.equal(
    entrada.restricciones,
    "Restricción: Autenticación corporativa\nRiesgo: Latencia",
  );
});
