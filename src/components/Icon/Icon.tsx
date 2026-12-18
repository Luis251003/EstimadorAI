export type IconName =
  | "plus"
  | "upload"
  | "file"
  | "check"
  | "lock"
  | "chevron-down"
  | "chevron-left"
  | "arrow-right"
  | "x"
  | "trash"
  | "copy"
  | "more"
  | "alert"
  | "info"
  | "loader"
  | "search"
  | "folder"
  | "logout"
  | "user"
  | "dashboard"
  | "estimate"
  | "reports"
  | "history"
  | "download"
  | "document"
  | "code"
  | "layers"
  | "target"
  | "shield"
  | "sparkles"
  | "save"
  | "eye"
  | "edit"
  | "ruler"
  | "clock"
  | "circle-x"
  | "alert-circle"
  | "refresh"
  | "checklist"
  | "cloud-upload"
  | "briefcase"
  | "settings"
  | "mail"
  | "eye-off"
  | "minus"
  | "calendar"
  | "users"
  | "trending-up";
// La misma familia de trazos se utiliza en todos los módulos.
interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}
const paths: Record<IconName, string[]> = {
  eye: [
    "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  ],
  edit: ["M3 21l4-1 14-14-3-3L4 17zM15 6l3 3M3 21l1-4 3 3"],
  ruler: ["M3 7h18v10H3zM7 7v4M11 7v3M15 7v4M19 7v3"],
  clock: ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 6v6l4 2"],
  "circle-x": ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M8 8l8 8M8 16l8-8"],
  "alert-circle": ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 7v6m0 4h.01"],
  refresh: ["M21 3v6h-6M3 21v-6h6M20 9a8 8 0 0 0-14-4M4 15a8 8 0 0 0 14 4"],
  save: ["M5 3h12l4 4v14H3V3zM7 3v6h10V3M7 21v-8h10v8"],
  checklist: [
    "M9 5h12M9 12h12M9 19h12m-19-14 2 2 3-4m-5 9 2 2 3-4m-5 9 2 2 3-4",
  ],
  "cloud-upload": [
    "M7 18H6a4 4 0 0 1-1-7.87A7 7 0 0 1 18 8a5 5 0 0 1 1 9.9h-2M12 21V11m-4 4 4-4 4 4",
  ],
  briefcase: ["M3 7h18v14H3zM8 7V3h8v4M3 12l9 3 9-3M12 12v5"],
  settings: [
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M10 2h4l1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3L1 9l2-4 3 1 3-1z",
  ],
  mail: ["M3 5h18v14H3z", "m3 7 9 6 9-6"],
  "eye-off": [
    "m3 3 18 18",
    "M10.6 10.6a2 2 0 0 0 2.8 2.8",
    "M9.9 5.2A10.7 10.7 0 0 1 12 5c6 0 10 7 10 7a16 16 0 0 1-3.1 3.8M6.2 6.2C3.6 7.8 2 12 2 12s4 7 10 7a10 10 0 0 0 4-.8",
  ],
  minus: ["M5 12h14"],
  calendar: ["M3 5h18v16H3zM16 3v4M8 3v4M3 10h18"],
  users: [
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
    "M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8",
    "M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  ],
  "trending-up": ["m22 7-8.5 8.5-5-5L2 17", "M16 7h6v6"],
  plus: ["M12 5v14M5 12h14"],
  upload: ["M12 16V3m-5 5 5-5 5 5", "M4 15v5h16v-5"],
  file: ["M14 3H5v18h14V8z", "M14 3v5h5M8 12h8M8 16h5"],
  check: ["m5 12 4 4L19 6"],
  lock: ["M6 10h12v11H6z", "M8 10V7a4 4 0 0 1 8 0v3M12 14v3"],
  "chevron-down": ["m6 9 6 6 6-6"],
  "chevron-left": ["m14 6-6 6 6 6"],
  "arrow-right": ["M4 12h15m-6-6 6 6-6 6"],
  x: ["m6 6 12 12M6 18 18 6"],
  trash: ["M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"],
  copy: ["M9 8h11v13H9z", "M15 8V3H4v13h5"],
  more: [
    "M5 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2M19 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2",
  ],
  alert: ["m12 3 10 18H2z", "M12 9v5m0 3h.01"],
  info: ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 11v6m0-10h.01"],
  loader: ["M21 12a9 9 0 1 1-9-9"],
  search: ["M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15M16 16l5 5"],
  folder: ["M3 5h6l2 3h10v12H3z"],
  logout: ["M10 3H4v18h6M9 12h12m-5-5 5 5-5 5"],
  user: ["M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21v-2a8 8 0 0 1 16 0v2"],
  dashboard: ["M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"],
  estimate: [
    "M5 3h14v18H5zM8 7h8M8 11h1m3 0h1m3 0h.01M8 15h1m3 0h1m3 0h.01M8 18h1m3 0h1m3 0h.01",
  ],
  reports: ["M5 3h14v18H5zM8 17v-4m4 4V8m4 9v-6"],
  history: ["M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2"],
  download: ["M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"],
  document: ["M14 3H5v18h14V8zM14 3v5h5M8 12h8M8 16h8"],
  code: ["m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"],
  layers: ["m12 2 10 6-10 6L2 8zM2 12l10 6 10-6M2 16l10 6 10-6"],
  target: [
    "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 11v2",
  ],
  shield: ["m12 2 8 3v7c0 5-8 10-8 10S4 17 4 12V5z", "m8 12 3 3 5-6"],
  sparkles: ["m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"],
};
export default function Icon({ name, size = 20, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name].map((d, index) => (
        <path key={index} d={d} />
      ))}
    </svg>
  );
}
