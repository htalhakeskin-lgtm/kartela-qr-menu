import Image from "next/image";

import { uiText } from "@/platform/i18n/ui";
import type { ItemView, VenueView } from "@/platform/menu/view";
import { AvailabilityNote, BaseItemCard, DataLine } from "@/platform/theme/base/item-card";
import { localeHome, pageHref, useVenueBase } from "@/platform/theme/base/shell";
import { baseSlots, type QuickMenuSlots } from "@/platform/theme/base/slots";
import { DIMMED, T } from "@/platform/theme/base/text";
import type { ItemCardProps, ListCaptionProps } from "@/platform/theme/contract";
import { croppedImage } from "@/platform/theme/image-crop";

/**
 * Sade look "tezgah" (D-39, K-62): the counter-glass rows of Kepçe. A list row carries the full
 * portion and the half portion in two fixed columns, like the price strip on a lokanta's glass;
 * a caption over the list names the columns. A list with no half portion has no caption, and
 * sade.css hides the empty half column there, so drinks keep one price at the edge.
 *
 * The phone's first screen needs one dominant picture (KURALLAR C); a lokanta with few photos has
 * it in its first Keşfet story, so the look opens the menu with that cover as a link to the story,
 * cut to 4:3 at the CDN (croppedImage) so a portrait original does not travel whole.
 */

export function TezgahShowcase({ venue }: { venue: VenueView }) {
  const base = useVenueBase(venue.slug);
  const ui = uiText(venue.locale);
  const story = venue.stories.find((candidate) => candidate.cover !== null);
  if (!story?.cover) return null;
  const href = `${pageHref(localeHome(base, venue.locale, venue.defaultLocale), "kesfet")}#hikaye-${story.id}`;
  return (
    <a href={href} className="group mt-4 block">
      <Image
        {...croppedImage(story.cover, [4, 3])}
        alt={story.cover.alt.text}
        sizes="(min-width: 1024px) 720px, (min-width: 768px) 688px, 100vw"
        priority
        quality={60}
        className="aspect-[4/3] w-full rounded-md object-cover md:aspect-[16/9]"
        style={{
          objectPosition: `${String(story.cover.focalX)}% ${String(story.cover.focalY)}%`,
        }}
      />
      <span className="flex min-h-11 items-end justify-between gap-4 border-b border-foreground pt-3 pb-3">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-xs font-medium tracking-wide text-accent">{ui.explore}</span>
          <T
            text={story.title}
            page={venue.locale}
            className="text-lg leading-snug font-semibold text-foreground group-hover:underline"
          />
        </span>
        <span aria-hidden="true" className="text-lg rtl:-scale-x-100">
          →
        </span>
      </span>
    </a>
  );
}

function portionPrices(item: ItemView) {
  const half = item.prices.find((price) => price.unit === "half") ?? null;
  const full =
    item.prices.find((price) => price.unit === "portion") ?? item.defaultPrice ?? item.prices[0];
  return { full: full ?? null, half };
}

const COLUMN = "w-16 shrink-0 text-end tabular-nums sm:w-20";

export function TezgahListCaption({ items, venue }: ListCaptionProps) {
  if (!items.some((item) => item.prices.some((price) => price.unit === "half"))) return null;
  const ui = uiText(venue.locale);
  return (
    <div
      aria-hidden="true"
      data-fiyat-sutunlari=""
      className="mt-3 flex justify-end gap-3 border-b border-foreground pb-1 text-xs font-medium tracking-wide text-muted-foreground"
    >
      <span className={COLUMN}>{ui.portionColumns.full}</span>
      <span className={COLUMN}>{ui.portionColumns.half}</span>
    </div>
  );
}

export function TezgahItemCard(props: ItemCardProps) {
  const { item, variant, venue, status, onOpen } = props;
  if (variant !== "satir") return <BaseItemCard {...props} />;
  const ui = uiText(venue.locale);
  const unavailable =
    Boolean(status?.soldOut) || (status?.season ? !status.season.inSeason : false);
  const { full, half } = portionPrices(item);
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex w-full items-start gap-3 py-3 text-start ${unavailable ? DIMMED : ""}`}
    >
      {item.image ? (
        <Image
          src={item.image.src}
          alt={item.image.alt.text}
          width={56}
          height={56}
          sizes="56px"
          className="size-14 shrink-0 rounded-md object-cover"
          style={{
            objectPosition: `${String(item.image.focalX)}% ${String(item.image.focalY)}%`,
          }}
        />
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <T
          text={item.name}
          page={venue.locale}
          className="text-base font-semibold text-foreground"
        />
        {item.description ? (
          <T
            text={item.description}
            page={venue.locale}
            className="line-clamp-2 text-sm leading-snug text-muted-foreground"
          />
        ) : null}
        <DataLine item={item} venue={venue} />
        <AvailabilityNote status={status} venue={venue} />
      </span>
      <span className={`${COLUMN} font-medium text-foreground`} dir="ltr">
        {full ? (
          <>
            <span className="sr-only">{full.label ?? ui.portionColumns.full} </span>
            {full.amount}
          </>
        ) : null}
      </span>
      {half ? (
        <span className={`${COLUMN} text-foreground`} dir="ltr">
          <span className="sr-only">{ui.portionColumns.half} </span>
          {half.amount}
        </span>
      ) : (
        <span aria-hidden="true" className={`sade-yarim-bos ${COLUMN} text-muted-foreground`}>
          –
        </span>
      )}
    </button>
  );
}

export const tezgahSlots: QuickMenuSlots = {
  ...baseSlots,
  ItemCard: TezgahItemCard,
  ListCaption: TezgahListCaption,
};
