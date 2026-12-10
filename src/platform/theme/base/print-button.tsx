"use client";

/** Opens the browser's print dialog (SCR-012); the cards' layout is in base.css @media print. */
export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        window.print();
      }}
      className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 font-medium text-primary-foreground"
    >
      {label}
    </button>
  );
}
