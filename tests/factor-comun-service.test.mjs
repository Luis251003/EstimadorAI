import assert from "node:assert/strict";
import { after, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const { comunService } = await cargar("services/factores/comunService");
const { CATALOGO_FACTORES_COMUNES } = await cargar("config/Factores/factorComun");

const request = {
  proyecto: {
    objetivo: "Automatizar ventas",
    alcance: "Portal de ventas",
    exclusiones: [],
    restricciones: [],
    riesgos: [],
    requisitosNoFuncionales: [],
    lenguaje: "TypeScript",
    frameworks: ["React"],
    basesDatos: ["PostgreSQL"],
    herramientas: [],
    integraciones: [],
  },
  requerimientos: [],
  catalogo: [
    {
      id: "documentacion",
      nombre: "Documentación",
      descripcion: "Documentación del sistema",
      criterios: {
        ninguno: "No aplica",
        bajo: "Baja",
        medio: "Media",
        alto: "Alta",
      },
    },
  ],
};

test("genera factores comunes usando el DTO y valida la respuesta", async (t) => {
  const respuesta = {
    factores: [
      {
        factorId: "documentacion",
        justificacion: "Requiere documentación adicional.",
        nivel: "medio",
      },
    ],
  };
  const controlador = new AbortController();
  const fetch = t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.ok(url.endsWith("/api/a2/factores-comunes"));
    assert.equal(init.method, "POST");
    assert.equal(init.signal, controlador.signal);
    assert.equal(init.headers["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(init.body), request);
    return Response.json(respuesta);
  });

  const resultado = await comunService.generar(request, {
    signal: controlador.signal,
  });

  assert.equal(fetch.mock.callCount(), 1);
  assert.deepEqual(resultado, respuesta);
});

test("construye el request desde el análisis, los requerimientos y el catálogo", () => {
  const analisis = {
    objetivo: "Automatizar ventas",
    alcance: "Portal de ventas",
    exclusiones: ["Aplicación móvil"],
    restricciones: ["Autenticación corporativa"],
    riesgos: ["Disponibilidad de la API"],
    requisitosNoFuncionales: ["Respuesta menor a 2 segundos"],
    lenguaje: "TypeScript",
    frameworks: ["React"],
    basesDatos: ["PostgreSQL"],
    herramientas: ["Git"],
    integraciones: ["API bancaria"],
  };
  const requerimientos = [
    {
      codigo: "REQ-001",
      nombre: "Registrar venta",
      descripcion: "Permitir registrar una venta.",
      complejidadCodigo: "promedio",
      complejidadRequerimiento: "simple",
      usabilidad: 2,
      lenguaje: "TypeScript",
      plataforma: "Web",
    },
  ];

  const resultado = comunService.construirRequest(analisis, requerimientos);

  assert.deepEqual(resultado.proyecto, analisis);
  assert.deepEqual(resultado.requerimientos, requerimientos);
  assert.equal(
    resultado.catalogo.length,
    CATALOGO_FACTORES_COMUNES.length,
  );
  assert.deepEqual(resultado.catalogo[0], {
    id: CATALOGO_FACTORES_COMUNES[0].id,
    nombre: CATALOGO_FACTORES_COMUNES[0].nombre,
    descripcion: CATALOGO_FACTORES_COMUNES[0].descripcion,
    criterios: {
      ninguno: CATALOGO_FACTORES_COMUNES[0].niveles.ninguno.criterio,
      bajo: CATALOGO_FACTORES_COMUNES[0].niveles.bajo.criterio,
      medio: CATALOGO_FACTORES_COMUNES[0].niveles.medio.criterio,
      alto: CATALOGO_FACTORES_COMUNES[0].niveles.alto.criterio,
    },
  });
});

test("combina la evaluación recibida con los datos del catálogo para inicializar factores", () => {
  const factorCatalogo = CATALOGO_FACTORES_COMUNES[0];
  const [factor] = comunService.aFactores({
    factores: [
      {
        factorId: factorCatalogo.id,
        justificacion: "El proyecto requiere documentación formal.",
        nivel: "medio",
      },
    ],
  });

  assert.equal(factor.id, factorCatalogo.id);
  assert.equal(factor.grupo, "comunes");
  assert.equal(factor.nombre, factorCatalogo.nombre);
  assert.equal(factor.tipo, factorCatalogo.tipo);
  assert.equal(factor.nivel, "medio");
  assert.equal(
    factor.porcentajeBase,
    factorCatalogo.niveles.medio.porcentajeBase,
  );
  assert.equal(
    factor.porcentajeDesarrollo,
    factorCatalogo.porcentajeDesarrollo * 100,
  );
  assert.equal(factor.comentario, "El proyecto requiere documentación formal.");
});

test("rechaza respuestas con un nivel de factor desconocido", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      factores: [
        {
          factorId: "documentacion",
          justificacion: "Justificación",
          nivel: "critico",
        },
      ],
    }),
  );

  await assert.rejects(
    comunService.generar(request),
    /datos inválidos/,
  );
});
