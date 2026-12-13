import { SECTIONS, type SectionId } from "./navigation";
import Brand from "./Brand";
import NavIcon from "./NavIcon";

interface MobileHeaderProps {
  active: SectionId;
  onNavigate: (id: SectionId) => void;
}

function MobileHeader({ active, onNavigate }: MobileHeaderProps) {
  return (
    <header className="mobile-header">
      <div className="mobile-header__brand">
        <Brand />
      </div>
      <nav className="mobile-nav" aria-label="Sections">
        {SECTIONS.map((section) => {
          const isActive = section.id === active;
          return (
            <button
              key={section.id}
              type="button"
              className={
                isActive
                  ? "mobile-nav__item mobile-nav__item--active"
                  : "mobile-nav__item"
              }
              aria-current={isActive ? "page" : undefined}
              onClick={() => onNavigate(section.id)}
            >
              <NavIcon name={section.id} size={17} />
              <span>{section.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}

export default MobileHeader;
