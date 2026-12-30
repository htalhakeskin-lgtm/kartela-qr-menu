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

import { MakamOpening } from "./opening";
import { MakamShell } from "./shell";

function MakamNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-16 z-20 -mx-4 mt-10 gap-1 bg-surface px-4 py-1.5 md:mx-0 md:rounded-full md:px-1.5"
      linkClassName="rounded-full px-4 text-sm font-semibold text-muted-foreground aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground"
    />
  );
}

function MakamMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <h2 id={id} className="scroll-mt-36 pt-14 text-4xl md:text-5xl">
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

/** Sections follow each other like the pieces of a fasıl: the title sits on a stave. */
function MakamSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="pt-12">
      <div className="makam-porte">
        <Heading
          id={`bolum-${section.id}`}
          className="scroll-mt-36 bg-background pe-4 text-4xl text-primary md:text-5xl"
        >
          <T text={section.name} page={venue.locale} />
        </Heading>
      </div>
      {section.description ? (
        <p className="mt-2 text-muted-foreground">
          <T text={section.description} page={venue.locale} />
        </p>
      ) : null}
    </div>
  );
}

function MakamList(props: ItemListProps) {
  const { entries, venue, onOpenItem } = props;
  if (isAlcoholList(entries)) return <PlainRows {...props} />;
  return (
    <ul className="mt-4 md:columns-2 md:gap-12">
      {entries.map(({ item, status }) => (
        <li key={item.id} className="break-inside-avoid border-b border-border">
          <ItemButton
            item={item}
            status={status}
            onOpenItem={onOpenItem}
            className="group flex w-full items-center gap-4 py-4"
          >
            {item.image ? (
              <span className="makam-foto relative shrink-0">
                <FillPhoto image={item.image} ratio={[1, 1]} sizes="112px" quality={70} />
              </span>
            ) : null}
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <T
                text={item.name}
                page={venue.locale}
                className="font-display text-2xl leading-tight group-hover:text-primary"
              />
              {item.description ? (
                <T text={item.description} page={venue.locale} className="text-muted-foreground" />
              ) : null}
              <span className="flex flex-wrap gap-x-5">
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
  );
}

export const makamFrame: MenuFrame = {
  container: "mx-auto max-w-[72rem] px-4",
  main: "pb-32",
};

export const makamSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: MakamShell,
  Opening: MakamOpening,
  CategoryBar: MakamNav,
  MenuHeading: MakamMenuHeading,
  SectionHeader: MakamSectionHeader,
  ItemList: MakamList,
};
