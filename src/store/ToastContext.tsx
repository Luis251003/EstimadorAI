import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Toast from "@/components/Toast/Toast";
interface ToastValue {
  mostrarToast: (message: string) => void;
}
export const ToastContext = createContext<ToastValue | undefined>(undefined);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState({ message: "", revision: 0 });
  const mostrarToast = useCallback(
    (message: string) =>
      setToast((current) => ({ message, revision: current.revision + 1 })),
    [],
  );
  const value = useMemo(() => ({ mostrarToast }), [mostrarToast]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toast
        key={toast.revision}
        message={toast.message}
        onDismiss={() => setToast((current) => ({ ...current, message: "" }))}
      />
    </ToastContext.Provider>
  );
}
