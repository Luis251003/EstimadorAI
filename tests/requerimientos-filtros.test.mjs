import assert from "node:assert/strict";
import { after, describe, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const filtros = await cargar(
  "pages/Requerimientos/utils/filtrarRequerimientos",
);
const calculo = await cargar("utils/calculoRequerimientos");
const crear = (
  codigo,
  nombre,
  complejidadCodigo,
  complejidadRequerimiento,
  usabilidad = 1,
) => ({
  id: codigo,
  codigo,
  necesidadId: null,
  origen: "Manual",
  nombre,
  descripcion: "Descripción verificable del comportamiento",
  programa: "CRM Clientes",
  plataforma: "Web",
  comentario: "",
  complejidadCodigo,
  complejidadRequerimiento,
  usabilidad,
  entregables: [],
  aplicaciones: [],
  criteriosAceptacion: [],
});
const registros = () => [
  crear("REQ-001", "Registro de clientes", "simple", "promedio"),
  crear("REQ-002", "Consulta de pedidos", "promedio", "promedio", 2),
  crear("REQ-003", "Reportes de ventas", "simple", "simple"),
  crear("REQ-004", "Pendiente de clasificación", null, null, null),
];

describe("Búsqueda, filtros y colección global de Requerimientos", () => {
  test("busca únicamente por código o nombre, sin distinguir tildes ni mayúsculas", () => {
    const datos = registros();
    assert.deepEqual(
      filtros
        .filtrarRequerimientos(datos, {
          ...filtros.crearFiltrosVacios(),
          busqueda: "  REGÍSTRO  ",
        })
        .map((item) => item.codigo),
      ["REQ-001"],
    );
    assert.deepEqual(
      filtros
        .filtrarRequerimientos(datos, {
          ...filtros.crearFiltrosVacios(),
          busqueda: "req-002",
        })
        .map((item) => item.codigo),
      ["REQ-002"],
    );
    assert.deepEqual(
      filtros.filtrarRequerimientos(datos, {
        ...filtros.crearFiltrosVacios(),
        busqueda: "CRM Clientes",
      }),
      [],
    );
  });
  test("combina selecciones múltiples de ambos filtros con la búsqueda", () => {
    const datos = registros();
    assert.deepEqual(
      filtros
        .filtrarRequerimientos(datos, {
          busqueda: "",
          complejidadCodigo: ["simple", "complejo"],
          complejidadRequerimiento: ["promedio"],
        })
        .map((item) => item.codigo),
      ["REQ-001"],
    );
    assert.deepEqual(
      filtros
        .filtrarRequerimientos(datos, {
          busqueda: "pedidos",
          complejidadCodigo: ["simple", "promedio"],
          complejidadRequerimiento: ["simple", "promedio"],
        })
        .map((item) => item.codigo),
      ["REQ-002"],
    );
    assert.deepEqual(
      filtros.filtrarRequerimientos(datos, {
        busqueda: "pedidos",
        complejidadCodigo: ["simple"],
        complejidadRequerimiento: [],
      }),
      [],
    );
  });
  test("mantiene filas incompletas sin filtros y no altera los totales de la colección original", () => {
    const datos = registros();
    const original = structuredClone(datos);
    const totales = calculo.sumarRequerimientos(datos, "TypeScript");
    assert.equal(
      filtros.filtrarRequerimientos(datos, filtros.crearFiltrosVacios()).length,
      4,
    );
    assert.equal(
      filtros.filtrarRequerimientos(datos, {
        busqueda: "",
        complejidadCodigo: ["simple"],
        complejidadRequerimiento: ["simple"],
      }).length,
      1,
    );
    assert.deepEqual(calculo.sumarRequerimientos(datos, "TypeScript"), totales);
    assert.deepEqual(
      { ...totales, esfuerzo: Math.round(totales.esfuerzo * 1000) / 1000 },
      {
        cantidad: 4,
        tamanoBase: 7,
        tamanoTotal: 11,
        esfuerzo: 95.652,
        incompletos: 1,
        validos: 3,
      },
    );
    assert.deepEqual(datos, original);
  });
});
