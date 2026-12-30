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

import { ON_THE_TABLE, SahandaOpening } from "./opening";
import { SahandaShell } from "./shell";

function SahandaNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-16 z-20 -mx-4 gap-2 bg-background px-4 py-3 md:justify-center"
      linkClassName="rounded-full bg-surface-muted px-5 font-bold text-foreground aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground"
    />
  );
}

function SahandaMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <h2 id={id} className="sr-only">
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

function SahandaSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="pt-12 text-center">
      <Heading
        id={`bolum-${section.id}`}
        className="scroll-mt-40 text-4xl font-extrabold text-primary md:text-6xl"
      >
        <T text={section.name} page={venue.locale} />
      </Heading>
      {section.description ? (
        <p className="text-muted-foreground">
          <T text={section.description} page={venue.locale} />
        </p>
      ) : null}
    </div>
  );
}

/** Small plates: each product is a round plate with its rim; a photographed one is served full. */
function SahandaList({ entries, venue, onOpenItem }: ItemListProps) {
  return (
    <ul className="mt-6 flex flex-wrap justify-center gap-x-3 gap-y-6 md:gap-x-8">
      {entries.map(({ item, status }) => {
        const photo = item.slug === ON_THE_TABLE ? null : item.image;
        return (
          <li key={item.id} className="w-[calc(50%-0.375rem)] max-w-72 md:w-44 lg:w-48">
            <ItemButton
              item={item}
              status={status}
              onOpenItem={onOpenItem}
              className="group flex h-full w-full flex-col items-center text-center!"
            >
              <span className="sahanda-tabak">
                {photo ? (
                  <span className="relative size-full overflow-hidden rounded-full">
                    <FillPhoto
                      image={photo}
                      ratio={[1, 1]}
                      sizes="(min-width: 768px) 190px, 46vw"
                    />
                  </span>
                ) : (
                  <T
                    text={item.name}
                    page={venue.locale}
                    className="font-display px-3 text-center text-xl leading-tight font-bold text-primary md:text-2xl"
                  />
                )}
              </span>
              {photo ? (
                <T
                  text={item.name}
                  page={venue.locale}
                  className="font-display mt-2 text-xl leading-tight font-bold text-primary md:text-2xl"
                />
              ) : null}
              {item.description ? (
                <T
                  text={item.description}
                  page={venue.locale}
                  className="mt-2 text-[0.9375rem] leading-snug text-muted-foreground"
                />
              ) : null}
              <AvailabilityNote status={status} venue={venue} />
              <span className="mt-1 text-lg font-extrabold">
                {item.defaultPrice ? <BasePrice price={item.defaultPrice} /> : null}
              </span>
            </ItemButton>
          </li>
        );
      })}
    </ul>
  );
}

export const sahandaFrame: MenuFrame = { container: "mx-auto max-w-[72rem] px-4", main: "pb-32" };

export const sahandaSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: SahandaShell,
  Opening: SahandaOpening,
  CategoryBar: SahandaNav,
  MenuHeading: SahandaMenuHeading,
  SectionHeader: SahandaSectionHeader,
  ItemList: SahandaList,
};
