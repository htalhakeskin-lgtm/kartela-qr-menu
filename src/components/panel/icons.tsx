/**
 * The panel's few line icons (24 px grid, 1.75 stroke, currentColor). Decorative: the link or
 * button beside them carries the name.
 */
const PATHS = {
  pano: "M4 13h6V4H4v9Zm10 7h6V11h-6v9ZM4 20h6v-4H4v4Zm10-13h6V4h-6v3Z",
  mekanlar: "M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6",
  hesap: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9a8 8 0 0 1 16 0",
  daha: "M4 6h16M4 12h16M4 18h16",
  cikis: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  dis: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  kapat: "M6 6l12 12M18 6 6 18",
  menuler: "M5 4h14v16H5zM9 8h6M9 12h6M9 16h4",
  urunler: "M4 7h16l-1.5 12h-13zM9 7V5a3 3 0 0 1 6 0v2",
  fiyatlar:
    "M3.5 12.5 11 5h8v8l-7.5 7.5a1.5 1.5 0 0 1-2.1 0l-5.9-5.9a1.5 1.5 0 0 1 0-2.1ZM15.5 8.5h.01",
  secenekler: "M5 5h3v3H5zM5 11h3v3H5zM5 17h3v3H5zM11 6.5h9M11 12.5h9M11 18.5h9",
  hikayeler:
    "M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5V5.5ZM12 6v13.5",
  medya: "M4 5h16v14H4zM4 15l4.5-4.5 4 4 2.5-2.5L20 17M15.5 9.5h.01",
  ceviriler: "M4 5h9M8.5 3v2M6 5c.5 3 2.5 5.5 5 7M11 5c-.5 3-3 6-6 7.5M13 21l4-10 4 10M14.5 17.5h5",
  iceaktar: "M12 3v11M7.5 9.5 12 14l4.5-4.5M4 16v4h16v-4",
  istatistik: "M4 20h16M7 16v-5M12 16V6M17 16v-8",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2zM16 16h2v2h-2z",
  musaitlik: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-3.5-9 2.5 2.5 4.5-5",
  gunun: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  ayarlar: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  ekip: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M21 20a6 6 0 0 0-4-5.6",
  gecmis: "M12 7v5l3 2M3.5 12a8.5 8.5 0 1 0 2.5-6M3 4v4h4",
} as const;

export type PanelIconName = keyof typeof PATHS;

export function PanelIcon({
  name,
  className = "size-5",
}: {
  name: PanelIconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
