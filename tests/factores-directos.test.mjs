import assert from "node:assert/strict";
import { createRoutesFromElements, matchRoutes } from "react-router-dom";
import { after, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas({ mocks: false });
after(() => server.close());
const { catalogoEstaticos, aplicarEstaticos } = await cargar(
  "services/estaticosService",
);
const { catalogoSoporteIto, aplicarSoporteIto } = await cargar(
  "services/soporteItoService",
);
const {
  actualizarEstaticosEnEstimacion,
  actualizarSoporteItoEnEstimacion,
  crearEstimacionVacia,
  normalizarEstimacion,
} = await cargar("utils/estimacionState");
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");
const { calcularEstaticos } = await cargar("utils/calculoEstaticos");
const { calcularSoporteIto, nombrePerfilIto, totalPerfilIto } = await cargar(
  "utils/calculoSoporteIto",
);
const { acumularFactores } = await cargar("utils/acumuladosFactores");
const { leerHorasDirectas, leerHorasEditadas } = await cargar(
  "utils/horasDirectas",
);
const { calcularResumenEstimacion } = await cargar("utils/calculoResumen");
const { obtenerHorasPorRolYFase } = await cargar("utils/calculoFasesHoras");
const { calcularEstimacionFinal } = await cargar(
  "utils/calculoEstimacionFinal",
);
const { calcularDiasGestion } = await cargar("utils/calculoDiasGestion");
const { rolesCostosService } = await cargar("services/rolesCostosService");
const { ETAPAS_ITO } = await cargar("config/soporteIto");
const { factoresTabDefinitions } = await cargar("config/pestanasFactores");
const porEtapa = (valores, clave = "id") =>
  Object.fromEntries(ETAPAS_ITO.map((fase, i) => [fase[clave], valores[i]]));
const etapas = [0, 2, 4, 2, 4, 0];

test("catálogo, subtotales, eliminación e independencia de los acumulados", () => {
  const catalogo = catalogoEstaticos();
  const a = calcularEstaticos(catalogo);
  assert.deepEqual([a.total, a.desarrollo, a.calidad], [136, 73, 63]);
  assert.deepEqual(
    [...a.grupos.values()].map((g) => g.total),
    [9, 14, 87, 12, 14],
  );
  const mesa = catalogo.factores.find((f) => f.nombre === "Mesa técnica CORE");
  const b = calcularEstaticos(
    aplicarEstaticos({ accion: "eliminar", id: mesa.id }, catalogo),
  );
  assert.deepEqual([b.total, b.desarrollo, b.calidad], [130, 67, 63]);
  const indicadores = (estaticos, ito) =>
    acumularFactores(700, {
      "comunes-especificos": 50,
      testing: 7.1,
      estaticos,
      "soporte-ito": ito,
      riesgos: 0,
    });
  const inicial = indicadores(a.total, 12);
  assert.deepEqual(Object.values(inicial.estaticos), [757.1, 136, 893.1]);
  assert.deepEqual(Object.values(inicial["soporte-ito"]), [893.1, 12, 905.1]);
  assert.equal(inicial.riesgos.base, 905.1);
  assert.deepEqual(indicadores(136, 0).estaticos, inicial.estaticos);
  assert.equal(indicadores(b.total, 12).riesgos.base, 899.1);
  assert.equal(indicadores(b.total, 12)["soporte-ito"].base, 887.1);
  assert.deepEqual(
    factoresTabDefinitions.map((t) => t.path),
    ["comunes", "testing", "estaticos", "soporte-ito", "riesgos"].map(
      (x) => "/factores/" + x,
    ),
  );
});

test("conserva la precisión de categorías anteriores antes de formatear", () => {
  const resultado = calcularEstaticos({
    categorias: [{ id: "a" }, { id: "b" }],
    factores: [
      {
        id: "uno",
        categoriaId: "a",
        horas: { Desarrollo: 2.25, Calidad: 0.15 },
      },
      { id: "dos", categoriaId: "a", horas: { Desarrollo: 0.5, Calidad: 1.4 } },
      {
        id: "tres",
        categoriaId: "b",
        horas: { Desarrollo: 0.75, Calidad: 1.05 },
      },
    ],
  });
  assert.ok(Math.abs(resultado.grupos.get("a").total - 4.3) < 1e-10);
  assert.equal(resultado.desarrollo, 3.5);
  assert.ok(Math.abs(resultado.calidad - 2.6) < 1e-10);
});

test("crea categorías y sus factores en conjunto, conserva categorías vacías y rechaza duplicados", () => {
  const catalogo = catalogoEstaticos();
  const datos = {
    nombre: "Migración",
    comentario: "",
    horas: { Desarrollo: 4, Calidad: 2 },
  };
  const solicitud = {
    accion: "agregarCategoria",
    nombre: " Cutover ",
    id: "cutover",
    factores: [datos, datos],
  };
  const agregado = aplicarEstaticos(solicitud, catalogo);
  const categoria = agregado.categorias.at(-1);
  assert.equal(categoria.nombre, "Cutover");
  assert.equal(categoria.base, false);
  assert.equal(calcularEstaticos(agregado).grupos.get(categoria.id).total, 12);
  assert.throws(
    () =>
      aplicarEstaticos(
        { ...solicitud, id: "otra", nombre: "CUTOVER" },
        agregado,
      ),
    /Ya existe una categoría/,
  );
  const elementos = agregado.factores.filter(
    (f) => f.categoriaId === categoria.id,
  );
  const renombrada = aplicarEstaticos(
    {
      accion: "renombrarCategoria",
      id: categoria.id,
      nombre: "Puesta en marcha",
    },
    agregado,
  );
  assert.equal(renombrada.categorias.at(-1).nombre, "Puesta en marcha");
  assert.deepEqual(renombrada.factores, agregado.factores);
  assert.throws(
    () =>
      aplicarEstaticos(
        { accion: "renombrarCategoria", id: categoria.id, nombre: " misc " },
        renombrada,
      ),
    /Ya existe una categoría/,
  );
  const eliminada = aplicarEstaticos(
    { accion: "eliminarCategoria", id: categoria.id },
    renombrada,
  );
  assert.deepEqual(eliminada, catalogo);
  assert.throws(
    () =>
      aplicarEstaticos({ accion: "eliminarCategoria", id: "misc" }, renombrada),
    /categorías base/,
  );
  const vacio = elementos.reduce(
    (actual, factor) =>
      aplicarEstaticos({ accion: "eliminar", id: factor.id }, actual),
    agregado,
  );
  assert.ok(vacio.categorias.some((item) => item.id === categoria.id));
  assert.ok(!vacio.factores.some((item) => item.categoriaId === categoria.id));
});

test("migración de categorías base y personalizadas, preserva datos y evita duplicar horas", () => {
  const e = crearEstimacionVacia();
  delete e.estaticos;
  delete e.soporteIto;
  e.etapaActual = "estaticos-ito";
  e.estadosEtapas.factores = "pendiente";
  const catalogo = catalogoEstaticos();
  e.estaticosIto = {
    categorias: [
      ...catalogo.categorias.map((c) => ({ ...c, estructura: "equipo" })),
      {
        id: "soporte-ito",
        nombre: "Soporte ITO",
        estructura: "etapas",
        base: true,
      },
      {
        id: "cloud",
        nombre: "Soporte Cloud & DevOps",
        estructura: "etapas",
        base: false,
      },
    ],
    factores: [
      ...catalogo.factores.map((f) => ({
        ...f,
        horas: { ...f.horas, estructura: "equipo" },
      })),
      ...["soporte-ito", "cloud"].map((categoriaId, i) => ({
        categoriaId,
        id: "ito" + i,
        nombre: "Soporte ITO - SQL",
        comentario: "Nota " + i,
        origen: i ? "IA" : "Manual",
        horas: {
          estructura: "etapas",
          equipo: null,
          etapas: porEtapa(i ? etapas : etapas.map(() => 0), "nombre"),
        },
      })),
    ],
  };
  const estado = parsearEstadoEstimacion(e);
  assert.equal(estado.etapaActual, "factores");
  assert.deepEqual(estado.estaticos, catalogo);
  assert.deepEqual(
    estado.soporteIto.map((p) => [p.id, p.especialidad, p.comentario, p.esIA]),
    [
      ["ito0", "SQL", "Nota 0", false],
      ["ito1", "SQL", "Nota 1", true],
    ],
  );
  assert.equal(
    nombrePerfilIto(estado.soporteIto[1].especialidad),
    "Soporte ITO - SQL",
  );
  assert.deepEqual(estado.soporteIto[1].horas, porEtapa(etapas));
  assert.ok(!("estaticosIto" in estado) && !("total" in estado.soporteIto[0]));
  assert.deepEqual(
    parsearEstadoEstimacion(estado).soporteIto,
    estado.soporteIto,
  );
  assert.equal(normalizarEstimacion(estado).soporteIto.length, 2);
  const resumen = calcularResumenEstimacion(estado);
  assert.deepEqual(resumen.totales.horas, {
    gestion: 0,
    desarrollo: 73,
    calidad: 63,
    ito: 12,
  });
  assert.equal(resumen.totales.total, 148);
  estado.rolesCostos = rolesCostosService.aplicar(
    { accion: "inicializar" },
    [],
  ).roles;
  const origen = obtenerHorasPorRolYFase(estado);
  const resultado = calcularEstimacionFinal(
    origen,
    calcularDiasGestion(origen, estado.diasGestion),
    8,
  );
  const ito = resultado.filas.find((f) => f.rol.disciplina === "ito");
  assert.equal(ito.total.decimas, 120);
  assert.deepEqual(
    Object.values(ito.celdas).map((c) => c.decimas),
    etapas.map((v) => v * 10),
  );
});

test("creación, edición y borrado de soporte conservan origen, ceros y estado de etapas", () => {
  const catalogo = catalogoSoporteIto();
  assert.equal(catalogo.length, 4);
  assert.equal(calcularSoporteIto(catalogo).total, 0);
  const datos = {
    especialidad: "SQL",
    horas: porEtapa(etapas),
    comentario: "QA",
  };
  const lista = aplicarSoporteIto({ accion: "agregar", datos }, catalogo);
  assert.equal(lista.at(-1).esIA, false);
  assert.equal(calcularSoporteIto(lista).total, 12);
  assert.deepEqual(calcularSoporteIto(lista).etapas, porEtapa(etapas));
  const conIA = { ...lista.at(-1), esIA: true };
  const edicion = aplicarSoporteIto(
    {
      accion: "editar",
      id: conIA.id,
      datos: { ...datos, horas: porEtapa([0, 0, 2, 2, 4, 0]) },
    },
    [conIA],
  );
  assert.ok(edicion[0].esIA);
  assert.equal(totalPerfilIto(edicion[0].horas), 8);
  const e = actualizarEstaticosEnEstimacion(
    crearEstimacionVacia(),
    catalogoEstaticos(),
  );
  e.estadosEtapas.resumen = "completada";
  const actualizado = actualizarSoporteItoEnEstimacion(e, edicion);
  assert.equal(actualizado.estadosEtapas.resumen, "desactualizada");
  const vacio = aplicarSoporteIto(
    { accion: "eliminar", id: conIA.id },
    edicion,
  );
  const guardado = parsearEstadoEstimacion(
    actualizarSoporteItoEnEstimacion(actualizado, vacio),
  );
  assert.deepEqual(guardado.soporteIto, []);
  assert.equal(guardado.soporteItoInicializado, true);
  assert.deepEqual(guardado.estaticos, e.estaticos);
  assert.equal(calcularSoporteIto([]).total, 0);
});

test("las horas vacías de ITO equivalen a cero, las de equipo son obligatorias", () => {
  assert.equal(leerHorasDirectas(""), 0);
  assert.equal(leerHorasDirectas("", true), null);
  assert.equal(leerHorasDirectas("2,5"), 2.5);
  for (const valor of ["-1", "3.25", "NaN", "Infinity", "1e4"])
    assert.equal(leerHorasDirectas(valor), null);
  assert.throws(() =>
    aplicarSoporteIto(
      {
        accion: "agregar",
        datos: { especialidad: "  ", comentario: "", horas: porEtapa(etapas) },
      },
      [],
    ),
  );
});

test("conserva horas del borrador al editar un comentario y valida las nuevas", () => {
  assert.equal(leerHorasEditadas("0.8", 0.75), 0.75);
  assert.equal(leerHorasEditadas("1.2", 0.75), 1.2);
  assert.equal(leerHorasEditadas("1.25", 0.75), null);
  assert.equal(leerHorasEditadas("", 0.75, true), null);
  assert.equal(leerHorasEditadas("", 0.75), 0);
});

test("la ruta antigua redirige a Estáticos y cada pestaña tiene su propia ruta", async () => {
  const { default: AppRoutes } = await server.ssrLoadModule(
    "/src/routes/AppRoutes.tsx",
  );
  const rutas = createRoutesFromElements(AppRoutes().props.children);
  const destino = (ruta) => matchRoutes(rutas, ruta).at(-1).route.element.props;
  const anterior = destino("/factores/estaticos-ito");
  assert.equal(anterior.to, "/factores/estaticos");
  assert.equal(anterior.replace, true);
  for (const tab of factoresTabDefinitions)
    assert.equal(destino(tab.path).seccion, tab.id);
});
