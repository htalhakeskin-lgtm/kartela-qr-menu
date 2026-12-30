import { themeCopy } from "@/platform/i18n/theme-copy";
import { FillPhoto, firstCover } from "@/platform/theme/base/item-parts";
import type { OpeningProps } from "@/platform/theme/contract";

/**
 * Perde's signature: the curtain. The stage photo is behind two curtain halves that part once,
 * when the page opens (transform only; already open under reduced motion).
 */
const COPY = {
  tr: {
    title: ["Yemek", "üç perdede", "oynanır"],
    lead: "Servis zili gongdur; oyundan sonra kulis açılır.",
  },
  en: {
    title: ["Dinner", "in three", "acts"],
    lead: "The service bell is the gong; after the play, backstage opens.",
  },
};

export function PerdeOpening({ venue }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const cover = firstCover(venue);
  return (
    <section>
      <div className="perde-sahne relative overflow-hidden">
        {cover ? (
          <FillPhoto
            image={cover}
            ratio={[3, 2]}
            sizes="(min-width: 768px) 100vw, 160vw"
            priority
          />
        ) : null}
        <span aria-hidden="true" className="perde-kanat perde-sol" />
        <span aria-hidden="true" className="perde-kanat perde-sag" />
        <span aria-hidden="true" className="perde-sacak" />
      </div>
      <div className="mx-auto max-w-[70rem] px-4 pt-8 text-center">
        <p className="font-display text-5xl leading-[1.05] text-primary md:text-8xl">
          {copy.title.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
        <p className="mt-4 text-muted-foreground">{copy.lead}</p>
      </div>
    </section>
  );
}
