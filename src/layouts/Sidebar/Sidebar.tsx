import Stepper from "@/components/Stepper/Stepper";
import "@/layouts/Sidebar/Sidebar.css";
export default function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="sidebar">
      <Stepper pathname={pathname} />
    </aside>
  );
}
