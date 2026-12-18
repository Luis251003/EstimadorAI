import assert from "node:assert/strict";
import { after, test } from "node:test";
import { AlmacenMemoria, crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());

const {
  construirDocumentoFinal,
  costoRol,
  presupuestoTotal,
  horasFase,
  costoFase,
  semanasCronograma,
  picoFTEs,
  semanasPlazo,
  porcentajeDisciplina,
  duracionFaseDocumento,
  formatearFechaDocumento,
  nombreArchivoPropuesta,
  seleccionarSecciones,
} = await cargar("utils/documentoFinal");
const { construirTextoSupuestos } = await cargar(
  "services/exportacion/supuestos",
);
const { crearEstimacionVacia, confirmarDocumentoFinal, puedeAccederEtapa } =
  await cargar("utils/estimacionState");

const { catalogoEstaticos } = await cargar("services/estaticosService");
const { rolesCostosService } = await cargar("services/rolesCostosService");
const { historialService } = await cargar("services/historialService");
const { generarArchivo } = await cargar("services/exportacionService");
const { getPhaseBadge } = await cargar("config/steps");

test("formatea fecha, nombre de archivo y duración de fase", () => {
  assert.equal(formatearFechaDocumento(new Date(2026, 10, 28)), "28 Nov 2026");
  assert.equal(
    nombreArchivoPropuesta("Portal de clientes - Fase 1", "pdf", "2026-11-28"),
    "Estimacion_portal_de_clientes_fase_1_2026-11-28.pdf",
  );
  assert.equal(duracionFaseDocumento(10, [1, 2]), "10 d (S1–S2)");
  assert.equal(duracionFaseDocumento(5, [3]), "5 d (S3)");
});

test("consolida una estimación vacía sin división por cero", () => {
  const modelo = construirDocumentoFinal(crearEstimacionVacia(), "");
  assert.equal(modelo.kpis.esfuerzoTotal, 0);
  assert.ok(
    modelo.disciplinas.every((disciplina) => disciplina.porcentaje === 0),
  );
  assert.equal(modelo.kpis.presupuestoTotal, 0);
  assert.equal(modelo.kpis.picoFtes, 0);
  assert.equal(picoFTEs([], 8), null);
});

test("compone supuestos y omite riesgos vacíos", () => {
  const estimacion = crearEstimacionVacia();
  estimacion.riesgos = [
    {
      id: "riesgo-1",
      nombre: "Dependencia externa",
      comentarios: "",
      esIA: true,
      horas: { gestion: 0, desarrollo: 10, calidad: 0, ito: 0 },
    },
  ];
  estimacion.analisis.riesgos = ["Demora"];
  const supuestos = construirTextoSupuestos(estimacion);
  assert.ok(supuestos.includes("Jornada estándar de 8 horas hábiles."));
  assert.ok(supuestos.includes("Riesgo: Demora"));
  assert.ok(!supuestos.join("").includes("Contingencia"));
  assert.ok(
    supuestos.includes("Presupuesto expresado en Soles (PEN) sin IGV."),
  );
});

test("las secciones seleccionadas se renumeran en orden", () => {
  assert.deepEqual(
    seleccionarSecciones({
      resumen: true,
      perfiles: false,
      cronograma: true,
      supuestos: true,
    }),
    ["resumen", "cronograma", "supuestos"],
  );
});

function ejemplo() {
  const e = crearEstimacionVacia();
  e.estaticos = catalogoEstaticos();
  e.rolesCostos = rolesCostosService.aplicar(
    { accion: "inicializar" },
    [],
  ).roles;
  for (const id of Object.keys(e.estadosEtapas))
    e.estadosEtapas[id] = "completada";
  e.estadosEtapas["documento-final"] = "pendiente";
  return e;
}

