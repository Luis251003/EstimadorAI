import { useEffect, useRef } from "react";
import "@/components/Toast/Toast.css";
export default function Toast({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  useEffect(() => {
    if (!message) return;
    const timeout = setTimeout(() => dismiss.current(), 6000);
    return () => clearTimeout(timeout);
  }, [message]);
  return message ? (
    <div className="toast" role="status" aria-live="polite">
      {message}
    </div>
  ) : null;
}
