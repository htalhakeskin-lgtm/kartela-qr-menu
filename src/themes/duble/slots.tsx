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

import { DubleOpening } from "./opening";
import { DubleShell } from "./shell";

function DubleNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-14 z-20 border-y-4 border-primary bg-surface"
      linkClassName="min-w-fit flex-1 justify-center px-5 text-center font-bold aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground"
    />
  );
}

function DubleMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <h2 id={id} className="sr-only">
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

function DubleSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="px-4 pt-12 pb-4">
      <Heading id={`bolum-${section.id}`} className="duble-dev scroll-mt-32">
        <T text={section.name} page={venue.locale} />
      </Heading>
      {section.description ? (
        <p className="mt-2 text-lg">
          <T text={section.description} page={venue.locale} />
        </p>
      ) : null}
    </div>
  );
}

/** Full-width bands like the lit menu over a counter; a photographed product takes two lines. */
function DubleList({ entries, venue, onOpenItem }: ItemListProps) {
  return (
    <ul className="border-t-4 border-primary">
      {entries.map(({ item, status }) => (
        <li key={item.id} className="border-b-4 border-primary">
          <ItemButton
            item={item}
            status={status}
            onOpenItem={onOpenItem}
            className={`duble-satir group w-full ${item.image ? "duble-foto" : ""}`}
          >
            {item.image ? (
              <span className="relative block h-full min-h-40">
                <FillPhoto
                  image={item.image}
                  ratio={[4, 3]}
                  sizes="(min-width: 1024px) 576px, 42vw"
                />
              </span>
            ) : null}
            <span className="flex min-w-0 flex-col justify-center gap-1 px-4 py-4">
              <T
                text={item.name}
                page={venue.locale}
                className="font-display text-xl leading-[1.05] break-words md:text-4xl"
              />
              {item.description ? (
                <T text={item.description} page={venue.locale} className="leading-snug" />
              ) : null}
              <AvailabilityNote status={status} venue={venue} />
              <span className="mt-1 flex flex-wrap gap-x-5 text-lg font-bold md:text-2xl">
                {item.prices.map((price) => (
                  <BasePrice key={price.id} price={price} />
                ))}
              </span>
            </span>
          </ItemButton>
        </li>
      ))}
    </ul>
  );
}

export const dubleFrame: MenuFrame = { container: "mx-auto max-w-[90rem]", main: "pb-32" };

export const dubleSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: DubleShell,
  Opening: DubleOpening,
  CategoryBar: DubleNav,
  MenuHeading: DubleMenuHeading,
  SectionHeader: DubleSectionHeader,
  ItemList: DubleList,
};
