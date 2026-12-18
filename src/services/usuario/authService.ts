export const DEMO_CREDENTIALS = {
  email: "demo@empresa.com",
  password: "EstimadorDemo2026!",
} as const;

const SESSION_KEY = "estimador:auth-session";
const REMEMBERED_EMAIL_KEY = "estimador:remembered-email";

export function iniciarSesion(
  email: string,
  password: string,
  rememberEmail: boolean,
): boolean {
  if (
    email.trim().toLowerCase() !== DEMO_CREDENTIALS.email ||
    password !== DEMO_CREDENTIALS.password
  ) {
    return false;
  }

  if (rememberEmail) {
    localStorage.setItem(REMEMBERED_EMAIL_KEY, DEMO_CREDENTIALS.email);
  } else {
    localStorage.removeItem(REMEMBERED_EMAIL_KEY);
  }
  sessionStorage.setItem(SESSION_KEY, DEMO_CREDENTIALS.email);
  return true;
}

export function sesionActiva(): boolean {
  return sessionStorage.getItem(SESSION_KEY) === DEMO_CREDENTIALS.email;
}

export function cerrarSesion(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

export function correoRecordado(): string {
  return localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? "";
}
