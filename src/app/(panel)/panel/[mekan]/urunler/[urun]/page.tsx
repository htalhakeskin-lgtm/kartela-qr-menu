import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { NoPermission } from "@/components/panel/no-permission";
import { uiText } from "@/platform/i18n/ui";
import { ALLERGENS, DIETS } from "@/platform/menu/vocabulary";
import { getVenue } from "@/platform/tenant/registry";
import { COMPONENT_ROWS, COURSE_ROWS, itemExtrasView } from "@/server/panel/item-extras";
import {
  itemEditView,
  KIND_LABELS,
  PRICE_ROWS,
  STATUS_LABELS,
  UNIT_LABELS,
} from "@/server/panel/items";
import { requireVenuePage } from "@/server/panel/session";

import { ExtrasForm } from "../extras-form";
import { ItemForm, type ItemInitial } from "../item-form";

export const metadata: Metadata = { title: "Ürün" };

/** "240" or "12,50": an amount in kuruş as the price field shows it (no currency sign). */
function amountInput(minor: number): string {
  const lira = Math.trunc(minor / 100);
  const kurus = minor % 100;
  return kurus === 0 ? String(lira) : `${String(lira)},${String(kurus).padStart(2, "0")}`;
}

/** SCR-106: a product's general data, prices, product information and sections; `yeni` adds one. */
export default async function ItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ mekan: string; urun: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { mekan, urun } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="Ürün" />;
  const creating = urun === "yeni";
  const view = await itemEditView(venue.id, creating ? null : urun);
  if (!view) notFound();
  const saved = (await searchParams).kaydedildi === "1";
  const locales = [...(getVenue(venue.slug)?.locales ?? ["tr"])];
  const ui = uiText("tr");
  const item = view.detail?.item;
  const extras = item ? await itemExtrasView(venue.id, item.id) : null;

  const text: Record<string, string> = {};
  for (const locale of locales) {
    text[`ad_${locale}`] = item?.name[locale] ?? "";
    text[`aciklama_${locale}`] = item?.description?.[locale] ?? "";
    text[`bilesen_${locale}`] = item?.ingredients?.[locale] ?? "";
  }
  const initial: ItemInitial = {
    id: item?.id ?? null,
    version: item?.version ?? null,
    text,
    kind: item?.kind ?? "dish",
    status: item?.status ?? "draft",
    allergens: item?.allergens ?? [],
    mayContain: item?.mayContain ?? [],
    diets: item?.diets ?? [],
    spice: item?.spiceLevel ?? 0,
    energy: item?.energyKcal?.toString() ?? "",
    portion: item?.portionG?.toString() ?? "",
    volume: item?.volumeMl?.toString() ?? "",
    prices: (view.detail?.prices ?? []).map((price) => ({
      unit: price.unit,
      label: price.label?.tr ?? "",
      amount: amountInput(price.amountMinor),
      isDefault: price.isDefault,
    })),
    sectionIds: view.detail?.sectionIds ?? [],
  };

  return (
    <>
      <p className="text-sm">
        <Link
          href={`/panel/${venue.slug}/urunler` as never}
          className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
        >
          ← Ürünler
        </Link>
      </p>
      <h1 className="text-2xl font-semibold tracking-tight">
        {creating ? "Yeni ürün" : (item?.name.tr ?? "")}
      </h1>
      {saved ? (
        <p role="status" className="mt-4 rounded-md bg-surface-muted px-4 py-3 text-sm">
          Ürün eklendi. Fotoğrafı ve ilişkileri aşağıdan ekleyebilirsiniz.
        </p>
      ) : null}
      <div className="mt-6">
        <ItemForm
          venueId={venue.id}
          slug={venue.slug}
          locales={locales}
          initial={initial}
          options={{
            kinds: Object.entries(KIND_LABELS),
            statuses: Object.entries(STATUS_LABELS),
            units: Object.entries(UNIT_LABELS),
            allergens: ALLERGENS.map((key) => [key, ui.allergenNames[key]]),
            diets: DIETS.map((key) => [key, ui.dietNames[key]]),
            spice: [...ui.spiceLevels],
            sections: view.sections.map((section) => ({
              id: section.id,
              label: `${section.menuName} · ${section.name}`,
            })),
            rows: Math.max(PRICE_ROWS, initial.prices.length + 1),
          }}
        />
      </div>
      {item && extras?.extras ? (
        <section aria-labelledby="gorsel-iliskiler" className="mt-10">
          <h2 id="gorsel-iliskiler" className="text-xl font-semibold tracking-tight">
            Görsel ve ilişkiler
          </h2>
          <div className="mt-4">
            <ExtrasForm
              venueId={venue.id}
              itemId={item.id}
              kind={item.kind}
              media={extras.media}
              items={extras.items}
              initial={extras.extras}
              componentRows={Math.max(COMPONENT_ROWS, extras.extras.components.length + 1)}
              courseRows={Math.max(COURSE_ROWS, extras.extras.courses.length + 1)}
            />
          </div>
        </section>
      ) : null}
    </>
  );
}
