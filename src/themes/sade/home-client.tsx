"use client";

import { useState } from "react";

import { formatMoney } from "@/lib/format";

/**
 * Office lunch sum (K-68): dish × people at the menu's own price. Both controls are named, so they
 * also join the request message (RequestForm).
 */
export function LunchSum({
  dishes,
  words,
}: {
  dishes: { name: string; minor: number }[];
  words: { dish: string; people: string; total: string };
}) {
  const [index, setIndex] = useState(0);
  const [people, setPeople] = useState(12);
  const total = (dishes[index]?.minor ?? 0) * people;
  return (
    <div className="kp-hesap">
      <label>
        <span>{words.dish}</span>
        <select
          name={words.dish}
          onChange={(event) => {
            setIndex(event.target.selectedIndex);
          }}
        >
          {dishes.map(({ name }) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <label>
        <span>{words.people}</span>
        <input
          name={words.people}
          type="number"
          inputMode="numeric"
          min={10}
          max={200}
          required
          value={people || ""}
          onChange={(event) => {
            setPeople(Math.min(200, Math.max(0, Math.trunc(event.target.valueAsNumber || 0))));
          }}
        />
      </label>
      <output aria-live="polite">
        <span>{words.total}</span>
        <bdi dir="ltr">{formatMoney(total, { decimals: "auto" })}</bdi>
      </output>
    </div>
  );
}
