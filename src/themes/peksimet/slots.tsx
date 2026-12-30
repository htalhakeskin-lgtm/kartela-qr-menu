import { AvailabilityNote } from "@/platform/theme/base/item-card";
import { FillPhoto, ItemButton } from "@/platform/theme/base/item-parts";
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

import { PeksimetOpening } from "./opening";
import { PeksimetShell } from "./shell";

function PeksimetNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-14 z-20 -mx-4 mt-8 gap-2 bg-background px-4 py-2"
      linkClassName="border-2 border-foreground px-3 aria-[current=true]:bg-foreground aria-[current=true]:text-background"
    />
  );
}

function PeksimetMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <h2 id={id} className="scroll-mt-36 pt-12 text-4xl md:text-6xl">
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

function PeksimetSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 pt-10">
      <Heading id={`bolum-${section.id}`} className="scroll-mt-36 text-2xl md:text-3xl">
        <T text={section.name} page={venue.locale} />
      </Heading>
      {section.description ? (
        <p className="text-sm text-muted-foreground">
          <T text={section.description} page={venue.locale} />
        </p>
      ) : null}
    </div>
  );
}

/** Shelf labels: a card with a punched hole, the price set like a rubber stamp. */
function PeksimetList({ entries, venue, onOpenItem }: ItemListProps) {
  return (
    <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-6">
      {entries.map(({ item, status }) => (
        <li key={item.id} className={item.image ? "row-span-2" : undefined}>
          <ItemButton
            item={item}
            status={status}
            onOpenItem={onOpenItem}
            className="peksimet-etiket group h-full w-full"
          >
            {item.image ? (
              <span className="relative -mx-3 mb-3 block aspect-[4/5]">
                <FillPhoto
                  image={item.image}
                  ratio={[4, 5]}
                  sizes="(min-width: 1152px) 360px, (min-width: 768px) 32vw, 50vw"
                />
              </span>
            ) : null}
            <T
              text={item.name}
              page={venue.locale}
              className="font-display text-lg leading-tight group-hover:text-accent md:text-xl"
            />
            {item.description ? (
              <T
                text={item.description}
                page={venue.locale}
                className="mt-1 text-sm leading-snug"
              />
            ) : null}
            <span className="mt-2">
              <AvailabilityNote status={status} venue={venue} />
            </span>
            <span className="mt-auto flex flex-col pt-3">
              {item.prices.map((price) => (
                <span
                  key={price.id}
                  dir="ltr"
                  className="flex items-baseline justify-between gap-2 border-t border-dashed border-border pt-1"
                >
                  <span className="text-sm">{price.label}</span>
                  <span className="font-display text-xl text-accent">{price.amount}</span>
                </span>
              ))}
            </span>
          </ItemButton>
        </li>
      ))}
    </ul>
  );
}

export const peksimetFrame: MenuFrame = {
  container: "mx-auto max-w-[72rem] px-4",
  main: "pb-32",
};

export const peksimetSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: PeksimetShell,
  Opening: PeksimetOpening,
  CategoryBar: PeksimetNav,
  MenuHeading: PeksimetMenuHeading,
  SectionHeader: PeksimetSectionHeader,
  ItemList: PeksimetList,
};
