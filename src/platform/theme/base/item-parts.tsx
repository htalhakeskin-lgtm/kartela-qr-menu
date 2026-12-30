import Image from "next/image";
import type { ReactNode } from "react";

import type { AvailabilityStatus } from "../../menu/availability";
import type { ImageView, ItemView, VenueView } from "../../menu/view";
import type { ItemListProps } from "../contract";
import { croppedImage } from "../image-crop";
import { BaseItemCard } from "./item-card";
import { DIMMED } from "./text";

/** The pieces a custom theme builds its product lists from (K-66). */

export function isUnavailable(status: AvailabilityStatus | null): boolean {
  return Boolean(status?.soldOut) || (status?.season ? !status.season.inSeason : false);
}

/** A product as one button that opens its panel; dimmed when it cannot be ordered now. */
export function ItemButton({
  item,
  status,
  onOpenItem,
  className = "",
  children,
}: {
  item: ItemView;
  status: AvailabilityStatus | null;
  onOpenItem: (item: ItemView) => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        onOpenItem(item);
      }}
      className={`text-start ${className} ${isUnavailable(status) ? DIMMED : ""}`}
    >
      {children}
    </button>
  );
}

/** A photo filling its (relative, sized) parent, cut at the CDN to the ratio it is shown in. */
export function FillPhoto({
  image,
  sizes,
  ratio = [4, 3],
  priority = false,
  eager = false,
  className = "",
  quality = 60,
}: {
  image: ImageView;
  sizes: string;
  ratio?: readonly [number, number];
  priority?: boolean;
  eager?: boolean;
  className?: string;
  quality?: number;
}) {
  const { src } = croppedImage(image, ratio, true);
  return (
    <Image
      src={src}
      alt={image.alt.text}
      fill
      sizes={sizes}
      priority={priority}
      {...(eager ? { loading: "eager" as const } : {})}
      quality={quality}
      className={`object-cover ${className}`}
      style={{ objectPosition: `${String(image.focalX)}% ${String(image.focalY)}%` }}
    />
  );
}

/** Plain rows: alcohol in every theme (BR-YSL-004: a price list, never a showcase). */
export function PlainRows({ entries, venue, onOpenItem }: ItemListProps) {
  return (
    <ul className="divide-y divide-border">
      {entries.map(({ item, status }) => (
        <li key={item.id}>
          <BaseItemCard
            item={item}
            variant="satir"
            venue={venue}
            status={status}
            onOpen={() => {
              onOpenItem(item);
            }}
          />
        </li>
      ))}
    </ul>
  );
}

export const isAlcoholList = (entries: ItemListProps["entries"]) =>
  entries.some(({ item }) => item.alcohol !== null);

/** The first story that has a cover: the photo a theme's opening may use. */
export const firstCover = (venue: VenueView): ImageView | null =>
  venue.stories.find((story) => story.cover !== null)?.cover ?? null;
