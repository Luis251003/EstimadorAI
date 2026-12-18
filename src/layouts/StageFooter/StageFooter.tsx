import { useId } from "react";
import { useNavigate } from "react-router-dom";
import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import { useEstimacion } from "@/hooks/useEstimacion";
import { camposObligatoriosPendientes } from "@/utils/analisisValidation";
import {
  motivoBloqueoRequerimientos,
  sumarRequerimientos,
} from "@/utils/calculoRequerimientos";
import {
  encontrarRutaEtapa,
  routeDefinitions,
} from "@/routes/routeDefinitions";
import "@/layouts/StageFooter/StageFooter.css";
interface Props {
  pathname: string;
  onContinue: () => void;
  onPrevious?: () => void;
  processing?: boolean;
  error?: string;
  etiquetaAnterior?: string;
  etiquetaContinuar?: string;
  motivoContinuar?: string | null;
  integrado?: boolean;
}
export default function StageFooter({
  pathname,
  onContinue,
  onPrevious,
  processing = false,
  error = "",
  etiquetaAnterior,
  etiquetaContinuar,
  motivoContinuar = null,
  integrado = false,
}: Props) {
  const { estimacion } = useEstimacion();
  const navigate = useNavigate();
  const motivoId = useId();
  const currentRoute = encontrarRutaEtapa(pathname);
  const index = routeDefinitions.findIndex(
    (route) => route.id === currentRoute?.id,
  );
  if (index < 0) return null;
  const isAnalysis = index === 0,
    isRequirements = pathname === "/requerimientos",
    isFactors = currentRoute?.id === "factores";
  const isSummary = currentRoute?.id === "resumen";
  const isRolesCosts = currentRoute?.id === "roles-costos";
  const isDocument = currentRoute?.id === "documento-final";
  const habilitaContinuar =
    isDocument ||
    isAnalysis ||
    isRequirements ||
    isFactors ||
    isSummary ||
    isRolesCosts ||
    currentRoute?.id === "estimacion-final" ||
    currentRoute?.id === "dias-gestion" ||
    currentRoute?.id === "fases-costos" ||
    currentRoute?.id === "cronograma";
  const missing = camposObligatoriosPendientes(estimacion.analisis).length;
  const previous = routeDefinitions[index - 1];
  const totals = sumarRequerimientos(
    estimacion.requerimientos,
    estimacion.analisis.lenguaje,
  );
  const motivo = isRequirements
    ? motivoBloqueoRequerimientos(estimacion)
    : motivoContinuar;
  const disabled =
    processing ||
    !habilitaContinuar ||
    motivo !== null ||
    (isAnalysis && missing > 0);
  const variante = isRequirements
    ? " stage-footer--requirements"
    : isFactors
      ? " stage-footer--factors"
      : isSummary || isRolesCosts
        ? " stage-footer--summary"
        : "";
  return (
    <footer
      className={
        "stage-footer" +
        variante +
        (integrado ? " stage-footer--integrado" : "")
      }
    >
      <Button
        icon={isFactors ? "arrow-right" : "chevron-left"}
        className={isFactors ? "stage-footer__volver-factor" : ""}
        disabled={!previous || processing}
        onClick={() => {
          if (onPrevious) onPrevious();
          else if (previous) navigate(previous.path);
        }}
      >
        {etiquetaAnterior ??
          (isFactors ? "Volver a Requerimientos" : "Anterior")}
      </Button>
      <div className="stage-footer__right">
        {error ? (
          <span className="stage-footer__missing" role="alert">
            {error}
          </span>
        ) : isAnalysis && missing > 0 ? (
          <span className="stage-footer__missing" role="status">
            {missing === 1
              ? "Falta 1 campo obligatorio"
              : "Faltan " + missing + " campos obligatorios"}
          </span>
        ) : isRequirements && totals.incompletos > 0 ? (
          <span className="stage-footer__missing" role="status">
            {totals.incompletos === 1
              ? "1 requerimiento incompleto"
              : totals.incompletos + " requerimientos incompletos"}
          </span>
        ) : !habilitaContinuar ? (
          <span className="stage-footer__pending">
            Esta etapa está en preparación.
          </span>
        ) : null}
        {motivo && (
          <span id={motivoId} className="visually-hidden">
            {motivo}
          </span>
        )}
        <span
          className="stage-footer__continue"
          title={motivo ?? undefined}
          tabIndex={motivo ? 0 : undefined}
          aria-describedby={motivo ? motivoId : undefined}
        >
          <Button
            variant="primary"
            disabled={disabled}
            title={motivo ?? undefined}
            aria-describedby={motivo ? motivoId : undefined}
            onClick={onContinue}
          >
            {processing && <Icon name="loader" size={14} className="spin" />}
            {etiquetaContinuar ??
              (isAnalysis
                ? "Analizar y continuar"
                : isFactors
                  ? "Guardar y continuar"
                  : "Continuar")}
            <Icon name={isDocument ? "check" : "arrow-right"} size={16} />
          </Button>
        </span>
      </div>
    </footer>
  );
}
