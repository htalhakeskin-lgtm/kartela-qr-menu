import { themeCopy } from "@/platform/i18n/theme-copy";
import { FillPhoto, firstCover } from "@/platform/theme/base/item-parts";
import type { OpeningProps } from "@/platform/theme/contract";

/** The grill across the whole screen, two words over it as large as the screen allows. */
const COPY = {
  tr: {
    words: ["Alev değil", "kor pişirir"],
    lead: "Zırh kıyması, meşe kömürü, ocağın başında on sekiz sandalye.",
  },
  en: {
    words: ["Not flame", "but ember"],
    lead: "Hand-chopped mince, oak charcoal, eighteen chairs around the fire.",
  },
};

export function KivilcimOpening({ venue }: OpeningProps) {
  const copy = themeCopy(COPY, venue.locale);
  const cover = firstCover(venue);
  return (
    <section>
      <div className="relative h-[52svh] min-h-72">
        {cover ? <FillPhoto image={cover} ratio={[4, 3]} sizes="100vw" priority /> : null}
      </div>
      <div className="kivilcim-kor" aria-hidden="true" />
      <div className="mx-auto max-w-[84rem] px-4">
        <p className="kivilcim-soz font-display">
          <span className="block">{copy.words[0]}</span>
          <span className="block text-primary">{copy.words[1]}</span>
        </p>
        <p className="mt-4 max-w-[34rem] text-lg text-muted-foreground">{copy.lead}</p>
      </div>
    </section>
  );
}
