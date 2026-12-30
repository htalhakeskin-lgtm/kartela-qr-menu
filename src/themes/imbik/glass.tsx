/** A rocks glass filled with the drink's colour; the one drawing of the theme. */
export function Glass({ colour, className }: { colour: string; className: string }) {
  return (
    <svg viewBox="0 0 80 128" className={className} aria-hidden="true">
      <path d="M14 46h52l-5 66H19Z" fill={colour} />
      <path d="M27 54l16-5 6 16-16 5ZM40 76l15-3 3 15-15 3Z" fill="#ffffff" fillOpacity=".45" />
      <path
        d="M8 22h64l-7 98H15Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M50 46 66 6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
