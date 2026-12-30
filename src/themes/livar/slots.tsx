import { uiText } from "@/platform/i18n/ui";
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

import { LivarOpening } from "./opening";
import { LivarShell } from "./shell";

function LivarNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-14 z-20 -mx-4 gap-1 border-b-4 border-primary bg-background px-4"
      linkClassName="rounded-t-md px-4 font-semibold text-primary aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground"
    />
  );
}

function LivarMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <h2 id={id} className="sr-only">
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

function LivarSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="flex flex-col gap-1 pt-14 md:flex-row md:items-end md:justify-between">
      <Heading
        id={`bolum-${section.id}`}
        className="scroll-mt-32 text-5xl leading-none font-black md:text-7xl"
      >
        <T text={section.name} page={venue.locale} />
      </Heading>
      {section.description ? (
        <p className="text-muted-foreground md:max-w-64 md:text-end">
          <T text={section.description} page={venue.locale} />
        </p>
      ) : null}
    </div>
  );
}

/** A slate-and-chalk price board turned enamel: name and price large, the rest under it. */
function LivarList({ entries, venue, onOpenItem }: ItemListProps) {
  const ui = uiText(venue.locale);
  const photo = entries.find(({ item }) => item.image);
  return (
    <div
      className={`mt-5 ${photo ? "md:grid md:grid-cols-[2fr_3fr] md:items-start md:gap-8" : ""}`}
    >
      {photo?.item.image ? (
        <ItemButton
          item={photo.item}
          status={photo.status}
          onOpenItem={onOpenItem}
          className="group mb-4 block w-full md:sticky md:top-32 md:mb-0"
        >
          <span className="relative block aspect-[4/3] md:aspect-[4/5]">
            <FillPhoto
              image={photo.item.image}
              ratio={[4, 3]}
              sizes="(min-width: 1216px) 640px, (min-width: 768px) 55vw, 100vw"
            />
          </span>
          <span className="livar-etiket livar-etiket-foto">
            <T
              text={photo.item.name}
              page={venue.locale}
              className="font-display text-2xl leading-none font-black"
            />
            {photo.item.defaultPrice ? <BasePrice price={photo.item.defaultPrice} /> : null}
            <AvailabilityNote status={photo.status} venue={venue} />
          </span>
        </ItemButton>
      ) : null}
      <ul className="livar-tahta">
        {entries
          .filter((entry) => entry !== photo)
          .map(({ item, status }) => (
            <li key={item.id}>
              <ItemButton
                item={item}
                status={status}
                onOpenItem={onOpenItem}
                className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 px-4 py-4 hover:bg-surface-muted"
              >
                <T
                  text={item.name}
                  page={venue.locale}
                  className="font-display text-2xl leading-none font-black md:text-3xl"
                />
                {item.defaultPrice ? <BasePrice price={item.defaultPrice} /> : null}
                <span className="col-span-2 mt-1 flex flex-wrap gap-x-3 text-muted-foreground">
                  {item.description ? <T text={item.description} page={venue.locale} /> : null}
                  <AvailabilityNote status={status} venue={venue} />
                </span>
                {item.availability?.seasons ? (
                  <span className="livar-aylar col-span-2" aria-hidden="true">
                    {ui.months.map((month, index) => (
                      <span
                        key={month}
                        data-mevsim={
                          item.availability?.seasons?.some(({ from, to }) =>
                            from <= to
                              ? index + 1 >= from && index + 1 <= to
                              : index + 1 >= from || index + 1 <= to,
                          )
                            ? ""
                            : undefined
                        }
                      >
                        {month.slice(0, 1)}
                      </span>
                    ))}
                  </span>
                ) : null}
              </ItemButton>
            </li>
          ))}
      </ul>
    </div>
  );
}

export const livarFrame: MenuFrame = {
  container: "mx-auto max-w-[76rem] px-4",
  main: "pb-32",
};

export const livarSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: LivarShell,
  Opening: LivarOpening,
  CategoryBar: LivarNav,
  MenuHeading: LivarMenuHeading,
  SectionHeader: LivarSectionHeader,
  ItemList: LivarList,
};
