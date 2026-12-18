import { getNextStep, getPreviousStep, getStepById } from "@/config/steps";
import { PESTANAS_DIAS_GESTION } from "@/config/gestion";
import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "@/layouts/Sidebar/Sidebar";
import Navbar from "@/layouts/Navbar/Navbar";
import PageContainer from "@/layouts/PageContainer/PageContainer";
import IconRail from "@/layouts/IconRail/IconRail";
import StageFooter from "@/layouts/StageFooter/StageFooter";
import WorkspaceDialogs from "@/components/WorkspaceDialogs/WorkspaceDialogs";
import { useToast } from "@/hooks/useToast";
import GeneracionRequerimientosModal from "@/pages/Analisis/components/GeneracionRequerimientosModal";
import ConfirmarRegeneracionModal from "@/pages/Analisis/components/ConfirmarRegeneracionModal";
import { useWorkspaceActions } from "@/hooks/useWorkspaceActions";
import { useEstimacion } from "@/hooks/useEstimacion";
import { factoresTabDefinitions } from "@/config/pestanasFactores";
import { encontrarRutaEtapa } from "@/routes/routeDefinitions";
import "@/layouts/AppLayout/AppLayout.css";
import { useRequerimientos } from "@/pages/Requerimientos/hooks/useRequerimientos";

export default function AppLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { mostrarToast } = useToast();
  const [continuando, setContinuando] = useState(false);
  const [errorContinuar, setErrorContinuar] = useState("");
  const actions = useWorkspaceActions();
  const generacion = useRequerimientos().generacion;
  const {
    estimacion,
    cambiosSinGuardar,
    guardando,
    avisoAutoguardado,
    cambiarEtapa,
    completarRequerimientos,
    completarFactores,
  } = useEstimacion();
  const route = encontrarRutaEtapa(pathname);
  const isFactors = route?.id === "factores";
  const isSummary = route?.id === "resumen";
  const isRolesCosts = route?.id === "roles-costos";
  const isPhaseCosts = route?.id === "fases-costos";
  const isCronograma = route?.id === "cronograma";
  const isConsolidacion =
    route?.id === "dias-gestion" ||
    route?.id === "estimacion-final" ||
    route?.id === "documento-final";
  const indiceFactor = factoresTabDefinitions.findIndex(
    (tab) => tab.path === pathname.replace(/\/$/, ""),
  );
  const factorAnterior =
    indiceFactor > 0 ? factoresTabDefinitions[indiceFactor - 1] : undefined;
  const factorSiguiente =
    indiceFactor >= 0 ? factoresTabDefinitions[indiceFactor + 1] : undefined;
  const destinoAnterior = factorAnterior ?? getPreviousStep("factores");
  const destinoSiguiente = factorSiguiente ?? getNextStep("factores");
  const title = route?.label ?? "Página no encontrada";

  useEffect(() => {
    document.title = title + " · Estimador de proyectos";
  }, [title]);
  useEffect(() => {
    if (!generacion.mensajeExito) return;
    mostrarToast(generacion.mensajeExito);
    generacion.limpiarMensajeExito();
  }, [generacion.mensajeExito, generacion.limpiarMensajeExito, mostrarToast]);
  useEffect(() => {
    if (!avisoAutoguardado) return;
    mostrarToast(
      avisoAutoguardado.tipo === "exito"
        ? "Borrador guardado correctamente de forma automática."
        : avisoAutoguardado.mensaje,
    );
  }, [avisoAutoguardado, mostrarToast]);
  useEffect(() => {
    const currentRoute = encontrarRutaEtapa(pathname);
    if (currentRoute)
      cambiarEtapa(
        currentRoute.id,
        PESTANAS_DIAS_GESTION.find(
          (tab) => tab.path === pathname.replace(/\/$/, ""),
        )?.id,
      );
    document.getElementById("main-content")?.scrollTo({ top: 0 });
    setErrorContinuar("");
  }, [pathname, cambiarEtapa]);
  async function continuar() {
    if (continuando) return;
    if (pathname === "/analisis") {
      generacion.iniciar();
      return;
    }
    if (factorSiguiente) {
      navigate(factorSiguiente.path);
      return;
    }
    if (pathname !== "/requerimientos" && !isFactors) return;
    setContinuando(true);
    setErrorContinuar("");
    try {
      if (isFactors) {
        if (!destinoSiguiente) return;
        await completarFactores();
        navigate(destinoSiguiente.path);
      } else if (await completarRequerimientos())
        navigate(getStepById("factores").path);
    } catch (error: unknown) {
      setErrorContinuar(
        error instanceof Error
          ? error.message
          : "No se pudo guardar el borrador.",
      );
    } finally {
      setContinuando(false);
    }
  }

  const footer = (
    <StageFooter
      pathname={pathname}
      onContinue={() => void continuar()}
      {...(isFactors
        ? {
            onPrevious: () => {
              if (factorAnterior) navigate(factorAnterior.path);
              else if (destinoAnterior)
                actions.request({ path: destinoAnterior.path });
            },
          }
        : {})}
      {...(isFactors && destinoAnterior
        ? { etiquetaAnterior: "Volver a " + destinoAnterior.label }
        : {})}
      {...(isFactors && destinoSiguiente
        ? { etiquetaContinuar: "Continuar a " + destinoSiguiente.label }
        : {})}
      processing={continuando || generacion.estado !== "cerrado"}
      error={errorContinuar}
    />
  );

  return (
    <div className="app-layout">
      <a href="#main-content" className="skip-link">
        Saltar al contenido
      </a>
      <Navbar
        name={estimacion.analisis.nombre}
        dirty={cambiosSinGuardar}
        saving={guardando}
        onNew={() => actions.request("new")}
        onSave={() => void actions.saveDraft()}
        onLogout={() => actions.request("logout")}
      />
      <IconRail onDrafts={() => actions.request("drafts")} />
      <Sidebar pathname={pathname} />
      <div className="app-layout__workspace">
        <PageContainer
          className={
            pathname === "/requerimientos"
              ? "page-container--requirements"
              : isFactors
                ? "page-container--factors"
                : isSummary || isRolesCosts || isConsolidacion || isCronograma
                  ? "page-container--summary"
                  : isPhaseCosts
                    ? "page-container--phase-costs"
                    : ""
          }
        >
          <Outlet />
        </PageContainer>
      </div>
      {!isSummary &&
        !isRolesCosts &&
        !isPhaseCosts &&
        !isCronograma &&
        !isConsolidacion &&
        footer}
      <WorkspaceDialogs actions={actions} />
      <GeneracionRequerimientosModal control={generacion} />
      {generacion.advertirRegeneracion && (
        <ConfirmarRegeneracionModal
          onConfirm={generacion.confirmarRegeneracion}
          onKeep={generacion.mantenerActuales}
        />
      )}
    </div>
  );
}