test("presupuesto y esfuerzo por fase coinciden con perfiles sin redondeo intermedio", () => {
  assert.equal(costoRol(100, 100), 10000);
  assert.equal(costoRol(null, 100), 0);
  assert.equal(semanasPlazo(46), 9.2);
  assert.equal(
    picoFTEs(
      [
        { dias: 6, horas: 120 },
        { dias: 0, horas: 600 },
      ],
      8,
    ),
    2.5,
  );
  assert.equal(porcentajeDisciplina(0, 0), 0);
  assert.deepEqual(semanasCronograma({ primera: 2, ultima: 5 }), [2, 3, 4, 5]);
  const e = ejemplo();
  const m = construirDocumentoFinal(e);
  assert.equal(m.perfiles.length, e.rolesCostos.length);
  assert.equal(m.kpis.presupuestoTotal, presupuestoTotal(m.perfiles));
  assert.ok(
    Math.abs(
      m.fases.reduce((s, f) => s + costoFase(m.perfiles, f.id), 0) -
        m.kpis.presupuestoTotal,
    ) < 1e-8,
  );
  assert.ok(
    Math.abs(
      m.fases.reduce((s, f) => s + horasFase(m.perfiles, f.id), 0) -
        m.kpis.esfuerzoTotal,
    ) < 1e-8,
  );
  assert.ok(
    Math.abs(m.disciplinas.reduce((s, d) => s + d.porcentaje, 0) - 100) < 1e-8,
  );
  e.rolesCostos[0].tarifaPen *= 2;
  assert.ok(
    construirDocumentoFinal(e).kpis.presupuestoTotal > m.kpis.presupuestoTotal,
  );
});

test("secciones, cronograma largo, bloqueos y descargas reales", async () => {
  const e = ejemplo();
  e.cronograma = [
    { id: "planificacion", inicioManual: 15, solapamiento: false },
  ];
  e.documentoSeleccion.perfiles = false;
  e.documentoObservaciones = "Revisión técnica";
  const m = construirDocumentoFinal(e);
  assert.equal(m.secciones[1].titulo, "2. CRONOGRAMA E INVERSIÓN POR FASE");
  assert.equal(m.secciones.at(-1).id, "observaciones");
  assert.ok(m.meses.length > 3);
  assert.equal(m.meses.flat().length % 4, 0);
  assert.deepEqual(m.bloqueos, []);
  for (const [tipo, firma] of [
    ["pdf", "%PDF"],
    ["word", "PK"],
  ]) {
    const blob = await generarArchivo(tipo, m);
    assert.equal(await blob.slice(0, firma.length).text(), firma);
  }
  await assert.rejects(generarArchivo("excel", m), {
    codigo: "NO_IMPLEMENTADO",
  });
  for (const key of Object.keys(e.documentoSeleccion))
    e.documentoSeleccion[key] = false;
  await assert.rejects(
    generarArchivo("pdf", construirDocumentoFinal(e)),
    /Selecciona/,
  );
  e.estadosEtapas.factores = "desactualizada";
  const bloqueado = construirDocumentoFinal(e);
  assert.equal(bloqueado.bloqueos[0].id, "factores");
  await assert.rejects(generarArchivo("word", bloqueado), /Revisa/);
  e.estadosEtapas.cronograma = "pendiente";
  assert.equal(puedeAccederEtapa(e, "documento-final"), false);
  assert.equal(
    getPhaseBadge("documento-final"),
    "Fase 10 de 10 · Estimación completa",
  );
});

test("cierre idempotente y reversión si falla la escritura del borrador", () => {
  const almacen = new AlmacenMemoria();
  Object.defineProperty(globalThis, "localStorage", {
    value: almacen,
    configurable: true,
  });
  try {
    const e = confirmarDocumentoFinal(ejemplo());
    const cerrar = (guardar) =>
      historialService.guardarEstimacion(
        e,
        construirDocumentoFinal(e),
        guardar,
      );
    let veces = 0;
    const guardar = () => veces++;
    cerrar(guardar);
    cerrar(guardar);
    assert.equal(veces, 1);
    const clave = "estimador.historial.v1";
    const original = almacen.getItem(clave);
    e.documentoObservaciones = "Otro texto";
    assert.throws(
      () =>
        cerrar(() => {
          throw new Error("cuota");
        }),
      /Historial/,
    );
    assert.equal(original, almacen.getItem(clave));
    assert.equal(cerrar(guardar).length, 1);
    assert.equal(
      JSON.parse(almacen.getItem(clave))[0].estimacion.documentoObservaciones,
      "Otro texto",
    );
  } finally {
    delete globalThis.localStorage;
  }
});
