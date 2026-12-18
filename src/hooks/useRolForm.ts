import { useRef, useState } from "react";
import type {
  DatosRolPerfil,
  Disciplina,
  DisciplinaGroup,
  RolPerfil,
} from "@/models/RolesCostos/RolesCostos";
import {
  calcularHorasAsignadas,
  esDistribucionValida,
  sumaPorcentajes,
} from "@/utils/calculoRolesCostos";

const camposObligatorios = [
  "disciplina",
  "nombre",
  "tarifaPen",
  "porcentaje",
] as const;
type CampoObligatorio = (typeof camposObligatorios)[number];

interface CamposRol {
  disciplina: Disciplina | "";
  nombre: string;
  tarifaPen: string;
  porcentaje: string;
  comentario: string;
}

function leerTarifa(valor: string): number | null {
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(valor.trim())) return null;
  const numero = Number(valor);
  return Number.isFinite(numero) && numero >= 0 ? numero : null;
}

function leerPorcentaje(valor: string): number | null {
  if (!/^(?:\d+(?:\.\d)?|\.\d)$/.test(valor.trim())) return null;
  const numero = Number(valor);
  return Number.isFinite(numero) && numero >= 0 && numero <= 100
    ? numero
    : null;
}

export function useRolForm(
  grupos: readonly DisciplinaGroup[],
  rol: RolPerfil | undefined,
  onSave: (datos: DatosRolPerfil) => Promise<void>,
  onClose: () => void,
) {
  const [campos, setCampos] = useState<CamposRol>({
    disciplina: rol?.disciplina ?? "",
    nombre: rol?.nombre ?? "",
    tarifaPen: rol
      ? rol.tarifaPen === Number(rol.tarifaPen.toFixed(2))
        ? rol.tarifaPen.toFixed(2)
        : String(rol.tarifaPen)
      : "",
    porcentaje: rol
      ? Number.isInteger(rol.porcentaje)
        ? rol.porcentaje.toFixed(1)
        : String(rol.porcentaje)
      : "",
    comentario: rol?.comentario ?? "",
  });
  const [enviado, setEnviado] = useState(false);
  const [tocados, setTocados] = useState<
    Partial<Record<CampoObligatorio, boolean>>
  >({});
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState("");
  const enCurso = useRef(false);
  const grupo = grupos.find((item) => item.disciplina === campos.disciplina);
  const tarifa = leerTarifa(campos.tarifaPen);
  const porcentaje = leerPorcentaje(campos.porcentaje);
  const horasAsignadas =
    grupo && porcentaje !== null
      ? calcularHorasAsignadas(grupo.horasDisciplina, porcentaje)
      : null;

  const participaciones =
    grupo?.roles.map(({ rol: integrante }) => ({
      nombre: integrante.nombreCorto || integrante.nombre,
      porcentaje:
        integrante.id === rol?.id ? (porcentaje ?? 0) : integrante.porcentaje,
    })) ?? [];
  const sumaActual = sumaPorcentajes(participaciones);
  const distribucionValida = esDistribucionValida(sumaActual);

  const errores: Partial<Record<CampoObligatorio, string>> = {};
  if (!grupo) errores.disciplina = "Selecciona una disciplina.";
  if (!campos.nombre.trim()) errores.nombre = "Ingresa el nombre del rol.";
  if (tarifa === null)
    errores.tarifaPen =
      "Ingresa una tarifa mayor o igual que 0. Usa punto para los decimales.";
  if (porcentaje === null)
    errores.porcentaje = "Ingresa un porcentaje entre 0 y 100.";
  const primerError = camposObligatorios.find((campo) => errores[campo]);
  const erroresVisibles = Object.fromEntries(
    Object.entries(errores).filter(
      ([campo]) => tocados[campo as CampoObligatorio] || enviado,
    ),
  ) as Partial<Record<CampoObligatorio, string>>;
  const modificado =
    JSON.stringify(campos) !==
    JSON.stringify({
      disciplina: rol?.disciplina ?? "",
      nombre: rol?.nombre ?? "",
      tarifaPen: rol
        ? rol.tarifaPen === Number(rol.tarifaPen.toFixed(2))
          ? rol.tarifaPen.toFixed(2)
          : String(rol.tarifaPen)
        : "",
      porcentaje: rol
        ? Number.isInteger(rol.porcentaje)
          ? rol.porcentaje.toFixed(1)
          : String(rol.porcentaje)
        : "",
      comentario: rol?.comentario ?? "",
    });
  const [confirmarSalida, setConfirmarSalida] = useState(false);

  function cambiar<Campo extends keyof CamposRol>(
    campo: Campo,
    valor: CamposRol[Campo],
  ) {
    setCampos((actual) => ({ ...actual, [campo]: valor }));
    setErrorGuardado("");
  }

  function tocar(campo: CampoObligatorio) {
    setTocados((actual) => ({ ...actual, [campo]: true }));
  }

  function solicitarCierre() {
    if (guardando) return;
    if (modificado) setConfirmarSalida(true);
    else onClose();
  }

  async function guardar() {
    setEnviado(true);
    if (
      enCurso.current ||
      primerError ||
      !grupo ||
      tarifa === null ||
      porcentaje === null
    )
      return;
    enCurso.current = true;
    setGuardando(true);
    setErrorGuardado("");
    try {
      await onSave({
        disciplina: grupo.disciplina,
        nombre: campos.nombre.trim(),
        tarifaPen: tarifa,
        porcentaje,
        comentario: campos.comentario.trim(),
      });
      onClose();
    } catch (reason: unknown) {
      setErrorGuardado(
        reason instanceof Error ? reason.message : "No se pudo guardar el rol.",
      );
    } finally {
      enCurso.current = false;
      setGuardando(false);
    }
  }

  return {
    campos,
    cambiar,
    tocar,
    grupo,
    porcentaje,
    horasAsignadas,
    participaciones,
    sumaActual,
    distribucionValida,
    errores: erroresVisibles,
    primerError,
    guardando,
    errorGuardado,
    guardar,
    confirmarSalida,
    seguirEditando: () => setConfirmarSalida(false),
    solicitarCierre,
  };
}
