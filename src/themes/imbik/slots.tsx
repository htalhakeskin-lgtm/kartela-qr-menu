import { AvailabilityNote } from "@/platform/theme/base/item-card";
import { FillPhoto, isAlcoholList, ItemButton, PlainRows } from "@/platform/theme/base/item-parts";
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

import { Glass } from "./glass";
import { FLAVOUR, ImbikOpening } from "./opening";
import { ImbikShell } from "./shell";

function ImbikNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-15 z-20 mt-10 w-fit max-w-full rounded-full bg-surface"
      linkClassName="rounded-full px-5 text-sm font-medium aria-[current=true]:bg-foreground aria-[current=true]:text-background"
    />
  );
}

function ImbikMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <h2
      id={id}
      className="scroll-mt-32 pt-14 text-4xl font-extrabold tracking-tight md:pt-20 md:text-6xl"
    >
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

function ImbikSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="flex flex-wrap items-baseline gap-x-5 pt-8">
      <Heading id={`bolum-${section.id}`} className="scroll-mt-32 text-2xl font-bold">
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

/** Drinks as sample cards with their glass; the kitchen's plates as a dense two-column table. */
function ImbikList(props: ItemListProps) {
  const { entries, venue, onOpenItem } = props;
  if (isAlcoholList(entries)) return <PlainRows {...props} />;
  const drinks = entries.every(({ item }) => item.kind === "drink");
  return (
    <ul
      className={
        drinks ? "mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" : "mt-3 md:columns-2 md:gap-10"
      }
    >
      {entries.map(({ item, status }) => (
        <li
          key={item.id}
          className={drinks ? undefined : "break-inside-avoid border-b border-border"}
        >
          <ItemButton
            item={item}
            status={status}
            onOpenItem={onOpenItem}
            className={
              drinks
                ? "group flex h-full w-full gap-4 rounded-lg bg-surface p-5 sm:flex-col"
                : "group flex w-full items-center gap-4 py-4"
            }
          >
            {drinks ? (
              <Glass
                colour={FLAVOUR[item.slug]?.colour ?? "#b9a3d4"}
                className="h-28 w-18 shrink-0"
              />
            ) : item.image ? (
              <span className="relative size-20 shrink-0 overflow-hidden rounded-full">
                <FillPhoto image={item.image} ratio={[1, 1]} sizes="80px" quality={70} />
              </span>
            ) : null}
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <T
                text={item.name}
                page={venue.locale}
                className="font-display text-xl leading-tight font-bold group-hover:text-primary"
              />
              {item.description ? (
                <T text={item.description} page={venue.locale} className="text-muted-foreground" />
              ) : null}
              <AvailabilityNote status={status} venue={venue} />
              {drinks && item.defaultPrice ? (
                <span className="mt-auto pt-2">
                  <BasePrice price={item.defaultPrice} />
                </span>
              ) : null}
            </span>
            {!drinks && item.defaultPrice ? <BasePrice price={item.defaultPrice} /> : null}
          </ItemButton>
        </li>
      ))}
    </ul>
  );
}

export const imbikFrame: MenuFrame = {
  container: "mx-auto max-w-[80rem] px-4",
  main: "pb-32",
};

export const imbikSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: ImbikShell,
  Opening: ImbikOpening,
  CategoryBar: ImbikNav,
  MenuHeading: ImbikMenuHeading,
  SectionHeader: ImbikSectionHeader,
  ItemList: ImbikList,
};
