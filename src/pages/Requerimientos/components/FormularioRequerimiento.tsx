import type { FormEventHandler, RefObject } from "react";
import FormField from "@/components/FormField/FormField";
import Icon from "@/components/Icon/Icon";
import { OPCIONES_COMPLEJIDAD } from "@/components/ChipComplejidad/ChipComplejidad";
import { PLATAFORMAS_REQUERIMIENTOS } from "@/config/requerimientos"; // la misma ruta que en calculoRequerimientos
import { useEstimacion } from "@/hooks/useEstimacion";
import {
  USABILIDADES,
  type BorradorRequerimiento,
} from "@/models/Requerimientos/Requerimiento";
import CalculoRequerimiento from "@/pages/Requerimientos/components/CalculoRequerimiento";
import { opcionesConActual } from "@/pages/Requerimientos/utils/requerimientoForm";
import { previsualizarMedidas } from "@/utils/calculoRequerimientos";

interface FormularioRequerimientoProps {
  id: string;
  formRef: RefObject<HTMLFormElement | null>;
  codigo: string;
  datos: BorradorRequerimiento;
  iniciales: BorradorRequerimiento;
  guardando: boolean;
  nombreDuplicado: boolean;
  onChange: <K extends keyof BorradorRequerimiento>(
    campo: K,
    valor: BorradorRequerimiento[K],
  ) => void;
  onBlur: (campo: keyof BorradorRequerimiento) => void;
  campoConError: (campo: keyof BorradorRequerimiento) => boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
}

