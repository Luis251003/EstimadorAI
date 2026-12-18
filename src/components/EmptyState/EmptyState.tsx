import type { ReactNode } from "react";
import "@/components/EmptyState/EmptyState.css";
export default function EmptyState({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state" role="status">
      <p>{title}</p>
      {action}
    </div>
  );
}
