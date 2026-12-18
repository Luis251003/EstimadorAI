import type { ReactNode } from "react";
import Modal from "@/components/Modal/Modal";
import "@/components/Drawer/Drawer.css";
interface DrawerProps {
  title: ReactNode;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  closeDisabled?: boolean;
  className?: string;
  closeLabel?: string;
}
export default function Drawer({
  title,
  description,
  children,
  footer,
  onClose,
  closeDisabled = false,
  className = "",
  closeLabel = "Cerrar modal",
}: DrawerProps) {
  return (
    <Modal
      title={title}
      {...(description ? { description } : {})}
      footer={footer}
      onClose={onClose}
      closeDisabled={closeDisabled}
      closeLabel={closeLabel}
      className={"modal--drawer " + className}
    >
      {children}
    </Modal>
  );
}
