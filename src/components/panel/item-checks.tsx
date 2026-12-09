"use client";

import { useState } from "react";

/**
 * A searchable checkbox list of products (D-25 pairings, D-26 a group's products). The search only
 * hides rows: checked products that do not match still go with the form.
 */
export type ItemChoice = { id: string; name: string };

export function ItemChecks({
  name,
  items,
  checked,
}: {
  name: string;
  items: ItemChoice[];
  checked: string[];
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLocaleLowerCase("tr-TR");
  return (
    <>
      <label className="sr-only" htmlFor={`ara-${name}`}>
        Ürün ara
      </label>
      <input
        id={`ara-${name}`}
        type="search"
        placeholder="Ürün ara"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
        }}
        className="min-h-11 rounded-md border border-control-border bg-surface px-3 text-base"
      />
      <ul className="max-h-64 overflow-y-auto rounded-md border border-border">
        {items.map((item) => (
          <li
            key={item.id}
            hidden={Boolean(needle) && !item.name.toLocaleLowerCase("tr-TR").includes(needle)}
          >
            <label className="flex min-h-11 items-center gap-3 px-3 text-sm">
              <input
                type="checkbox"
                name={name}
                value={item.id}
                defaultChecked={checked.includes(item.id)}
                className="size-5 accent-primary"
              />
              {item.name}
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}
