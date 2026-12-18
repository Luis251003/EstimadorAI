import { useEffect, useRef } from "react";
import Button from "@/components/Button/Button";
import { useEstimacion } from "@/hooks/useEstimacion";
import InformacionGeneral from "@/pages/Analisis/components/InformacionGeneral";
import AlcanceSection from "@/pages/Analisis/components/AlcanceSection";
import NecesidadesSection from "@/pages/Analisis/components/NecesidadesSection";
import TecnologiasSection from "@/pages/Analisis/components/TecnologiasSection";
import ConsideracionesSection from "@/pages/Analisis/components/ConsideracionesSection";
import CargaDocumentoModal from "@/pages/Analisis/components/CargaDocumentoModal";
import { useCargaDocumento } from "@/pages/Analisis/hooks/useCargaDocumento";
import { useModulosAnalisis } from "@/pages/Analisis/hooks/useModulosAnalisis";
import type {
  AnalisisSectionProps,
  UpdateAnalisis,
} from "@/pages/Analisis/components/sectionTypes";
import type { ModuloAnalisis } from "@/utils/analisisValidation";
import { getPhaseBadge } from "@/config/steps";
import "@/pages/Analisis/AnalisisPage.css";

export default function AnalisisPage() {
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
  }, []);

  const { estimacion, actualizarAnalisis, validacionVisible, revisionSesion } =
    useEstimacion();

  const carga = useCargaDocumento();

  const modulos = useModulosAnalisis(
    estimacion.analisis,
    estimacion.id,
    revisionSesion,
    carga.revisionExtraccion,
    validacionVisible,
  );

  const update: UpdateAnalisis = (field, value, confirmar) => {
    const siguientes = { ...estimacion.analisis, [field]: value };
    actualizarAnalisis(siguientes);
    if (confirmar)
      modulos.confirmarCambio(
        siguientes,
        field,
        typeof confirmar === "string" ? confirmar : field,
      );
  };

  function propsModulo(modulo: ModuloAnalisis): AnalisisSectionProps {
    return {
      datos: estimacion.analisis,
      update,
      extraidos: estimacion.extraidos,
      control: modulos.control(modulo),
      campoValidado: modulos.campoValidado,
      necesidadesCompletas: modulos.necesidadesCompletas,
      onFieldBlur: (ruta, event) => modulos.confirmarCampo(ruta, modulo, event),
    };
  }

  return (
    <section className="analisis-page">
      <header className="analisis-header">
        <div className="analisis-header__text">
          <h1 ref={titulo} tabIndex={-1}>
            Análisis del proyecto
          </h1>
          <p>
            Carga un documento o completa el formulario para que el agente
            analice tu proyecto.
          </p>
        </div>

        <span className="analisis-phase">{getPhaseBadge("analisis")}</span>

        <Button variant="primary" icon="document" onClick={carga.abrir}>
          Cargar Documento y Autocompletar
        </Button>
      </header>

      <div
        className="analisis-modules"
        key={estimacion.id + "-" + revisionSesion}
      >
        <InformacionGeneral {...propsModulo(1)} />
        <AlcanceSection {...propsModulo(2)} />
        <NecesidadesSection {...propsModulo(3)} />
        <TecnologiasSection {...propsModulo(4)} />
        <ConsideracionesSection {...propsModulo(5)} />
      </div>

      <CargaDocumentoModal control={carga} />
    </section>
  );
}
