import { AvailabilityNote } from "@/platform/theme/base/item-card";
import { ItemButton } from "@/platform/theme/base/item-parts";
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

import { PerdeOpening } from "./opening";
import { PerdeShell } from "./shell";

function PerdeNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-[4.1rem] z-20 -mx-4 mt-8 border-y border-border bg-background sm:justify-center"
      linkClassName="px-4 text-sm text-muted-foreground aria-[current=true]:text-primary"
    />
  );
}

function PerdeMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <h2 id={id} className="scroll-mt-36 pt-16 text-center text-3xl md:text-4xl">
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

function PerdeSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="perde-ara text-center">
      <Heading
        id={`bolum-${section.id}`}
        className="scroll-mt-36 text-5xl leading-none text-primary md:text-7xl"
      >
        <T text={section.name} page={venue.locale} />
      </Heading>
      {section.description ? (
        <p className="mt-3 text-muted-foreground">
          <T text={section.description} page={venue.locale} />
        </p>
      ) : null}
    </div>
  );
}

/** Billed like a cast: the role on the left, who plays it on the right. */
function PerdeList({ entries, venue, onOpenItem }: ItemListProps) {
  return (
    <ul className="mt-8 flex flex-col">
      {entries.map(({ item, status }) => (
        <li key={item.id}>
          <ItemButton
            item={item}
            status={status}
            onOpenItem={onOpenItem}
            className="group perde-rol w-full py-4"
          >
            <T
              text={item.name}
              page={venue.locale}
              className="font-display text-2xl leading-tight group-hover:text-primary md:text-end md:text-3xl"
            />
            <span aria-hidden="true" className="perde-nokta" />
            <span className="flex flex-col gap-1">
              {item.description ? (
                <T text={item.description} page={venue.locale} className="text-lg leading-snug" />
              ) : null}
              <span className="flex items-baseline gap-4 text-primary">
                {item.defaultPrice ? <BasePrice price={item.defaultPrice} /> : null}
                <AvailabilityNote status={status} venue={venue} />
              </span>
            </span>
          </ItemButton>
        </li>
      ))}
    </ul>
  );
}

export const perdeFrame: MenuFrame = {
  container: "mx-auto max-w-[56rem] px-4",
  main: "pb-32",
};

export const perdeSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: PerdeShell,
  Opening: PerdeOpening,
  CategoryBar: PerdeNav,
  MenuHeading: PerdeMenuHeading,
  SectionHeader: PerdeSectionHeader,
  ItemList: PerdeList,
};
