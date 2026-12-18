import assert from "node:assert/strict";
import { after, describe, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const formulario = await cargar("pages/Requerimientos/utils/requerimientoForm");
const ejemplo = () => ({
  id: "requerimiento-1",
  codigo: "REQ-001",
  necesidadId: "necesidad-1",
  origen: "IA",
  nombre: "Consulta de pedidos",
  descripcion: "Consultar pedidos por cliente",
  complejidadCodigo: "simple",
  complejidadRequerimiento: "promedio",
  usabilidad: 2,
  programa: "Portal de pedidos",
  plataforma: "Web",
  comentario: "",
  entregables: ["Consulta"],
  aplicaciones: ["Portal"],
  criteriosAceptacion: [],
});

describe("Edición local del panel de requerimientos", () => {
  test("un alta inicia vacía y un cambio reversible restaura el estado sin modificar el origen", () => {
    const vacio = formulario.datosFormulario();
    assert.equal(vacio.nombre, "");
    assert.equal(vacio.programa, "");
    assert.equal(vacio.plataforma, "");
    assert.equal(vacio.usabilidad, null);
    assert.equal(vacio.complejidadCodigo, null);
    assert.equal(vacio.complejidadRequerimiento, null);
    const origen = ejemplo();
    const inicial = formulario.datosFormulario(origen);
    const cambio = { ...inicial, comentario: "Verificar integración" };
    assert.equal(formulario.formularioModificado(cambio, inicial), true);
    assert.equal(
      formulario.formularioModificado({ ...cambio, comentario: "" }, inicial),
      false,
    );
    assert.equal(origen.comentario, "");
    assert.equal("id" in inicial, false);
    assert.equal("codigo" in inicial, false);
    assert.equal("origen" in inicial, false);
  });

  test("detecta nombres equivalentes sin confundir la propia fila ni bloquear nombres vacíos", () => {
    const requerimientos = [ejemplo()];
    assert.equal(
      formulario.nombreRepetido("  CONSULTA   DE PEDIDOS ", requerimientos),
      true,
    );
    assert.equal(
      formulario.nombreRepetido(
        "Consulta de pedidos",
        requerimientos,
        "requerimiento-1",
      ),
      false,
    );
    assert.equal(
      formulario.nombreRepetido("Nueva consulta", requerimientos),
      false,
    );
    assert.equal(formulario.nombreRepetido("  ", requerimientos), false);
  });

  test("conserva la opción original de un registro anterior sin duplicarla ni cambiar el catálogo", () => {
    const catalogo = ["CRM Clientes", "Portal de pedidos"];
    assert.deepEqual(formulario.opcionesConActual(catalogo, "ERP anterior"), [
      ...catalogo,
      "ERP anterior",
    ]);
    assert.deepEqual(
      formulario.opcionesConActual(catalogo, "Portal de pedidos"),
      catalogo,
    );
    assert.deepEqual(formulario.opcionesConActual(catalogo, ""), catalogo);
    assert.deepEqual(catalogo, ["CRM Clientes", "Portal de pedidos"]);
  });
});
