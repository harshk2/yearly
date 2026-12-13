import { SECTIONS, type SectionId } from "./navigation";
import Brand from "./Brand";
import NavIcon from "./NavIcon";

interface SidebarProps {
  active: SectionId;
  onNavigate: (id: SectionId) => void;
}

function Sidebar({ active, onNavigate }: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Primary">
      <div className="sidebar__top">
        <Brand />
      </div>

      <nav className="sidebar__nav" aria-label="Sections">
        {SECTIONS.map((section) => {
          const isActive = section.id === active;
          return (
            <button
              key={section.id}
              type="button"
              className={
                isActive ? "nav-item nav-item--active" : "nav-item"
              }
              aria-current={isActive ? "page" : undefined}
              onClick={() => onNavigate(section.id)}
              title={section.label}
            >
              <span className="nav-item__icon">
                <NavIcon name={section.id} size={20} />
              </span>
              <span className="nav-item__label">{section.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar__foot">
        <p className="sidebar__note">
          One small step at a time is still a step forward.
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
