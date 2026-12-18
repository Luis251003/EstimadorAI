import assert from "node:assert/strict";
import { after, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const {
  calcularFilasCronograma,
  calcularTotalesCronograma,
  rangoPintado,
  semanasActivas,
  parsearCronograma,
  validarInicio,
} = await cargar("utils/cronograma");
const { calcularFtes } = await cargar("utils/calculoEstimacionFinal");
const { cronogramaService } = await cargar("services/cronogramaService");
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");
const { crearEstimacionVacia } = await cargar("utils/estimacionState");
const { FASES } = await cargar("config/fasesCostos");

function ejemplo(config = [], dias = [10, 5, 11, 8, 2, 10], jornada = 8) {
  const fases = FASES.map(({ id }, i) => ({ id, dias: dias[i] }));
  const horas = [40, 171.2, 368.9, 347, 25, 107];
  const mapa = (fn) =>
    Object.fromEntries(
      fases.map(({ id, dias }, i) => [id, fn(horas[i], dias)]),
    );
  const perfil = (nombre, proporcion) => ({
    rol: { id: nombre, nombre },
    celdas: mapa((h, d) => ({
      decimas: h * 10 * proporcion,
      fte: calcularFtes(h * proporcion, d, jornada),
    })),
  });
  const final = {
    fases,
    duracion: dias.reduce((a, b) => a + b),
    jornada,
    porcentajeAsignado: 100,
    total: { decimas: 10591 },
    porFase: mapa((h) => ({ decimas: h * 10, centavos: h * 100 })),
    filas: [perfil("A", 0.25), perfil("B", 0.75)],
  };
  const filas = calcularFilasCronograma(config, final);
  return { filas, totales: calcularTotalesCronograma(filas, final) };
}

test("secuencia y barras con empate en CAB", () => {
  const { filas, totales: t } = ejemplo();
  assert.deepEqual(
    filas.map((f) => f.inicio),
    [1, 3, 4, 6.2, 7.8, 8.2],
  );
  assert.deepEqual(
    filas.map((f) => f.fin),
    [3, 4, 6.2, 7.8, 8.2, 10.2],
  );
  assert.deepEqual(
    filas.map((f) => semanasActivas(f, 12)),
    [[1, 2], [3], [4, 5], [6, 7], [8], [8, 9]],
  );
  assert.deepEqual(
    [
      t.duracionDias,
      t.horizonteSemanas,
      t.meses,
      t.inicio,
      t.fin,
      t.esfuerzoHoras,
    ],
    [46, 9.2, 2.3, 1, 10.2, 1059.1],
  );
  assert.equal(t.pico.id, "certificacion");
  assert.ok(Math.abs(t.ftePromedio - 1059.1 / (46 * 8)) < 1e-10);
  assert.equal(filas[3].ftes, 347 / 64);
  assert.equal(filas[3].costo, 347);
  assert.equal(filas[3].perfiles[0].rol.nombre, "B");
});

test("solapamiento, validación y propagación de inicios", () => {
  const config = { id: "desarrollo", inicioManual: 3.5, solapamiento: true };
  const { filas, totales } = ejemplo([config]);
  assert.deepEqual(
    filas.slice(2).map((f) => f.fin),
    [5.7, 7.3, 7.7, 9.7],
  );
  assert.equal(totales.horizonteSemanas, 8.7);
  assert.match(
    validarInicio("3.5", false, filas[1]),
    /4.0 .*Análisis & Diseño/,
  );
  assert.equal(validarInicio("3.5", true, filas[1]), "");
  for (const valor of ["", "0", "-1", "1.23"])
    assert.ok(validarInicio(valor, true));
  assert.equal(
    ejemplo([{ ...config, solapamiento: false }]).filas[2].inicio,
    4,
  );
  assert.equal(
    ejemplo([{ ...config, inicioManual: 4.5 }]).totales.horizonteSemanas,
    9.7,
  );
});

test("cobertura mínima, fase corta y recorte sin alterar el detalle", () => {
  assert.deepEqual(rangoPintado(2.5, 3.5), { primera: 2, ultima: 3 });
  assert.deepEqual(rangoPintado(2.7, 3.1), { primera: 2, ultima: 2 });
  assert.deepEqual(rangoPintado(2.8, 3.2), { primera: 3, ultima: 3 });
  const { filas } = ejemplo([{ id: "desarrollo", inicioManual: 12 }]);
  assert.deepEqual(semanasActivas(filas[2], 12), [12]);
  assert.deepEqual(semanasActivas(filas[2], 24), [12, 13]);
  assert.deepEqual(semanasActivas(filas[3], 12), []);
});

test("días o jornada nulos y fases vacías fuera del horizonte", () => {
  const { filas, totales } = ejemplo([], Array(6).fill(0));
  assert.ok(filas.every((f) => !f.esPico && !f.primera && f.ftes === 0));
  assert.equal(totales.horizonteSemanas, 0);
  assert.equal(totales.ftePromedio, 0);
  assert.equal(ejemplo([], undefined, 0).totales.ftePromedio, 0);
  assert.ok(
    ejemplo([], undefined, 7).totales.ftePromedio >
      ejemplo().totales.ftePromedio,
  );
  assert.equal(
    ejemplo([{ id: "pir", inicioManual: 45 }], [10, 0, 0, 0, 0, 0]).totales
      .horizonteSemanas,
    2,
  );
});

test("migración por identificador sin datos calculados ni selector", () => {
  const e = crearEstimacionVacia();
  e.cronograma = [
    {
      id: "desarrollo",
      diasPlaneados: 98,
      semanaInicioManual: 3.5,
      permiteSolapamiento: true,
      horas: 45,
    },
  ];
  const nuevo = parsearEstadoEstimacion(e);
  assert.deepEqual(nuevo.cronograma[2], {
    id: "desarrollo",
    inicioManual: 3.5,
    solapamiento: true,
  });
  assert.deepEqual(parsearCronograma(nuevo.cronograma), nuevo.cronograma);
  assert.equal(nuevo.cronograma.length, 6);
});

test("recomendación según personas del perfil dominante y jornada", () => {
  const fase = ejemplo().filas[3];
  const recomendar = (personas) =>
    cronogramaService.recomendarCapacidad(
      fase,
      [{ rol: { id: "B" }, personas }],
      8,
    );
  assert.match(recomendar(2), /ampliar esta fase a 16 días/);
  assert.match(recomendar(5), /El equipo disponible cubre/);
});

test("Documento final conserva las horas continuas y los períodos de Cronograma antes del redondeo por celda", async () => {
  const { construirDocumentoFinal } = await cargar("utils/documentoFinal");
  const { catalogoEstaticos } = await cargar("services/estaticosService");
  const { rolesCostosService } = await cargar("services/rolesCostosService");
  const { obtenerHorasPorRolYFase } = await cargar("utils/calculoFasesHoras");
  const { calcularDiasGestion } = await cargar("utils/calculoDiasGestion");
  const { calcularEstimacionFinal } = await cargar(
    "utils/calculoEstimacionFinal",
  );
  const e = crearEstimacionVacia();
  e.estaticos = catalogoEstaticos();
  e.rolesCostos = rolesCostosService.aplicar(
    { accion: "inicializar" },
    [],
  ).roles;
  for (const jornada of [8, 7]) {
    e.diasGestion.horasPorJornada = jornada;
    const origen = obtenerHorasPorRolYFase(e);
    const dias = calcularDiasGestion(origen, e.diasGestion);
    const final = calcularEstimacionFinal(origen, dias, jornada);
    const documento = construirDocumentoFinal(e, "");
    assert.equal(documento.cabecera.jornadaHorasPorDia, jornada);
    const horas = origen.reduce(
      (s, p) => s + (p.horasRol ?? 0),
      dias.totalHorasGestion,
    );
    const costo = origen.reduce(
      (s, p) =>
        s +
        (p.rol.disciplina === "gestion"
          ? dias.totalHorasGestion
          : (p.horasRol ?? 0)) *
          p.rol.tarifaPen,
      0,
    );
    assert.ok(Math.abs(documento.kpis.esfuerzoTotal - horas) < 1e-8);
    assert.ok(Math.abs(documento.kpis.presupuestoTotal - costo) < 1e-8);
    assert.equal(documento.kpis.duracionDias, dias.totalDias);
    const plan = calcularFilasCronograma(e.cronograma, final);
    for (const f of documento.fases) {
      const gestion = dias.filasGestion.find(
        (g) => g.faseId === f.id,
      ).horasGestion;
      assert.ok(
        Math.abs(
          f.horas - origen.reduce((s, p) => s + p.horas[f.id], gestion),
        ) < 1e-8,
      );
      assert.equal(
        f.semanasActivas[0],
        plan.find((p) => p.id === f.id).primera,
      );
    }
  }
});

test("resalta todos los picos empatados y ninguno si el equipo es cero", () => {
  const { filas } = ejemplo();
  const final = {
    fases: filas.map((f) => ({ id: f.id, dias: f.dias })),
    filas: [
      {
        rol: { id: "a" },
        celdas: Object.fromEntries(
          filas.map((f) => [f.id, { decimas: 10, fte: 1 }]),
        ),
      },
    ],
    porFase: Object.fromEntries(
      filas.map((f) => [f.id, { decimas: 10, centavos: 0 }]),
    ),
  };
  assert.ok(calcularFilasCronograma([], final).every((f) => f.esPico));
  final.filas = [];
  assert.ok(calcularFilasCronograma([], final).every((f) => !f.esPico));
});
