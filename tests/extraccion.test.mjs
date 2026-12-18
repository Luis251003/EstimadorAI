import assert from "node:assert/strict";
import { after, test } from "node:test";
import { crearServidorPruebas, necesidad } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas({ mocks: true });
after(() => server.close());
const { crearAnalisisVacio } = await cargar("utils/analisisValidation");
const { extraccionService } = await cargar("services/extraccionService");
const { fusionarExtraccion } = await cargar(
  "services/extraccion/fusionarExtraccion",
);

function dtoAnalisis() {
  return {
    nombre: "Portal de pagos",
    descripcion: "Un portal para registrar y aprobar pagos.",
    objetivo: "Reducir el tiempo de revisión.",
    problema: "Los pagos se revisan manualmente.",
    alcance: "Registro y aprobación de pagos.",
    restricciones: ["Autenticación corporativa"],
    entregables: ["Portal de pagos"],
    exclusiones: ["Pago en efectivo"],
    necesidades: [
      necesidad({
        id: "nueva",
        nombre: "Registrar pago",
        detalle: "El usuario registra el importe.",
      }),
    ],
    requisitosNoFuncionales: ["La consulta responde en menos de 2 segundos."],
    lenguaje: "TypeScript",
    frameworks: ["React"],
    basesDatos: ["PostgreSQL"],
    herramientas: ["Git"],
    integraciones: ["API bancaria"],
    riesgos: ["Latencia de la API"],
    observaciones: "Registro diario",
  };
}

test("fusiona el DTO con los datos actuales y conserva los valores del usuario", () => {
  const entrada = {
    ...crearAnalisisVacio(),
    nombre: "Nombre revisado",
    necesidades: [
      necesidad({
        id: "humana",
        nombre: "Registrar pago",
        detalle: "Detalle revisado por el usuario",
      }),
    ],
  };
  const original = structuredClone(entrada);
  const resultado = fusionarExtraccion(entrada, dtoAnalisis());

  assert.equal(resultado.analisis.nombre, "Nombre revisado");
  assert.equal(
    resultado.analisis.descripcion,
    "Un portal para registrar y aprobar pagos.",
  );
  assert.equal(
    resultado.analisis.necesidades[0].detalle,
    "Detalle revisado por el usuario",
  );
  assert.equal(resultado.analisis.necesidades[0].id, "humana");
  assert.ok(resultado.extraidos.includes("descripcion"));
  assert.deepEqual(entrada, original);
});

test("permite reemplazar los datos previamente extraídos que se seleccionaron", () => {
  const encontrados = dtoAnalisis();
  encontrados.necesidades.push(
    necesidad({
      id: "nueva-consulta",
      nombre: "Consultar pagos",
      detalle: "Consultar el estado de un pago.",
    }),
  );
  const entrada = {
    ...crearAnalisisVacio(),
    alcance: "Alcance anterior",
    necesidades: [
      necesidad({
        id: "anterior",
        nombre: "Requisito anterior",
        detalle: "Texto extraído anterior",
        entregables: [],
        aplicaciones: [],
        criterios: [],
      }),
      necesidad({
        id: "humana",
        nombre: "Registrar pago",
        detalle: "Detalle revisado",
        entregables: [],
      }),
    ],
  };

  const resultado = fusionarExtraccion(entrada, encontrados, [
    "alcance",
    "necesidades.anterior.nombre",
    "necesidades.anterior.detalle",
    "necesidades.humana.nombre",
  ]);

  assert.equal(resultado.analisis.alcance, "Registro y aprobación de pagos.");
  assert.deepEqual(
    resultado.analisis.necesidades.map(({ id }) => id),
    ["humana", "nueva-consulta"],
  );
  assert.equal(resultado.analisis.necesidades[0].detalle, "Detalle revisado");
  assert.deepEqual(resultado.analisis.necesidades[0].entregables, [
    "Pantalla de acceso",
  ]);
});

test("envía el archivo como multipart a analisisService incluso con mocks habilitados", async (t) => {
  const documento = new File(["Contenido"], "proyecto.txt", {
    type: "text/plain",
  });
  const controlador = new AbortController();
  const fetch = t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "http://127.0.0.1:8081/api/a1/documentos/extraer");
    assert.equal(init.method, "POST");
    assert.equal(init.signal, controlador.signal);
    assert.ok(init.body instanceof FormData);
    assert.equal(init.headers["Content-Type"], undefined);
    assert.deepEqual([...init.body.keys()], ["archivo"]);
    assert.equal(init.body.get("archivo").name, "proyecto.txt");
    assert.equal(await init.body.get("archivo").text(), "Contenido");
    return Response.json(dtoAnalisis());
  });
  const pasos = [];
  const resultado = await extraccionService.extraer(
    { documento, datosActuales: crearAnalisisVacio() },
    {
      signal: controlador.signal,
      onProgreso: (paso) => pasos.push(paso),
    },
  );

  assert.equal(fetch.mock.callCount(), 1);
  assert.deepEqual(pasos, [0, 1, 2, 3]);
  assert.equal(resultado.analisis.nombre, "Portal de pagos");
  assert.equal(resultado.analisis.necesidades.length, 1);
  assert.deepEqual(resultado.resumen.obligatoriosPendientes, []);
});

test("rechaza respuestas que no cumplen el DTO de análisis", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ exito: true, datos: {} }),
  );
  const documento = new File(["Contenido"], "proyecto.txt", {
    type: "text/plain",
  });

  await assert.rejects(
    extraccionService.extraer({
      documento,
      datosActuales: crearAnalisisVacio(),
    }),
    /DTO con formato inválido/,
  );
});
