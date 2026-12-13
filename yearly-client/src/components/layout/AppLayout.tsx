import type { ReactNode } from "react";
import { useEffect } from "react";
import { SECTIONS, type SectionId } from "./navigation";
import Sidebar from "./Sidebar";
import MobileHeader from "./MobileHeader";

interface AppLayoutProps {
  active: SectionId;
  onNavigate: (id: SectionId) => void;
  children: ReactNode;
}

function AppLayout({ active, onNavigate, children }: AppLayoutProps) {
  useEffect(() => {
    const section = SECTIONS.find((s) => s.id === active);
    document.title = section ? `${section.label} · Yearly` : "Yearly";
  }, [active]);

  return (
    <div className="app-shell">
      <Sidebar active={active} onNavigate={onNavigate} />
      <div className="app-main">
        <MobileHeader active={active} onNavigate={onNavigate} />
        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}

export default AppLayout;
