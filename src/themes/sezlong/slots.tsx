import { AvailabilityNote } from "@/platform/theme/base/item-card";
import { FillPhoto, ItemButton } from "@/platform/theme/base/item-parts";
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

import { SezlongOpening } from "./opening";
import { SezlongShell } from "./shell";

function SezlongNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-16 z-20 -mx-4 gap-2 bg-background px-4 py-3"
      linkClassName="rounded-full bg-surface-muted px-5 text-lg font-semibold aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground"
    />
  );
}

function SezlongMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <h2 id={id} className="sr-only">
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

function SezlongSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="pt-8">
      <Heading
        id={`bolum-${section.id}`}
        className="scroll-mt-40 text-4xl leading-none text-primary md:text-6xl"
      >
        <T text={section.name} page={venue.locale} />
      </Heading>
      {section.description ? (
        <p className="mt-2 text-muted-foreground">
          <T text={section.description} page={venue.locale} />
        </p>
      ) : null}
    </div>
  );
}

/** One thumb, wet: photographed products slide sideways as big cards, the rest are wide pills. */
function SezlongList({ entries, venue, onOpenItem }: ItemListProps) {
  const shown = entries.filter(({ item }) => item.image);
  return (
    <div className="mt-4 lg:grid lg:grid-cols-[2fr_3fr] lg:items-start lg:gap-8">
      {shown.length > 0 ? (
        <ul className="sezlong-ray">
          {shown.map(({ item, status }) => (
            <li key={item.id}>
              <ItemButton
                item={item}
                status={status}
                onOpenItem={onOpenItem}
                className="sezlong-kart group block w-full overflow-hidden rounded-xl"
              >
                <span className="relative block aspect-[5/4]">
                  {item.image ? (
                    <FillPhoto
                      image={item.image}
                      ratio={[5, 4]}
                      sizes="(min-width: 1024px) 500px, 92vw"
                    />
                  ) : null}
                </span>
                <span className="flex flex-col gap-1 p-5">
                  <T
                    text={item.name}
                    page={venue.locale}
                    className="font-display text-3xl leading-none"
                  />
                  {item.description ? <T text={item.description} page={venue.locale} /> : null}
                  <span className="flex flex-wrap gap-x-5 pt-1 text-xl font-bold">
                    {item.prices.map((price) => (
                      <BasePrice key={price.id} price={price} />
                    ))}
                  </span>
                  <AvailabilityNote status={status} venue={venue} />
                </span>
              </ItemButton>
            </li>
          ))}
        </ul>
      ) : null}
      <ul className="mt-3 flex flex-col gap-3 lg:mt-0">
        {entries
          .filter(({ item }) => !item.image)
          .map(({ item, status }) => (
            <li key={item.id}>
              <ItemButton
                item={item}
                status={status}
                onOpenItem={onOpenItem}
                className="group flex min-h-20 w-full items-center justify-between gap-4 rounded-xl bg-surface px-5 py-4"
              >
                <span className="flex min-w-0 flex-col">
                  <T
                    text={item.name}
                    page={venue.locale}
                    className="text-xl leading-tight font-bold group-hover:text-primary"
                  />
                  {item.description ? (
                    <T
                      text={item.description}
                      page={venue.locale}
                      className="text-muted-foreground"
                    />
                  ) : null}
                  <AvailabilityNote status={status} venue={venue} />
                </span>
                <span className="shrink-0 text-xl font-bold">
                  {item.defaultPrice ? <BasePrice price={item.defaultPrice} /> : null}
                </span>
              </ItemButton>
            </li>
          ))}
      </ul>
    </div>
  );
}

export const sezlongFrame: MenuFrame = { container: "mx-auto max-w-[80rem] px-4", main: "pb-32" };

export const sezlongSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: SezlongShell,
  Opening: SezlongOpening,
  CategoryBar: SezlongNav,
  MenuHeading: SezlongMenuHeading,
  SectionHeader: SezlongSectionHeader,
  ItemList: SezlongList,
};