export default function FormularioRequerimiento({
  id,
  formRef,
  codigo,
  datos,
  iniciales,
  guardando,
  nombreDuplicado,
  onChange,
  onBlur,
  campoConError,
  onSubmit,
}: FormularioRequerimientoProps) {
  const { estimacion } = useEstimacion();
  const lenguaje = estimacion.analisis.lenguaje;
  const plataformas = opcionesConActual(
    PLATAFORMAS_REQUERIMIENTOS,
    iniciales.plataforma,
  );
  return (
    <form
      id={id}
      ref={formRef}
      className="req-form"
      onSubmit={onSubmit}
      noValidate
    >
      <section className="req-panel-section">
        <h3>Identificación</h3>
        <div className="req-form__identificacion">
          <FormField label="Código">
            <input
              aria-label="Código"
              value={codigo}
              readOnly
              className="req-form__codigo"
            />
          </FormField>
          <FormField
            label="Nombre"
            required
            error={campoConError("nombre")}
            onBlur={() => onBlur("nombre")}
          >
            <input
              aria-label="Nombre"
              aria-required="true"
              aria-invalid={campoConError("nombre") || undefined}
              data-field="nombre"
              value={datos.nombre}
              placeholder="Ej. Gestión de notificaciones"
              maxLength={200}
              disabled={guardando}
              onChange={(event) =>
                onChange("nombre", event.currentTarget.value)
              }
            />
            {nombreDuplicado && (
              <p className="req-form__duplicado" role="status">
                <Icon name="alert" size={13} />
                Ya existe otro requerimiento con el mismo nombre.
              </p>
            )}
          </FormField>
          <div className="req-form__full">
            <FormField
              label="Descripción"
              required
              error={campoConError("descripcion")}
              onBlur={() => onBlur("descripcion")}
            >
              <textarea
                aria-label="Descripción"
                aria-required="true"
                aria-invalid={campoConError("descripcion") || undefined}
                data-field="descripcion"
                value={datos.descripcion}
                placeholder="Describe el comportamiento esperado y los flujos principales..."
                rows={3}
                disabled={guardando}
                onChange={(event) =>
                  onChange("descripcion", event.currentTarget.value)
                }
              />
            </FormField>
          </div>
        </div>
      </section>
      <section className="req-panel-section">
        <h3>Clasificación</h3>
        <div className="req-form__grid">
          <FormField
            label="Compl. código"
            required
            error={campoConError("complejidadCodigo")}
            onBlur={() => onBlur("complejidadCodigo")}
          >
            <select
              aria-label="Compl. código"
              aria-required="true"
              aria-invalid={campoConError("complejidadCodigo") || undefined}
              data-field="complejidadCodigo"
              value={datos.complejidadCodigo ?? ""}
              disabled={guardando}
              onChange={(event) =>
                onChange(
                  "complejidadCodigo",
                  OPCIONES_COMPLEJIDAD.find(
                    (opcion) => opcion.value === event.currentTarget.value,
                  )?.value ?? null,
                )
              }
            >
              <option value="">Seleccionar</option>
              {OPCIONES_COMPLEJIDAD.map((opcion) => (
                <option key={opcion.value} value={opcion.value}>
                  {opcion.label}
                </option>
              ))}
            </select>
          </FormField>
          <FormField
            label="Compl. requerimiento"
            required
            error={campoConError("complejidadRequerimiento")}
            onBlur={() => onBlur("complejidadRequerimiento")}
          >
            <select
              aria-label="Compl. requerimiento"
              aria-required="true"
              aria-invalid={
                campoConError("complejidadRequerimiento") || undefined
              }
              data-field="complejidadRequerimiento"
              value={datos.complejidadRequerimiento ?? ""}
              disabled={guardando}
              onChange={(event) =>
                onChange(
                  "complejidadRequerimiento",
                  OPCIONES_COMPLEJIDAD.find(
                    (opcion) => opcion.value === event.currentTarget.value,
                  )?.value ?? null,
                )
              }
            >
              <option value="">Seleccionar</option>
              {OPCIONES_COMPLEJIDAD.map((opcion) => (
                <option key={opcion.value} value={opcion.value}>
                  {opcion.label}
                </option>
              ))}
            </select>
          </FormField>
          <div className="req-form__full">
            <FormField
              label="Usabilidad"
              required
              error={campoConError("usabilidad")}
              onBlur={() => onBlur("usabilidad")}
            >
              <select
                aria-label="Usabilidad"
                aria-required="true"
                aria-invalid={campoConError("usabilidad") || undefined}
                aria-describedby={id + "-usabilidad-ayuda"}
                data-field="usabilidad"
                value={datos.usabilidad ?? ""}
                disabled={guardando}
                onChange={(event) =>
                  onChange(
                    "usabilidad",
                    USABILIDADES.find(
                      (valor) => String(valor) === event.currentTarget.value,
                    ) ?? null,
                  )
                }
              >
                <option value="">Seleccionar</option>
                {USABILIDADES.map((valor) => (
                  <option key={valor} value={valor}>
                    {valor}
                  </option>
                ))}
              </select>
            </FormField>
            <p className="req-form__ayuda" id={id + "-usabilidad-ayuda"}>
              <Icon name="info" size={12} />
              Usa 2 o 3 si el módulo se usa en varias interfaces.
            </p>
          </div>
        </div>
      </section>
      <section className="req-panel-section">
        <h3>Contexto técnico</h3>
        <div className="req-form__grid">
          <FormField label="Lenguaje de programación">
            <input
              aria-label="Lenguaje de programación"
              value={lenguaje || "Sin definir (completa Análisis)"}
              readOnly
            />
          </FormField>
          <FormField
            label="Plataforma"
            required
            error={campoConError("plataforma")}
            onBlur={() => onBlur("plataforma")}
          >
            <select
              aria-label="Plataforma"
              aria-required="true"
              aria-invalid={campoConError("plataforma") || undefined}
              data-field="plataforma"
              value={datos.plataforma}
              disabled={guardando}
              onChange={(event) =>
                onChange("plataforma", event.currentTarget.value)
              }
            >
              <option value="">Seleccionar plataforma</option>
              {plataformas.map((plataforma) => (
                <option key={plataforma} value={plataforma}>
                  {plataforma}
                </option>
              ))}
            </select>
          </FormField>
        </div>
      </section>
      <section className="req-panel-section">
        <h3>Notas</h3>
        <FormField label="Comentario">
          <textarea
            aria-label="Comentario"
            data-field="comentario"
            value={datos.comentario}
            placeholder="Notas técnicas, dependencias o supuestos (opcional)..."
            rows={2}
            disabled={guardando}
            onChange={(event) =>
              onChange("comentario", event.currentTarget.value)
            }
          />
        </FormField>
      </section>
      <CalculoRequerimiento medidas={previsualizarMedidas(datos, lenguaje)} />
    </form>
  );
}
