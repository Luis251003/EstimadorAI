import assert from "node:assert/strict";
import { after, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas({ mocks: false });
after(() => server.close());
const { calcularTesting, parametroTestingValido } = await cargar(
  "utils/calculoTesting",
);
const { testingService } = await cargar("services/testingService");
const { actualizarTestingEnEstimacion, crearEstimacionVacia } = await cargar(
  "utils/estimacionState",
);
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");

test("calcula UAT Impact sobre la referencia sin redondearla y agrega las horas fijas", () => {
  const actividades = [
    { id: "uat", metodo: "desarrollo", parametro: 7.5, referenciaUat1: true },
    { id: "impacto", metodo: "uat1", parametro: 33, referenciaUat1: false },
    { id: "fijo", metodo: "fijo", parametro: 4.25, referenciaUat1: false },
  ];
  const resultado = calcularTesting(actividades, 101.2, 80);
  assert.equal(resultado.filas[1].base, resultado.filas[0].horas);
  assert.ok(Math.abs(resultado.filas[1].horas - 2.5047) < 1e-10);
  assert.ok(Math.abs(resultado.total - 14.3447) < 1e-10);
  assert.ok(Math.abs(resultado.acumulado - 94.3447) < 1e-10);
});

test("protege la referencia UAT 1 y recalcula los impactos al editarla", () => {
  let { actividades } = testingService.aplicar(
    { accion: "inicializar" },
    [],
    127.35,
  );
  const [uat1, uat2, regresion] = actividades;
  const eliminarUat1 = { accion: "eliminar", id: uat1.id };
  assert.throws(
    () => testingService.aplicar(eliminarUat1, actividades, 127.35),
    /dependen de UAT 1/,
  );
  assert.throws(() =>
    testingService.aplicar(
      {
        accion: "editar",
        id: uat1.id,
        datos: {
          nombre: uat1.nombre,
          metodo: "uat1",
          parametro: 25,
          comentario: "",
        },
      },
      actividades,
      127.35,
    ),
  );
  ({ actividades } = testingService.aplicar(
    {
      accion: "editar",
      id: uat1.id,
      datos: {
        nombre: uat1.nombre,
        metodo: "fijo",
        parametro: 80,
        comentario: "",
      },
    },
    actividades,
    127.35,
  ));
  assert.deepEqual(
    calcularTesting(actividades, 127.35).filas.map((fila) => fila.horas),
    [80, 80 * (uat2.parametro / 100), regresion.parametro],
  );
  ({ actividades } = testingService.aplicar(
    { accion: "eliminar", id: uat2.id },
    actividades,
    127.35,
  ));
  ({ actividades } = testingService.aplicar(eliminarUat1, actividades, 127.35));
  assert.throws(() =>
    testingService.aplicar(
      {
        accion: "agregar",
        datos: {
          nombre: "Otro ciclo",
          metodo: "uat1",
          parametro: 10,
          comentario: "",
        },
      },
      actividades,
      127.35,
    ),
  );
  assert.equal(calcularTesting(actividades, null).total, regresion.parametro);
});

test("migra borradores anteriores y desactualiza etapas posteriores cuando cambia el esfuerzo", () => {
  const estado = crearEstimacionVacia();
  const { actividadesTesting, testingInicializado, ...anterior } = estado;
  assert.deepEqual(parsearEstadoEstimacion(anterior).actividadesTesting, []);
  assert.equal(parsearEstadoEstimacion(anterior).testingInicializado, false);
  estado.estadosEtapas.factores = "completada";
  estado.estadosEtapas.resumen = "completada";
  const alta = {
    accion: "agregar",
    datos: {
      nombre: " Estrés ",
      metodo: "fijo",
      parametro: 16,
      comentario: "",
    },
  };
  const { actividades } = testingService.aplicar(alta, [], null);
  const guardada = parsearEstadoEstimacion(
    actualizarTestingEnEstimacion(estado, actividades),
  );
  const [actividad] = guardada.actividadesTesting;
  assert.equal(actividad.nombre, "Estrés");
  assert.equal(actividad.origen, "Manual");
  assert.equal(actividad.equipo, "Calidad");
  assert.equal(guardada.estadosEtapas.factores, "pendiente");
  assert.equal(guardada.estadosEtapas.resumen, "desactualizada");
  const soloComentario = actualizarTestingEnEstimacion(
    {
      ...guardada,
      estadosEtapas: { ...guardada.estadosEtapas, resumen: "completada" },
    },
    [{ ...actividad, comentario: "Solo información" }],
  );
  assert.equal(soloComentario.estadosEtapas.resumen, "completada");
  const vacia = parsearEstadoEstimacion(
    actualizarTestingEnEstimacion(guardada, []),
  );
  assert.equal(vacia.testingInicializado, true);
  assert.deepEqual(vacia.actividadesTesting, []);
});

test("acepta parámetros decimales válidos y deja pendientes las fórmulas con datos inválidos", () => {
  assert.equal(parametroTestingValido("desarrollo", 100), true);
  assert.equal(parametroTestingValido("uat1", 0.1), true);
  assert.equal(parametroTestingValido("fijo", 0), true);
  assert.equal(parametroTestingValido("fijo", 3.15), true);
  assert.equal(parametroTestingValido("desarrollo", 100.1), false);
  assert.equal(parametroTestingValido("uat1", -1), false);
  assert.equal(
    calcularTesting(
      [{ id: "uat2", metodo: "uat1", parametro: 20, referenciaUat1: false }],
      100,
    ).total,
    null,
  );
});
