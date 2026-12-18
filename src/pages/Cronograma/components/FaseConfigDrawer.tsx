import { useState } from "react";
import Button from "@/components/Button/Button";
import Drawer from "@/components/Drawer/Drawer";
import Switch from "@/components/Switch/Switch";
import ConfirmarCierrePanel from "@/components/Drawer/ConfirmarCierrePanel";
import { DIAS_POR_SEMANA } from "@/config/cronograma";
import type {
  PhaseConfig,
  PhaseSchedule,
} from "@/models/Cronograma/Cronograma";
import { finFase, validarInicio } from "@/utils/cronograma";
import { formatearInicioFin, formatearFtes } from "@/utils/cronogramaFormatos";
import { formatearHoras } from "@/utils/formatosEstimacion";

export default function FaseConfigDrawer({
  fila,
  anterior,
  entradas,
  onClose,
  onSave,
}: {
  fila: PhaseSchedule;
  anterior: PhaseSchedule | undefined;
  entradas: PhaseConfig[];
  onClose: () => void;
  onSave: (entradas: PhaseConfig[]) => Promise<void>;
}) {
  const actual = entradas.find((item) => item.id === fila.id)!;
  const inicial = formatearInicioFin(fila.inicio);
  const [inicio, setInicio] = useState(inicial);
  const [solapamiento, setSolapamiento] = useState(actual.solapamiento);
  const [confirmar, setConfirmar] = useState(false);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const motivo = validarInicio(inicio, solapamiento, anterior);
  const cambiado = Number(inicio) !== Number(inicial);
  const cerrar = () => {
    if (cambiado || solapamiento !== actual.solapamiento) setConfirmar(true);
    else onClose();
  };

  async function guardar() {
    if (motivo || guardando) return;
    setError("");
    const borrador = entradas.map((item) =>
      item.id === fila.id
        ? {
            ...item,
            solapamiento,
            ...(cambiado ? { inicioManual: Number(inicio) } : {}),
          }
        : item,
    );
    setGuardando(true);
    try {
      await onSave(borrador);
      onClose();
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudieron guardar los cambios.",
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <Drawer
        title="Configurar fase del cronograma"
        closeLabel={`Cerrar configuración de ${fila.nombre}`}
        className="cronograma-config-drawer"
        onClose={cerrar}
        closeDisabled={guardando}
        footer={
          <>
            <Button onClick={cerrar} disabled={guardando}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              onClick={() => void guardar()}
              disabled={guardando || Boolean(motivo)}
            >
              Guardar cambios
            </Button>
          </>
        }
      >
        <section className="cronograma-drawer__seccion">
          <h3>FASE SELECCIONADA</h3>
          <label>
            Fase
            <input
              disabled
              value={`${fila.nombre} (${formatearHoras(fila.horas)} asignadas)`}
            />
          </label>
        </section>
        <section className="cronograma-drawer__seccion">
          <h3>DURACIÓN Y SECUENCIACIÓN</h3>
          <label>
            Semana de inicio *
            <input
              type="number"
              min="1"
              step="0.1"
              required
              value={inicio}
              aria-invalid={Boolean(motivo)}
              aria-describedby={motivo ? "error-inicio" : undefined}
              onBlur={() => {
                if (!motivo) setInicio(formatearInicioFin(Number(inicio)));
              }}
              onChange={(event) => setInicio(event.target.value)}
            />
          </label>
          {motivo && (
            <p
              className="cronograma-config__error"
              id="error-inicio"
              role="alert"
            >
              {motivo}
            </p>
          )}
        </section>
        {anterior && (
          <section className="cronograma-config__solapamiento">
            <div>
              <strong>Permitir solapamiento con fase anterior</strong>
              <span>
                {solapamiento
                  ? `Activado · Puede iniciar antes de que finalice ${anterior.nombre}`
                  : `Desactivado · Inicia al finalizar ${anterior.nombre}`}
              </span>
            </div>
            <Switch
              checked={solapamiento}
              onChange={setSolapamiento}
              label="Permitir solapamiento con fase anterior"
            />
          </section>
        )}
        <section className="cronograma-drawer__seccion">
          <h3>IMPACTO EN CAPACIDAD (FTES EN VIVO)</h3>
          <div className="cronograma-drawer__impacto">
            <dl className="cronograma-drawer__lista">
              <div>
                <dt>Equivalente en semanas</dt>
                <dd>
                  {formatearInicioFin(fila.semanas)} semanas{" "}
                  <small>
                    ({fila.dias} días / {DIAS_POR_SEMANA})
                  </small>
                </dd>
              </div>
              <div>
                <dt>Semana de finalización</dt>
                <dd>
                  {motivo
                    ? "—"
                    : `Semana ${formatearInicioFin(finFase(Number(inicio), fila.semanas))}`}
                </dd>
              </div>
              <div className="cronograma-drawer__total">
                <dt>Capacidad total requerida</dt>
                <dd>{formatearFtes(fila.ftes)}</dd>
              </div>
            </dl>
            <p className="cronograma-config__desglose">
              <strong>Desglose principal</strong>
            </p>
            <p className="cronograma-config__desglose-texto">
              {fila.perfiles
                .slice(0, 4)
                .map(
                  (item) =>
                    `${item.rol.nombre}: ${formatearFtes(item.ftes, false)} FTE`,
                )
                .join(" · ") || "Sin perfiles asignados"}
            </p>
          </div>
        </section>
        {error && (
          <p
            id="cronograma-config-error"
            className="cronograma-config__error"
            role="alert"
          >
            {error}
          </p>
        )}
      </Drawer>
      {confirmar && (
        <ConfirmarCierrePanel
          onKeep={() => setConfirmar(false)}
          onDiscard={onClose}
        />
      )}
    </>
  );
}
