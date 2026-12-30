import { AvailabilityNote } from "@/platform/theme/base/item-card";
import { FillPhoto, ItemButton, PlainRows } from "@/platform/theme/base/item-parts";
import { BasePrice } from "@/platform/theme/base/price";
import { SectionNav } from "@/platform/theme/base/section-nav";
import { baseSlots, type QuickMenuSlots } from "@/platform/theme/base/slots";
import { T } from "@/platform/theme/base/text";
import type {
  CategoryBarProps,
  ItemListProps,
  MenuFrame,
  MenuHeadingProps,
  SectionHeaderProps,
} from "@/platform/theme/contract";

import { YosunOpening } from "./opening";
import { OrderSlip } from "./order-slip";
import { YosunShell } from "./shell";

function YosunNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-14 z-20 gap-6 bg-background px-4 py-1 md:px-8"
      linkClassName="font-light text-muted-foreground aria-[current=true]:text-primary"
    />
  );
}

/** One menu, one counter: its name is for screen readers, the photo already said it. */
function YosunMenuHeading({ menu, venue, id, index }: MenuHeadingProps) {
  return (
    <h2 id={id} className={index === 0 ? "sr-only" : "px-4 pt-16 text-4xl font-extralight md:px-8"}>
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

function YosunSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="yosun-bolum-adi">
      <Heading
        id={`bolum-${section.id}`}
        className="scroll-mt-32 text-5xl font-extralight tracking-tight md:text-7xl"
      >
        <T text={section.name} page={venue.locale} />
      </Heading>
      {section.description ? (
        <p className="mt-2 font-light text-muted-foreground">
          <T text={section.description} page={venue.locale} />
        </p>
      ) : null}
    </div>
  );
}

function YosunList(props: ItemListProps) {
  const { entries, venue, onOpenItem } = props;
  // Sold by the piece: the order slip.
  if (entries.length > 1 && entries.every(({ item }) => item.defaultPrice?.unit === "piece"))
    return <OrderSlip {...props} />;
  const lead = entries.find(({ item, featured }) => featured && item.image);
  const rest = entries.filter((entry) => entry !== lead);
  const cards = rest.some(({ item }) => item.image);
  return (
    <div className="mt-6">
      {lead?.item.image ? (
        <ItemButton
          item={lead.item}
          status={lead.status}
          onOpenItem={onOpenItem}
          className="group block w-full"
        >
          <span className="relative block aspect-[4/3] md:aspect-[16/9]">
            <FillPhoto
              image={lead.item.image}
              ratio={[4, 3]}
              sizes="(min-width: 1152px) 1088px, 100vw"
            />
          </span>
          <span className="mt-4 flex items-baseline justify-between gap-6">
            <T
              text={lead.item.name}
              page={venue.locale}
              className="text-2xl font-light group-hover:underline"
            />
            {lead.item.defaultPrice ? <BasePrice price={lead.item.defaultPrice} /> : null}
          </span>
          {lead.item.description ? (
            <T
              text={lead.item.description}
              page={venue.locale}
              className="mt-1 block font-light text-muted-foreground"
            />
          ) : null}
        </ItemButton>
      ) : null}
      {rest.length === 0 ? null : cards ? (
        <ul className="yosun-ray kt-scroll-x">
          {rest.map(({ item, status }) => (
            <li key={item.id}>
              <ItemButton
                item={item}
                status={status}
                onOpenItem={onOpenItem}
                className="flex h-full w-full flex-col bg-surface"
              >
                <span
                  className="yosun-kesit relative block aspect-[4/5] w-full"
                  aria-hidden={!item.image}
                >
                  {item.image ? (
                    <FillPhoto image={item.image} ratio={[4, 5]} sizes="288px" />
                  ) : (
                    <span className="yosun-rulo" />
                  )}
                </span>
                <span className="flex flex-1 flex-col gap-1 p-4">
                  <T text={item.name} page={venue.locale} className="text-lg" />
                  {item.description ? (
                    <T
                      text={item.description}
                      page={venue.locale}
                      className="text-sm font-light text-muted-foreground"
                    />
                  ) : null}
                  <AvailabilityNote status={status} venue={venue} />
                  <span className="mt-auto flex flex-col pt-3">
                    {item.prices.map((price) => (
                      <BasePrice key={price.id} price={price} />
                    ))}
                  </span>
                </span>
              </ItemButton>
            </li>
          ))}
        </ul>
      ) : (
        <PlainRows {...props} entries={rest} />
      )}
    </div>
  );
}

export const yosunFrame: MenuFrame = { container: "", main: "mx-auto max-w-[72rem] pb-32" };

export const yosunSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: YosunShell,
  Opening: YosunOpening,
  CategoryBar: YosunNav,
  MenuHeading: YosunMenuHeading,
  SectionHeader: YosunSectionHeader,
  ItemList: YosunList,
};
