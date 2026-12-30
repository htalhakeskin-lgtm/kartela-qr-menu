"use client";

import { useState } from "react";

/**
 * Twelve stools round the counter (K-68): radio buttons drawn as stools, so arrow keys walk along
 * the counter and the choice joins the form's message without any script of its own.
 */
export function SeatPicker({
  words,
}: {
  words: { legend: string; stool: string; field: string; chef: string; notes: string[] };
}) {
  const [seat, setSeat] = useState(6);
  return (
    <fieldset className="ys-tezgah-plan">
      <legend>{words.legend}</legend>
      <span className="ys-usta" aria-hidden="true">
        {words.chef}
      </span>
      <div>
        {Array.from({ length: 12 }, (_, index) => index + 1).map((number) => (
          <label key={number} style={{ "--n": number }}>
            <input
              type="radio"
              name={words.field}
              value={number}
              checked={seat === number}
              onChange={() => {
                setSeat(number);
              }}
              aria-label={`${words.stool} ${String(number)}`}
            />
            <span aria-hidden="true">{number}</span>
          </label>
        ))}
      </div>
      <p aria-live="polite">
        <strong>
          {words.stool} {seat}
        </strong>{" "}
        {words.notes[Math.min(2, Math.floor((seat - 1) / 4))]}
      </p>
    </fieldset>
  );
}
