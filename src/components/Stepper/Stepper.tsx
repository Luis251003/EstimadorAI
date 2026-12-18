import { useLayoutEffect, useRef } from "react";
import { getStepNumber } from "@/config/steps";
import { Link } from "react-router-dom";
import Icon from "@/components/Icon/Icon";
import { useEstimacion } from "@/hooks/useEstimacion";
import { routeDefinitions } from "@/routes/routeDefinitions";
import { puedeAccederEtapa } from "@/utils/estimacionState";
import "@/components/Stepper/Stepper.css";

export default function Stepper({ pathname }: { pathname: string }) {
  const { estimacion, revisionSesion } = useEstimacion();
  const pasoActivo = useRef<HTMLLIElement>(null);

  useLayoutEffect(() => {
    pasoActivo.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [pathname, revisionSesion]);

  const groups = [...new Set(routeDefinitions.map((step) => step.group))];
  return (
    <nav className="stepper" aria-label="Etapas de la estimación">
      {groups.map((group) => (
        <div className="stepper__group" key={group}>
          <h2>{group}</h2>
          <ol>
            {routeDefinitions
              .filter((step) => step.group === group)
              .map((step) => {
                const index = routeDefinitions.findIndex(
                  (item) => item.id === step.id,
                );
                const complete =
                  estimacion.estadosEtapas[step.id] === "completada";
                const outdated =
                  estimacion.estadosEtapas[step.id] === "desactualizada";
                const active =
                  pathname === step.path ||
                  pathname.startsWith(step.path + "/");
                const allowed = puedeAccederEtapa(estimacion, step.id);
                const previous = routeDefinitions[index - 1];
                const hint = allowed
                  ? undefined
                  : "Completa " +
                    (previous?.label ?? "Análisis") +
                    " para continuar.";
                const content = (
                  <>
                    <span className="stepper__indicator">
                      {!allowed ? (
                        <Icon name="lock" size={14} />
                      ) : active ? (
                        getStepNumber(step.id)
                      ) : outdated ? (
                        <Icon name="alert-circle" size={16} />
                      ) : complete ? (
                        <Icon name="check" size={16} />
                      ) : (
                        getStepNumber(step.id)
                      )}
                    </span>
                    <span className="stepper__copy">
                      <strong>{step.label}</strong>
                      <small>{step.subtitle}</small>
                      {outdated && allowed && (
                        <span className="stepper__outdated">
                          Desactualizado
                        </span>
                      )}
                    </span>
                  </>
                );
                return (
                  <li
                    className={
                      "stepper__item" +
                      (complete && !active && allowed ? " is-complete" : "") +
                      (outdated && !active && allowed ? " is-outdated" : "") +
                      (active ? " is-active" : "") +
                      (!allowed ? " is-locked" : "")
                    }
                    ref={active ? pasoActivo : undefined}
                    key={step.id}
                  >
                    {allowed ? (
                      <Link
                        to={step.path}
                        aria-current={active ? "step" : undefined}
                      >
                        {content}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled
                        title={hint}
                        aria-label={step.label + ". " + hint}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
          </ol>
        </div>
      ))}
    </nav>
  );
}
