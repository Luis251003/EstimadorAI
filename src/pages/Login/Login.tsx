import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import Button from "@/components/Button/Button";
import Checkbox from "@/components/Checkbox/Checkbox";
import Icon from "@/components/Icon/Icon";
import {
  correoRecordado,
  DEMO_CREDENTIALS,
  iniciarSesion,
} from "@/services/usuario/authService";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(correoRecordado);
  const [password, setPassword] = useState("");
  const [rememberEmail, setRememberEmail] = useState(() =>
    Boolean(correoRecordado()),
  );
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [credentialsError, setCredentialsError] = useState(false);
  const [storageError, setStorageError] = useState(false);

  const emailIsEmpty = submitted && !email.trim();
  const passwordIsEmpty = submitted && !password;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!email.trim() || !password) {
      setCredentialsError(false);
      return;
    }

    try {
      if (iniciarSesion(email, password, rememberEmail)) {
        navigate("/analisis", { replace: true });
        return;
      }
      setCredentialsError(true);
    } catch {
      setStorageError(true);
      setCredentialsError(false);
    }
  }

  function clearCredentialsError() {
    if (credentialsError) setCredentialsError(false);
    if (storageError) setStorageError(false);
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-card__logo" aria-hidden="true">
          <Icon name="estimate" size={25} />
        </div>
        <header className="login-card__header">
          <h1 id="login-title">Iniciar sesión</h1>
          <p>Accede al sistema de estimación de esfuerzo</p>
        </header>
        <p className="login-card__demo">
          Acceso de demostración: <strong>{DEMO_CREDENTIALS.email}</strong>
          <br />
          Contraseña: <strong>{DEMO_CREDENTIALS.password}</strong>
        </p>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="login-form__field">
            <label htmlFor="login-email">Correo electrónico</label>
            <div
              className={`login-input${emailIsEmpty || credentialsError ? " login-input--error" : ""}`}
            >
              <Icon name="mail" size={18} className="login-input__icon" />
              <input
                autoComplete="email"
                id="login-email"
                name="email"
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearCredentialsError();
                }}
                placeholder="nombre@empresa.com"
                type="email"
                value={email}
                aria-invalid={emailIsEmpty || credentialsError}
                aria-describedby={
                  emailIsEmpty ? "login-email-error" : undefined
                }
              />
            </div>
            {emailIsEmpty && (
              <p className="login-form__field-error" id="login-email-error">
                Ingresa tu correo electrónico
              </p>
            )}
          </div>

          <div className="login-form__field">
            <label htmlFor="login-password">Contraseña</label>
            <div
              className={`login-input${passwordIsEmpty || credentialsError ? " login-input--error" : ""}`}
            >
              <Icon name="lock" size={18} className="login-input__icon" />
              <input
                autoComplete="current-password"
                id="login-password"
                name="password"
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearCredentialsError();
                }}
                placeholder="Ingresa tu contraseña"
                type={showPassword ? "text" : "password"}
                value={password}
                aria-invalid={passwordIsEmpty || credentialsError}
                aria-describedby={
                  passwordIsEmpty ? "login-password-error" : undefined
                }
              />
              <button
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
                aria-pressed={showPassword}
                className="login-input__toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                type="button"
              >
                <Icon name={showPassword ? "eye-off" : "eye"} size={18} />
              </button>
            </div>
            {passwordIsEmpty && (
              <p className="login-form__field-error" id="login-password-error">
                Ingresa tu contraseña
              </p>
            )}
          </div>

          <Checkbox checked={rememberEmail} onChange={setRememberEmail}>
            Recordar mi correo electrónico
          </Checkbox>

          {(credentialsError || storageError) && (
            <p className="login-form__credentials-error" role="alert">
              {storageError
                ? "No se pudo guardar la sesión en este navegador"
                : "Correo o contraseña incorrectos"}
            </p>
          )}
          <Button
            className="login-form__submit"
            type="submit"
            variant="primary"
          >
            Iniciar sesión
          </Button>
        </form>
      </section>
    </main>
  );
}
