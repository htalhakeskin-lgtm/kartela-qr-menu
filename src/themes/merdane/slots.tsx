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

import { MerdaneOpening } from "./opening";
import { MerdaneShell } from "./shell";

/** Each section is one face of the box: a framed panel, its title breaking the frame. */
function MerdaneNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-16 z-20 -mx-4 border-b border-primary bg-background md:mx-0 md:justify-center"
      linkClassName="px-4 text-sm text-muted-foreground aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground"
    />
  );
}

function MerdaneMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <h2 id={id} className="scroll-mt-32 pt-12 text-center text-4xl md:pt-20 md:text-6xl">
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

function MerdaneSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="merdane-baslik">
      <Heading id={`bolum-${section.id}`} className="scroll-mt-32 text-2xl md:text-3xl">
        <T text={section.name} page={venue.locale} />
      </Heading>
      {section.description ? (
        <p className="mt-1 text-sm text-muted-foreground">
          <T text={section.description} page={venue.locale} />
        </p>
      ) : null}
    </div>
  );
}

function MerdaneList({ entries, venue, onOpenItem }: ItemListProps) {
  return (
    <ul className="mt-6 gap-x-12 *:mb-7 *:break-inside-avoid md:columns-2">
      {entries.map(({ item, status }) => (
        <li key={item.id} className={item.image ? "md:row-span-2" : undefined}>
          <ItemButton
            item={item}
            status={status}
            onOpenItem={onOpenItem}
            className="group block w-full"
          >
            {item.image ? (
              <span className="merdane-pencere relative mb-4 block">
                <FillPhoto
                  image={item.image}
                  ratio={[1, 1]}
                  sizes="(min-width: 768px) 384px, (min-width: 420px) 384px, 90vw"
                />
              </span>
            ) : null}
            <span className="flex items-baseline gap-2">
              <T
                text={item.name}
                page={venue.locale}
                className="font-display text-xl group-hover:underline md:text-2xl"
              />
              <span aria-hidden="true" className="merdane-noktali" />
              {item.defaultPrice ? <BasePrice price={item.defaultPrice} /> : null}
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

export const merdaneFrame: MenuFrame = {
  container: "mx-auto max-w-[64rem] px-4",
  main: "pb-32",
};

export const merdaneSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: MerdaneShell,
  Opening: MerdaneOpening,
  CategoryBar: MerdaneNav,
  MenuHeading: MerdaneMenuHeading,
  SectionHeader: MerdaneSectionHeader,
  ItemList: MerdaneList,
};
