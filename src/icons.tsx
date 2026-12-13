/** Line icons drawn on a 24 px grid, in the spirit of SF Symbols. */
const PATHS = {
  bookings: "M4 13.5h4.2l1.4 2.5h4.8l1.4-2.5H20M4 13.5l2.1-7.1A2 2 0 0 1 8 5h8a2 2 0 0 1 1.9 1.4l2.1 7.1V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z",
  calendar: "M5 5.5h14a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4",
  packages: "M4 8.5h16v4H4zM5.5 12.5V19a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-6.5M12 8.5V21M12 8.5C10.5 5 7 4.6 7 6.6c0 1.4 2.2 1.9 5 1.9zm0 0c1.5-3.5 5-3.9 5-1.9 0 1.4-2.2 1.9-5 1.9",
  photos: "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8.5 11a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zM21 15.5l-5-5L5.5 20",
  text: "M5 7V5h14v2M12 5v14M9 19h6",
  key: "M8 19.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM11.2 11.8 19.5 3.5M16 7l2.5 2.5M13.8 9.2l2 2",
  external: "M14 4h6v6M20 4l-8.5 8.5M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4",
  signout: "M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10",
  chevron: "M9.5 6l6 6-6 6",
  back: "M15 5.5 8.5 12l6.5 6.5",
  plus: "M12 5v14M5 12h14",
  upload: "M12 16V5M7.5 9.5 12 5l4.5 4.5M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3",
  phone: "M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z",
  chat: "M4.5 19.5 6 15.6A7.5 7.5 0 1 1 9 18.6z",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={`ic${className ? " " + className : ""}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
