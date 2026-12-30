import { themeCopy } from "@/platform/i18n/theme-copy";
import { FillPhoto, firstCover } from "@/platform/theme/base/item-parts";
import type { OpeningProps } from "@/platform/theme/contract";

/** The counter at night: one photo to the screen's edges, one sentence set upright beside it. */
const COPY = {
  tr: {
    upright: "on iki tabure, bir bıçak",
    lead: "Balık sabah seçilir, nigiri önünüzde sıkılır.",
  },
  en: {
    upright: "twelve stools, one knife",
    lead: "Fish chosen at dawn, nigiri pressed in front of you.",
  },
};

export function YosunOpening({ venue }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const cover = firstCover(venue);
  return (
    <section className="yosun-acilis">
      <p className="yosun-dikey">{copy.upright}</p>
      <div className="relative min-h-[70svh] flex-1 md:min-h-[80svh]">
        {cover ? (
          <FillPhoto
            image={cover}
            ratio={[4, 5]}
            sizes="(min-width: 768px) 92vw, 125vw"
            quality={65}
            priority
          />
        ) : null}
        <p className="yosun-alt text-lg font-light md:text-2xl">{copy.lead}</p>
      </div>
    </section>
  );
}
