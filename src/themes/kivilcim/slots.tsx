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

import { Grill } from "./grill";
import { KivilcimOpening } from "./opening";
import { KivilcimShell } from "./shell";

function KivilcimNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-14 z-20 mt-8 bg-background px-1"
      linkClassName="px-3 font-display text-xl text-muted-foreground aria-[current=true]:text-primary"
    />
  );
}

function KivilcimMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <h2 id={id} className="sr-only">
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

function KivilcimSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="px-4 pt-14">
      <Heading
        id={`bolum-${section.id}`}
        className="scroll-mt-32 text-6xl leading-[1.12] md:text-8xl"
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

function KivilcimList(props: ItemListProps) {
  const { entries, section, venue, onOpenItem } = props;
  // The first section is what lies on the fire.
  if (section && venue.menus[0]?.sections[0]?.id === section.id) return <Grill {...props} />;
  return (
    <ul className="kivilcim-tas mt-6">
      {entries.map(({ item, status }) => (
        <li key={item.id} className={item.image ? "kivilcim-buyuk" : undefined}>
          <ItemButton
            item={item}
            status={status}
            onOpenItem={onOpenItem}
            className="group flex h-full w-full flex-col bg-surface"
          >
            {item.image ? (
              <span className="relative block aspect-[16/10] w-full">
                <FillPhoto
                  image={item.image}
                  ratio={[16, 10]}
                  sizes="(min-width: 1344px) 896px, (min-width: 768px) 67vw, 100vw"
                />
              </span>
            ) : null}
            <span className="flex flex-1 flex-col justify-end gap-1 p-4">
              <T
                text={item.name}
                page={venue.locale}
                className="font-display text-2xl leading-tight group-hover:text-primary"
              />
              {item.description ? (
                <T text={item.description} page={venue.locale} className="text-muted-foreground" />
              ) : null}
              <AvailabilityNote status={status} venue={venue} />
              <span className="pt-3 text-lg font-bold">
                {item.defaultPrice ? <BasePrice price={item.defaultPrice} /> : null}
              </span>
            </span>
          </ItemButton>
        </li>
      ))}
    </ul>
  );
}

export const kivilcimFrame: MenuFrame = { container: "mx-auto max-w-[84rem]", main: "pb-32" };

export const kivilcimSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: KivilcimShell,
  Opening: KivilcimOpening,
  CategoryBar: KivilcimNav,
  MenuHeading: KivilcimMenuHeading,
  SectionHeader: KivilcimSectionHeader,
  ItemList: KivilcimList,
};
