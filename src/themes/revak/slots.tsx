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

import { DoorCard } from "./door-card";
import { RevakOpening } from "./opening";
import { RevakShell } from "./shell";

function RevakNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-16 z-20 -mx-4 mt-8 border-y border-border bg-background px-1 sm:mx-0 sm:justify-center"
      linkClassName="px-4 text-muted-foreground aria-[current=true]:text-primary aria-[current=true]:underline aria-[current=true]:underline-offset-8"
    />
  );
}

function RevakMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <div className="pt-16 text-center">
      <span aria-hidden="true" className="revak-tepelik" />
      <h2
        id={id}
        className="scroll-mt-36 text-5xl leading-none font-semibold text-primary md:text-6xl"
      >
        <T text={menu.name} page={venue.locale} />
      </h2>
    </div>
  );
}

function RevakSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="pt-8 text-center">
      <Heading id={`bolum-${section.id}`} className="scroll-mt-36 text-3xl italic">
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

/** Centred like a printed card; a photographed dish comes under a little arch. */
function RevakList(props: ItemListProps) {
  const { entries, section, venue, onOpenItem } = props;
  const breakfast = venue.menus.find((menu) => menu.kind === "breakfast");
  if (section && breakfast?.sections.some(({ id }) => id === section.id)) {
    return <DoorCard {...props} />;
  }
  return (
    <ul className="mt-5 flex flex-col">
      {entries.map(({ item, status }) => (
        <li key={item.id}>
          <ItemButton
            item={item}
            status={status}
            onOpenItem={onOpenItem}
            className="group flex w-full flex-col items-center py-4 text-center!"
          >
            {item.image ? (
              <span className="revak-kapi">
                <FillPhoto
                  image={item.image}
                  ratio={[4, 5]}
                  sizes="(min-width: 640px) 288px, 66vw"
                />
              </span>
            ) : null}
            <T
              text={item.name}
              page={venue.locale}
              className="font-display text-3xl leading-tight font-semibold group-hover:text-primary"
            />
            {item.description ? (
              <T
                text={item.description}
                page={venue.locale}
                className="max-w-96 text-muted-foreground"
              />
            ) : null}
            <AvailabilityNote status={status} venue={venue} />
            <span className="mt-1">
              {item.defaultPrice ? <BasePrice price={item.defaultPrice} /> : null}
            </span>
          </ItemButton>
        </li>
      ))}
    </ul>
  );
}

export const revakFrame: MenuFrame = { container: "mx-auto max-w-[40rem] px-4", main: "pb-32" };

export const revakSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: RevakShell,
  Opening: RevakOpening,
  CategoryBar: RevakNav,
  MenuHeading: RevakMenuHeading,
  SectionHeader: RevakSectionHeader,
  ItemList: RevakList,
};
