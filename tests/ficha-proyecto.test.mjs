import assert from "node:assert/strict";
import { after, test } from "node:test";
import {
  analisisObligatoriosCompletos,
  crearServidorPruebas,
} from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas({ mocks: false });
after(() => server.close());
const { fichaProyectoService, incorporarRequisitos } = await cargar(
  "services/fichaProyectoService",
);
const { crearAnalisisVacio } = await cargar("utils/analisisValidation");

test("guarda el formulario de ficha, reanuda el análisis parcial y confirma su última revisión", async (t) => {
  const id = crypto.randomUUID();
  const analisis = {
    ...analisisObligatoriosCompletos(crearAnalisisVacio),
    nombre: "Portal de biblioteca",
    descripcion: "El personal de biblioteca consulta los libros disponibles.",
    riesgos: ["Calidad de datos del catálogo"],
  };
  const contexto = {
    cliente: " Biblioteca ",
    perfiles: "Personal\nLectores",
    tipo: "new",
    soporte: false,
  };
  const signal = new AbortController().signal;
  const llamadas = [];
  const ficha = {
    requisitos_funcionales: [
      {
        id: "RF-001",
        nombre: "Buscar libros",
        descripcion: "Permite consultar libros.",
      },
    ],
  };
  let datos = {};
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const path = new URL(url, "http://127.0.0.1").pathname;
    const body = init.body ? JSON.parse(init.body) : null;
    llamadas.push([init.method, path, body]);
    assert.equal(init.signal, signal);
    if (init.method === "GET" && llamadas.length === 1)
      return Response.json(null, { status: 404 });
    if (init.method === "PUT") {
      const { tipo, cliente, perfiles, soporte, restricciones, ...formulario } =
        body.formulario;
      datos = {
        ...formulario,
        contexto_formulario: JSON.stringify({
          tipo,
          cliente,
          perfiles,
          soporte,
          restricciones,
        }),
      };
    }
    const confirmada = path.endsWith("/confirm");
    const completada = confirmada || init.method === "GET";
    return Response.json({
      proyecto_id: id,
      proyecto: {
        revision: completada ? 5 : 4,
        datos,
        ficha,
        bloques_completados: completada
          ? ["requisitos", "tecnico", "incertidumbre"]
          : ["requisitos"],
        analisis_parcial: !completada,
        revision_humana: confirmada ? "confirmada" : "pendiente",
      },
      trabajo: { estado: completada ? "completo" : "en_curso", error: null },
    });
  });

  assert.equal(await fichaProyectoService.obtener(id, analisis, signal), null);
  const parcial = await fichaProyectoService.iniciar(
    id,
    analisis,
    contexto,
    { revision: 3 },
    signal,
  );
  assert.equal(parcial.coincide, true);
  assert.equal(parcial.parcial, true);
  assert.equal(llamadas[1][2].revision, 3);
  assert.deepEqual(llamadas[1][2].formulario.perfiles, [
    "Personal",
    "Lectores",
  ]);
  assert.match(llamadas[1][2].formulario.necesidades, /Autenticar usuario/);
  assert.match(llamadas[1][2].formulario.restricciones, /Calidad de datos/);
  assert.equal(llamadas[2][2].revision, 4);
  assert.equal(llamadas[2][2].reiniciar, false);
  assert.match(llamadas[2][2].solicitud_id, /^[\da-f-]{36}$/);
  const completa = await fichaProyectoService.obtener(id, analisis, signal);
  assert.equal(completa.bloques.length, 3);
  const actualizada = await fichaProyectoService.confirmar(
    id,
    analisis,
    completa,
    signal,
  );
  assert.deepEqual(llamadas[4][2], { revision: 5, ficha });
  assert.equal(actualizada.confirmada, true);
  const distinta = await fichaProyectoService.obtener(
    id,
    { ...analisis, lenguaje: "Java" },
    signal,
  );
  assert.equal(distinta.coincide, false);
});

test("incorpora requisitos sin reemplazar ni duplicar las necesidades editadas", () => {
  const analisis = analisisObligatoriosCompletos(crearAnalisisVacio);
  const nuevas = incorporarRequisitos(analisis, [
    { id: "RF-001", nombre: " acceso ", descripcion: "Otro detalle" },
    { id: "RF-002", nombre: "Exportar", descripcion: "Descargar catálogo." },
    { id: "RF-003", nombre: "exportar", descripcion: "Texto repetido" },
  ]);
  assert.equal(nuevas.length, 2);
  assert.deepEqual(nuevas[0], analisis.necesidades[0]);
  assert.equal(nuevas[1].detalle, "Descargar catálogo.");
  assert.deepEqual(nuevas[1].entregables, []);
  assert.equal(analisis.necesidades.length, 1);
});
