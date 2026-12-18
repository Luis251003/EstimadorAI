import type { ReactNode } from "react";
import "@/layouts/PageContainer/PageContainer.css";

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

export default function PageContainer({
  children,
  className = "",
}: PageContainerProps) {
  return (
    <main
      id="main-content"
      className={"page-container " + className}
      tabIndex={-1}
    >
      <div className="page-content">{children}</div>
    </main>
  );
}
