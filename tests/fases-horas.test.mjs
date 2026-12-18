import assert from "node:assert/strict";
import { after, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());

const {
  crearMatrizDistribucion,
  horasPorFaseRol,
  horasEstaticasPorFase,
  sumaDistribucionRol,
  faseMayorInversionHoras,
} = await cargar("utils/calculoFasesHoras");
const { FASES } = await cargar("config/fasesCostos");
const { crearEstimacionVacia } = await cargar("utils/estimacionState");
const { rolesCostosService } = await cargar("services/rolesCostosService");

function filaPorcentajes(valores) {
  return Object.fromEntries(
    FASES.map((fase, indice) => [fase.id, valores[indice] ?? 0]),
  );
}

test("inicializa porcentajes por disciplina sin hardcodear cálculos", () => {
  const roles = rolesCostosService.aplicar({ accion: "inicializar" }, []).roles;
  const matriz = crearMatrizDistribucion(roles);
  const senior = matriz["desarrolladores-senior"];
  const tester = matriz["tester-sr"];
  assert.deepEqual(
    FASES.map((fase) => senior[fase.id]),
    [0, 27, 58, 15, 0, 0],
  );
  assert.deepEqual(
    FASES.map((fase) => tester[fase.id]),
    [0, 0, 0, 100, 0, 0],
  );
});

test("aplica factores estáticos en CAB e PIR sin exceder las horas del rol", () => {
  const estimacion = crearEstimacionVacia();
  const roles = rolesCostosService.aplicar({ accion: "inicializar" }, []).roles;
  estimacion.rolesCostos = roles;
  estimacion.estaticos = {
    categorias: [
      { id: "cab", nombre: "CAB & Implementation", base: true },
      { id: "pir-transfer", nombre: "PIR + Transfer", base: true },
    ],
    factores: [
      {
        id: "cab",
        categoriaId: "cab",
        nombre: "CAB",
        comentario: "",
        origen: "Manual",
        horas: { Desarrollo: 8, Calidad: 1 },
      },
      {
        id: "pir",
        categoriaId: "pir-transfer",
        nombre: "PIR",
        comentario: "",
        origen: "Manual",
        horas: { Desarrollo: 47, Calidad: 40 },
      },
    ],
  };
  const senior = roles.find((rol) => rol.id === "desarrolladores-senior");
  const horas = horasPorFaseRol(
    estimacion,
    senior,
    430.7,
    filaPorcentajes([0, 27, 58, 15, 0, 0]),
  );
  assert.ok(Math.abs(horas.analisis - 101.439) < 1e-9);
  assert.ok(Math.abs(horas.desarrollo - 217.906) < 1e-9);
  assert.ok(Math.abs(horas.certificacion - 56.355) < 1e-9);
  assert.equal(horas.cab, 8);
  assert.equal(horas.pir, 47);
  assert.ok(
    Math.abs(
      Object.values(horas).reduce((total, valor) => total + valor, 0) - 430.7,
    ) < 1e-9,
  );

  const estaticos = horasEstaticasPorFase(estimacion, senior, 430.7);
  assert.equal(estaticos.cab, 8);
  assert.equal(estaticos.pir, 47);
});

test("suma distribución, identifica fase pico y escala estáticos al superar el rol", () => {
  const estimacion = crearEstimacionVacia();
  const senior = rolesCostosService
    .aplicar({ accion: "inicializar" }, [])
    .roles.find((rol) => rol.id === "desarrolladores-senior");
  estimacion.rolesCostos = [senior];
  estimacion.estaticos = {
    categorias: [{ id: "cab", nombre: "CAB & Implementation", base: true }],
    factores: [
      {
        id: "cab",
        categoriaId: "cab",
        nombre: "CAB",
        comentario: "",
        origen: "Manual",
        horas: { Desarrollo: 100, Calidad: 0 },
      },
    ],
  };
  const matriz = filaPorcentajes([0, 27, 58, 15, 0, 0]);
  assert.equal(sumaDistribucionRol(matriz), 100);
  const estaticos = horasEstaticasPorFase(estimacion, senior, 50);
  assert.ok(estaticos.cab < 100);
  const horas = horasPorFaseRol(estimacion, senior, 50, matriz);
  assert.equal(horas.cab, 50);
  const mayor = faseMayorInversionHoras([horas]);
  assert.equal(mayor.fase, "cab");
});
