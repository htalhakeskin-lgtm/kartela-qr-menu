import { formatNumber } from "../../../lib/format";
import { uiText } from "../../i18n/ui";
import { printList } from "../../menu/print-list";
import type { ItemView, VenueView } from "../../menu/view";
import { PrintButton } from "./print-button";
import { PrintDate } from "./print-date";
import { T } from "./text";

/**
 * The printed lists (SCR-010, SCR-011, REQ-029) in the venue's theme, from the menu's own data
 * (BR-YSL-003). "door": the price list at the entrance, names and prices only, A4 in two columns.
 * "table": the list handed to a guest who asks, A5, with allergens and energy (K-24). Both carry
 * the VAT and no-service-charge notes and the date; base.css sets the paper and hides the toolbar.
 */
export type PrintedListKind = "door" | "table";

function Prices({ item }: { item: ItemView }) {
  return (
    <span className="ms-auto text-end tabular-nums">
      {item.prices.map((price, index) => (
        <span key={price.id} className="whitespace-nowrap">
          {index > 0 ? <span className="text-muted-foreground"> · </span> : null}
          {price.label ? <span className="text-muted-foreground">{price.label} </span> : null}
          <span className="font-medium">{price.amount}</span>
        </span>
      ))}
    </span>
  );
}

function TableFacts({ item, venue }: { item: ItemView; venue: VenueView }) {
  const ui = uiText(venue.locale);
  const facts: string[] = [];
  facts.push(
    `${ui.allergens}: ${
      item.allergens.length > 0
        ? item.allergens.map((allergen) => ui.allergenNames[allergen]).join(", ")
        : "—"
    }`,
  );
  if (item.mayContain.length > 0) {
    facts.push(
      `${ui.mayContain}: ${item.mayContain.map((allergen) => ui.allergenNames[allergen]).join(", ")}`,
    );
  }
  if (item.kind === "dish" || item.kind === "drink" || item.kind === "set") {
    facts.push(
      `${ui.energy}: ${item.energyKcal === null ? ui.askStaff : `${formatNumber(item.energyKcal)} kcal`}`,
    );
  }
  return <p className="mt-0.5 text-xs text-muted-foreground">{facts.join(" · ")}</p>;
}

export function PrintedList({ venue, kind }: { venue: VenueView; kind: PrintedListKind }) {
  const ui = uiText(venue.locale);
  const menus = printList(venue);
  const title = kind === "door" ? ui.priceList : ui.tableList;
  return (
    <main
      className={`kt-list kt-list-${kind} mx-auto min-h-dvh max-w-4xl bg-background px-4 py-6 text-foreground sm:px-8`}
    >
      <div className="kt-screen-only mb-6 flex justify-end">
        <PrintButton label={ui.print} />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b border-foreground pb-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight break-words">{venue.name}</h1>
          <p className="text-muted-foreground">{title}</p>
        </div>
        <PrintDate label={ui.listDate} locale={venue.locale} timeZone={venue.timeZone} />
      </div>

      <div className="kt-list-body mt-5">
        {menus.map((menu) => (
          <section key={menu.key} className="kt-list-menu mb-6">
            {menu.title && menus.length > 1 ? (
              <h2 className="mb-2 text-lg font-semibold tracking-tight">
                <T text={menu.title} page={venue.locale} />
              </h2>
            ) : null}
            {menu.sections.map((section) => (
              <div key={section.key} className="kt-list-section mb-4">
                {section.title &&
                !(section.depth === 0 && section.title.text === menu.title?.text) ? (
                  <h3
                    className={
                      section.depth === 0
                        ? "mb-1 text-sm font-semibold tracking-wide uppercase"
                        : "mb-1 text-sm font-medium text-muted-foreground"
                    }
                  >
                    <T text={section.title} page={venue.locale} />
                  </h3>
                ) : null}
                <ul>
                  {section.items.map((item) => (
                    <li
                      key={item.id}
                      className="kt-list-row border-b border-dotted border-border py-1.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <T text={item.name} page={venue.locale} className="min-w-0 break-words" />
                        <Prices item={item} />
                      </div>
                      {kind === "table" ? <TableFacts item={item} venue={venue} /> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </div>

      <footer className="kt-list-notes mt-2 border-t border-foreground pt-3 text-sm">
        <p>{ui.vatIncluded}</p>
        <p>{ui.noServiceCharge}</p>
        {venue.items.some((item) => item.alcohol) ? <p>{ui.alcoholNote}</p> : null}
        {kind === "table" ? (
          <p className="mt-1 text-xs text-muted-foreground">
            {venue.info?.allergenStatement ? (
              <T text={venue.info.allergenStatement} page={venue.locale} />
            ) : (
              ui.allergenStatement
            )}
          </p>
        ) : null}
      </footer>
    </main>
  );
}
