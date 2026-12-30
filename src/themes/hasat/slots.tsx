import { uiText } from "@/platform/i18n/ui";
import { inMonths } from "@/platform/menu/availability";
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

import { HasatOpening } from "./opening";
import { HasatShell } from "./shell";

function HasatNav(props: CategoryBarProps) {
  return (
    <SectionNav
      {...props}
      className="sticky top-14 z-20 -mx-4 mt-8 border-y border-foreground bg-background md:-mx-8 md:px-6"
      linkClassName="px-4 font-display text-lg text-muted-foreground aria-[current=true]:text-foreground aria-[current=true]:underline aria-[current=true]:decoration-2 aria-[current=true]:underline-offset-8"
    />
  );
}

function HasatMenuHeading({ menu, venue, id }: MenuHeadingProps) {
  return (
    <h2 id={id} className="scroll-mt-32 pt-14 text-5xl md:pt-24 md:text-7xl">
      <T text={menu.name} page={venue.locale} />
    </h2>
  );
}

/** Title in the margin, dishes in the wide column (the grid is .kt-bolum in hasat.css). */
function HasatSectionHeader({ section, venue, level }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="hasat-kenar">
      <Heading id={`bolum-${section.id}`} className="scroll-mt-32 text-3xl">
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

/** A dish's own twelve months, when it has a season. */
function Months({ ranges }: { ranges: { from: number; to: number }[] }) {
  return (
    <span aria-hidden="true" className="hasat-aylar">
      {Array.from({ length: 12 }, (_, index) => (
        <i key={index} data-dolu={inMonths(ranges, index + 1) ? "" : undefined} />
      ))}
    </span>
  );
}

function HasatList({ entries, venue, onOpenItem }: ItemListProps) {
  const ui = uiText(venue.locale);
  return (
    <ul className="hasat-liste">
      {entries.map(({ item, status, featured }) => (
        <li key={item.id}>
          <ItemButton
            item={item}
            status={status}
            onOpenItem={onOpenItem}
            className="group grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-6 py-5"
          >
            <span className="flex flex-col gap-1">
              <T
                text={item.name}
                page={venue.locale}
                className="font-display text-2xl leading-tight group-hover:underline md:text-3xl"
              />
              {item.description ? <T text={item.description} page={venue.locale} /> : null}
              {item.ingredients && !featured ? (
                <T
                  text={item.ingredients}
                  page={venue.locale}
                  className="text-sm text-muted-foreground"
                />
              ) : null}
              {item.availability?.seasons ? (
                <span className="mt-1 flex flex-wrap items-center gap-3">
                  <Months ranges={item.availability.seasons} />
                  <AvailabilityNote status={status} venue={venue} />
                </span>
              ) : (
                <AvailabilityNote status={status} venue={venue} />
              )}
            </span>
            <span className="pt-1 text-end">
              {item.defaultPrice ? <BasePrice price={item.defaultPrice} /> : null}
            </span>
            {item.image ? (
              <span className="relative col-span-2 mt-4 block aspect-[16/9]">
                <FillPhoto
                  image={item.image}
                  ratio={[16, 9]}
                  sizes="(min-width: 1280px) 800px, (min-width: 768px) 65vw, 100vw"
                />
              </span>
            ) : null}
            {item.courses.length > 0 ? (
              <span className="hasat-duraklar col-span-2 mt-4 block">
                <span className="sr-only">{ui.featured}</span>
                {item.courses.map((course) => (
                  <span key={course.no} className="hasat-durak">
                    <b className="font-display">{course.no}</b>
                    <span>
                      <T text={course.title} page={venue.locale} className="font-semibold" />
                      {course.description ? (
                        <T
                          text={course.description}
                          page={venue.locale}
                          className="block text-sm text-muted-foreground"
                        />
                      ) : null}
                    </span>
                  </span>
                ))}
              </span>
            ) : null}
          </ItemButton>
        </li>
      ))}
    </ul>
  );
}

export const hasatFrame: MenuFrame = {
  container: "mx-auto max-w-[80rem] px-4 md:px-8",
  main: "pb-32",
};

export const hasatSlots: QuickMenuSlots = {
  ...baseSlots,
  Shell: HasatShell,
  Opening: HasatOpening,
  CategoryBar: HasatNav,
  MenuHeading: HasatMenuHeading,
  SectionHeader: HasatSectionHeader,
  ItemList: HasatList,
};
