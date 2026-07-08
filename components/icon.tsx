type IconProps = {
  name: string;
  className?: string;
  fill?: boolean;
};

type SvgProps = {
  filled?: boolean;
};

const common = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  strokeWidth: 2
};

const icons: Record<string, (props: SvgProps) => React.ReactNode> = {
  terminal: () => (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m7 9 3 3-3 3" />
      <path d="M12 15h5" />
    </>
  ),
  mail: () => (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  lock: () => (
    <>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <path d="M12 14v2" />
    </>
  ),
  visibility: () => (
    <>
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  login: () => (
    <>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <path d="m10 17 5-5-5-5" />
      <path d="M15 12H3" />
    </>
  ),
  logout: () => (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </>
  ),
  router: () => (
    <>
      <rect x="5" y="11" width="14" height="7" rx="2" fill="currentColor" stroke="none" />
      <path d="M8 15h.01M12 15h.01M16 15h.01" stroke="#081224" strokeWidth="2.5" />
      <path d="M8.5 8.5a5 5 0 0 1 7 0" />
      <path d="M6.5 6.5a8 8 0 0 1 11 0" />
      <path d="M12 11V9" />
    </>
  ),
  radar: () => (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <path d="m12 12 4 3" />
      <path d="M12 7v5" />
    </>
  ),
  alternate_email: () => (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M16 8v5a3 3 0 1 1-2-2.83" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  search: () => <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  manage_search: () => <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /><path d="M8 11h6" /></>,
  menu: () => <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
  add: () => <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  add_box: () => <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M12 8v8" /><path d="M8 12h8" /></>,
  history: () => <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v6h6" /><path d="M12 7v5l3 2" /></>,
  history_toggle_off: () => <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v6h6" /></>,
  star: ({ filled }) => <path fill={filled ? "currentColor" : "none"} d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9L12 3Z" />,
  account_circle: () => <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  person: () => <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  person_add: () => <><circle cx="10" cy="8" r="4" /><path d="M3 21a7 7 0 0 1 14 0" /><path d="M19 8v6" /><path d="M16 11h6" /></>,
  notifications: () => <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  notifications_active: () => <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /><path d="M4 4 2 2" /><path d="m22 2-2 2" /></>,
  settings: () => <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2 3.4-.2-.1a1.7 1.7 0 0 0-2 .2 1.7 1.7 0 0 0-.9 1.5H9.3a1.7 1.7 0 0 0-.9-1.5 1.7 1.7 0 0 0-2-.2l-.2.1-2-3.4.1-.1A1.7 1.7 0 0 0 4.6 15 1.7 1.7 0 0 0 3 13.6V10.4A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1 2-3.4.2.1a1.7 1.7 0 0 0 2-.2A1.7 1.7 0 0 0 9.3 2h5.4a1.7 1.7 0 0 0 .9 1.5 1.7 1.7 0 0 0 2 .2l.2-.1 2 3.4-.1.1A1.7 1.7 0 0 0 19.4 9 1.7 1.7 0 0 0 21 10.4v3.2a1.7 1.7 0 0 0-1.6 1.4Z" /></>,
  settings_suggest: () => icons.settings({}),
  check_circle: () => <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  verified: () => <><path d="m9 12 2 2 4-5" /><circle cx="12" cy="12" r="9" /></>,
  verified_user: () => <><path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-5" /></>,
  analytics: () => <><path d="M4 19V5" /><path d="M4 19h16" /><path d="M8 16v-5" /><path d="M12 16V8" /><path d="M16 16v-7" /></>,
  content_copy: () => <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M4 16V6a2 2 0 0 1 2-2h10" /></>,
  save: () => <><path d="M5 3h12l2 2v16H5V3Z" /><path d="M8 3v6h8" /><path d="M8 21v-7h8v7" /></>,
  picture_as_pdf: () => <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8" /><path d="M8 12h8" /><path d="M8 16h5" /></>,
  download: () => <><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></>,
  edit: () => <><path d="M4 20h4l11-11-4-4L4 16v4Z" /><path d="m13 7 4 4" /></>,
  edit_note: () => <><path d="M4 6h12" /><path d="M4 11h10" /><path d="M4 16h7" /><path d="m14 19 5-5 2 2-5 5h-2v-2Z" /></>,
  badge: () => <><rect x="4" y="5" width="16" height="14" rx="2" /><circle cx="10" cy="11" r="2" /><path d="M14 10h3" /><path d="M14 14h3" /><path d="M7 16a3 3 0 0 1 6 0" /></>,
  bookmark_check: () => <><path d="M6 3h12v18l-6-4-6 4V3Z" /><path d="m9 10 2 2 4-5" /></>,
  chat_bubble: () => <><path d="M21 12a8 8 0 0 1-8 8H5l2-4a8 8 0 1 1 14-4Z" /></>,
  code: () => <><path d="m8 8-4 4 4 4" /><path d="m16 8 4 4-4 4" /><path d="m14 4-4 16" /></>,
  cloud: () => <><path d="M17.5 19H7a5 5 0 1 1 1.1-9.9A7 7 0 0 1 21 12a4 4 0 0 1-3.5 7Z" /></>,
  dns: () => <><rect x="4" y="4" width="16" height="6" rx="1" /><rect x="4" y="14" width="16" height="6" rx="1" /><path d="M8 7h.01M8 17h.01" /></>,
  hub: () => <><circle cx="12" cy="12" r="3" /><path d="M12 3v6" /><path d="M12 15v6" /><path d="M3 12h6" /><path d="M15 12h6" /></>,
  key: () => <><circle cx="7" cy="14" r="4" /><path d="M10 11 21 0" /><path d="M15 6h4v4" /></>,
  lan: () => <><rect x="9" y="3" width="6" height="6" rx="1" /><rect x="3" y="15" width="6" height="6" rx="1" /><rect x="15" y="15" width="6" height="6" rx="1" /><path d="M12 9v3" /><path d="M6 15v-3h12v3" /></>,
  security: () => <><path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6l-7-3Z" /></>,
  send: () => <><path d="M22 2 11 13" /><path d="m22 2-7 20-4-9-9-4 20-7Z" /></>,
  close: () => <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
  panel_left: () => <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></>,
  light_mode: () => <><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" /></>,
  dark_mode: () => <><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3 6.5 6.5 0 0 0 21 12.8Z" /></>,
  photo_camera: () => <><path d="M4 8h4l2-3h4l2 3h4v12H4V8Z" /><circle cx="12" cy="14" r="4" /></>
};

export function Icon({ name, className = "", fill = false }: IconProps) {
  const render = icons[name] || icons.terminal;

  return (
    <span aria-hidden="true" className={`app-icon ${className}`}>
      <svg viewBox="0 0 24 24" {...common}>
        {render({ filled: fill })}
      </svg>
    </span>
  );
}




