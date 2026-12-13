import type { ReactNode } from "react";
import type { SectionId } from "./navigation";

type IconName = SectionId | "leaf";

interface NavIconProps {
  name: IconName;
  size?: number;
}

const PATHS: Record<IconName, ReactNode> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  goals: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  tasks: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5.5" />
    </>
  ),
  habits: (
    <>
      <path d="M12 21v-9" />
      <path d="M12 12C12 8.5 9.5 6 5 6c0 3.5 2.5 6 7 6Z" />
      <path d="M12 9c0-3.5 2.5-6 7-6 0 3.5-2.5 6-7 6Z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
    </>
  ),
  notes: (
    <>
      <path d="M5 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
      <path d="M9 3v18" />
      <path d="m12.5 9 4 0" />
      <path d="m12.5 13 4 0" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19C5 10.5 10.5 5 19 5c0 8.5-5.5 14-14 14Z" />
      <path d="M5 19c2.5-5.5 6.5-9.5 11-12" />
    </>
  ),
};

function NavIcon({ name, size = 20 }: NavIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}

export default NavIcon;
