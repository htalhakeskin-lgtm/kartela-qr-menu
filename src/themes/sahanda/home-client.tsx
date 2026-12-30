"use client";

import { useState } from "react";

/**
 * The egg on the stove (K-68): minutes on a slider, the yolk sets as they pass. The pan is drawn;
 * the words under it say the same, so nothing depends on seeing the colour.
 */
export function EggPan({
  words,
}: {
  words: {
    title: string;
    label: string;
    minutes: string;
    stages: readonly (readonly [name: string, note: string])[];
  };
}) {
  const [minutes, setMinutes] = useState(3);
  const stage = minutes <= 3 ? 0 : minutes <= 5 ? 1 : 2;
  const [name, note] = words.stages[stage] ?? ["", ""];
  const done = (minutes - 2) / 6;
  return (
    <div className="sh-ocak">
      <svg viewBox="0 0 420 300" aria-hidden="true">
        <path d="M296 150h112" className="sh-sap" />
        <circle cx="160" cy="150" r="142" className="sh-bakir" />
        <circle cx="160" cy="150" r="122" className="sh-dip" />
        <path
          d="M74 128c10-50 62-66 104-58 48 8 78 44 72 88-6 42-44 78-94 72-54-6-92-54-82-102Z"
          className="sh-ak"
        />
        {[
          [130, 138],
          [196, 166],
        ].map(([cx, cy]) => (
          <g key={cx}>
            <circle cx={cx} cy={cy} r="30" className="sh-sari" />
            <circle cx={cx} cy={cy} r="30" className="sh-pismis" style={{ opacity: done }} />
            <ellipse
              cx={(cx ?? 0) - 9}
              cy={(cy ?? 0) - 10}
              rx="8"
              ry="5"
              className="sh-parlak"
              style={{ opacity: 1 - done }}
            />
          </g>
        ))}
      </svg>
      <div>
        <h2>{words.title}</h2>
        <label>
          <span>{words.label}</span>
          <input
            type="range"
            min={2}
            max={8}
            value={minutes}
            aria-valuetext={`${String(minutes)} ${words.minutes}: ${name}`}
            onChange={(event) => {
              setMinutes(Number(event.target.value));
            }}
          />
        </label>
        <p className="sh-dakika">
          <strong>{minutes}</strong> {words.minutes}
        </p>
        <p aria-live="polite">
          <b>{name}.</b> {note}
        </p>
      </div>
    </div>
  );
}
