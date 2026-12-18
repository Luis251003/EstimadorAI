import assert from "node:assert/strict";
import { after, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const formulario = await cargar("pages/Factores/utils/factorFormulario");
const { validarFactor, calcularFactor } = await cargar("utils/calculoFactores");

test("un factor nuevo conserva sus valores iniciales y los cambios reversibles no dejan una salida pendiente", () => {
  const inicial = formulario.crearFormularioFactor("especificos");
  assert.equal(inicial.grupo, "especificos");
  assert.equal(inicial.nombre, "");
  assert.equal(inicial.porcentajeBase, "");
  assert.equal(inicial.porcentajeDesarrollo, "50");
  assert.equal(inicial.porcentajeCalidad, "50");
  assert.equal(
    formulario.factorFormularioModificado(
      { ...inicial, porcentajeDesarrollo: "50.0" },
      inicial,
    ),
    false,
  );
  assert.equal(
    formulario.factorFormularioModificado(
      { ...inicial, comentario: "Validar dependencia" },
      inicial,
    ),
    true,
  );
  assert.equal(
    formulario.factorFormularioModificado(
      { ...inicial, comentario: "" },
      inicial,
    ),
    false,
  );
});

test("un reparto borrado o desbalanceado permanece inválido sin convertirse en cero ni ajustar el otro equipo", () => {
  const inicial = {
    ...formulario.crearFormularioFactor("comunes"),
    nombre: "Integración",
    porcentajeBase: "5.0",
  };
  const borrado = formulario.datosFactorFormulario({
    ...inicial,
    porcentajeDesarrollo: "",
  });
  assert.equal(Number.isNaN(borrado.porcentajeDesarrollo), true);
  assert.equal(borrado.porcentajeCalidad, 50);
  assert.equal(validarFactor(borrado).includes("porcentajeDesarrollo"), true);
  assert.equal(calcularFactor(borrado, 127.35), null);
  const desbalanceado = formulario.datosFactorFormulario({
    ...inicial,
    porcentajeDesarrollo: "60",
  });
  assert.equal(desbalanceado.porcentajeCalidad, 50);
  assert.deepEqual(validarFactor(desbalanceado), [
    "porcentajeDesarrollo",
    "porcentajeCalidad",
  ]);
  assert.equal(calcularFactor(desbalanceado, 127.35), null);
  assert.equal(
    formulario.datosFactorFormulario(inicial).porcentajeDesarrollo,
    50,
  );
});
