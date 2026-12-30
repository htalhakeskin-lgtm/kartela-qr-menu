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

import { KoktenOpening } from "./opening";
import { KoktenShell } from "./shell";

function KoktenNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-14 z-20 bg-background px-2 lg:justify-center"
      linkClassName="rounded-full px-4 font-semibold aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground"
    />
  );
}

function KoktenMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <h2 id={id} className="sr-only">
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

function KoktenSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="pt-12">
      <Heading
        id={`bolum-${section.id}`}
        className="scroll-mt-32 text-[clamp(1.75rem,8vw,4.5rem)] leading-none font-bold tracking-tight"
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

/** Photographed plates large and staggered like leaves on a stem, the rest hang between them. */
function KoktenList({ entries, venue, onOpenItem }: ItemListProps) {
  return (
    <ul className="kokten-sap mt-6">
      {entries.map(({ item, status }) => (
        <li key={item.id}>
          <ItemButton
            item={item}
            status={status}
            onOpenItem={onOpenItem}
            className="group block w-full py-4"
          >
            {item.image ? (
              <span className="kokten-yaprak">
                <FillPhoto
                  image={item.image}
                  ratio={[4, 3]}
                  sizes="(min-width: 1280px) 600px, (min-width: 768px) 47vw, 92vw"
                />
              </span>
            ) : null}
            <span className="flex items-baseline justify-between gap-4">
              <T
                text={item.name}
                page={venue.locale}
                className="font-display text-lg leading-tight font-bold group-hover:underline md:text-xl"
              />
              <span className="shrink-0 text-lg font-bold">
                {item.defaultPrice ? <BasePrice price={item.defaultPrice} /> : null}
              </span>
            </span>
            {item.description ? (
              <T
                text={item.description}
                page={venue.locale}
                className="mt-1 block text-muted-foreground"
              />
            ) : null}
            <AvailabilityNote status={status} venue={venue} />
          </ItemButton>
        </li>
      ))}
    </ul>
  );
}

export const koktenFrame: MenuFrame = { container: "", main: "kokten-toprak pb-32" };

export const koktenSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: KoktenShell,
  Opening: KoktenOpening,
  CategoryBar: KoktenNav,
  MenuHeading: KoktenMenuHeading,
  SectionHeader: KoktenSectionHeader,
  ItemList: KoktenList,
};
