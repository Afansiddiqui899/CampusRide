const ICONS = {
  home: (
    <>
      <path d="M3 10.8 12 3l9 7.8" />
      <path d="M5.4 9.4V21h13.2V9.4" />
      <path d="M9.6 21v-6h4.8v6" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.6-3.6" />
    </>
  ),
  car: (
    <>
      <path d="M5 16.5V19a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1v-4.2c0-.5.1-.9.4-1.3L6 9.2A2 2 0 0 1 7.7 8.3h8.6a2 2 0 0 1 1.7.9l3.1 4.3c.3.4.4.8.4 1.3V19a1 1 0 0 1-1 1H20a1 1 0 0 1-1-1v-2.5" />
      <path d="M2.5 15h19" />
      <circle cx="6.5" cy="18" r="1.6" />
      <circle cx="17.5" cy="18" r="1.6" />
    </>
  ),
  plus: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  ticket: (
    <>
      <path d="M3 9.5V7a1.5 1.5 0 0 1 1.5-1.5h15A1.5 1.5 0 0 1 21 7v2.5a2.5 2.5 0 0 0 0 5V17a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17v-2.5a2.5 2.5 0 0 0 0-5Z" />
      <path d="M12.5 7.5v2M12.5 13v2M12.5 18v.5" strokeDasharray="0.5 2.5" />
    </>
  ),
  calculator: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2.5" />
      <path d="M8.5 7.5h7" />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20h16" />
      <path d="M7 16v-4M12 16V7M17 16v-6" />
    </>
  ),
  bell: (
    <>
      <path d="M18 9a6 6 0 1 0-12 0c0 5-2 5.8-2 7h16c0-1.2-2-2-2-7Z" />
      <path d="M10 19.5a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.4" r="3.6" />
      <path d="M4.8 20.2a7.4 7.4 0 0 1 14.4 0" />
    </>
  ),
  logout: (
    <>
      <path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14" />
      <path d="M10 8l-4 4 4 4" />
      <path d="M6 12h9.5" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  arrowRight: (
    <>
      <path d="M4.5 12h14" />
      <path d="m13 6.5 5.5 5.5L13 17.5" />
    </>
  ),
  route: (
    <>
      <circle cx="6" cy="6" r="2.2" />
      <circle cx="18" cy="18" r="2.2" />
      <path d="M8.2 6H14a4 4 0 0 1 0 8h-4a4 4 0 0 0 0 8h5.8" strokeDasharray="2.5 3" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5 19 6v5.2c0 4.5-3 7.6-7 9.3-4-1.7-7-4.8-7-9.3V6Z" />
      <path d="m9 11.8 2.2 2.2 4-4.3" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14Z" />
      <path d="M5 19c3.5-3.5 7-7 11-9" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3.5 19.5a5.5 5.5 0 0 1 11 0" />
      <path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8" />
      <path d="M16.8 14.4a5.5 5.5 0 0 1 3.7 5.1" />
    </>
  ),
  star: <path d="m12 3.8 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5.2l3.4 2" />
    </>
  ),
  seat: (
    <>
      <path d="M7 4.8A2 2 0 0 1 9 3h4.8a2 2 0 0 1 2 2V14H7Z" />
      <path d="M7 14h10.5a2 2 0 0 1 2 2v4" />
      <path d="M7 14v6" />
    </>
  ),
  fuel: (
    <>
      <path d="M6 21V5.5A1.5 1.5 0 0 1 7.5 4H13a1.5 1.5 0 0 1 1.5 1.5V21" />
      <path d="M4.5 21h11" />
      <path d="M6 10h8.5" />
      <path d="M14.5 8.5h2.2a2 2 0 0 1 2 2v6.8a1.7 1.7 0 0 0 3.4 0V11l-2.6-2.6" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3v4M12 17v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M3 12h4M17 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" />
    </>
  ),
  eye: (
    <>
      <path d="M2.8 12S6 5.9 12 5.9 21.2 12 21.2 12 18 18.1 12 18.1 2.8 12 2.8 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M4 4l16 16" />
      <path d="M9.9 6.3A9.7 9.7 0 0 1 12 6c6 0 9.2 6 9.2 6a16.6 16.6 0 0 1-2.6 3.3" />
      <path d="M6.1 7.9A16.5 16.5 0 0 0 2.8 12s3.2 6 9.2 6a9.4 9.4 0 0 0 3.2-.5" />
      <path d="M10.3 10.4a2.6 2.6 0 0 0 3.4 3.4" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.2" />
      <path d="m4.5 7 7.5 6 7.5-6" />
    </>
  ),
  phone: (
    <>
      <path d="M7.2 3.8h2.4l1.2 4-1.8 1.3a11.5 11.5 0 0 0 5.9 5.9l1.3-1.8 4 1.2v2.4a1.9 1.9 0 0 1-2.1 1.9C11 18 6 13 4.3 5.9a1.9 1.9 0 0 1 1.9-2.1Z" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.8-5.3-6.8-10.5a6.8 6.8 0 0 1 13.6 0C18.8 15.7 12 21 12 21Z" />
      <circle cx="12" cy="10.2" r="2.4" />
    </>
  ),
  print: (
    <>
      <path d="M7 8V4h10v4" />
      <rect x="4" y="8" width="16" height="8" rx="1.6" />
      <path d="M7 13h10v7H7Z" />
      <path d="M17 11h.01" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20h4.2L20 8.2a2.1 2.1 0 0 0-3-3L5.2 17Z" />
      <path d="m14.5 6.7 2.8 2.8" />
    </>
  ),
  trash: (
    <>
      <path d="M4.5 7h15" />
      <path d="M9.5 7V4.5h5V7" />
      <path d="M6.5 7l.8 13h9.4l.8-13" />
      <path d="M10.2 10.5v6M13.8 10.5v6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.2" />
      <path d="M3.5 9.6h17M8 3.5V6.6M16 3.5V6.6" />
    </>
  ),
  wallet: (
    <>
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a1.5 1.5 0 0 1 1.5 1.5V8" />
      <path d="M4 7.5V18a2 2 0 0 0 2 2h13a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 19 9H4" />
      <path d="M16.5 14h.01" />
    </>
  ),
  alert: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.5v5.2M12 16.4v.1" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 11v5M12 7.8v.1" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <path d="M12 14.5v2" />
    </>
  ),
};

export default function Icon({ name, size = 20, className = '', strokeWidth = 1.8, ...rest }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {ICONS[name] || ICONS.spark}
    </svg>
  );
}
