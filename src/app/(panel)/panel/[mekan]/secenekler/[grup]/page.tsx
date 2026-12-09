import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { NoPermission } from "@/components/panel/no-permission";
import { PanelCard } from "@/components/panel/ui";
import { uiText } from "@/platform/i18n/ui";
import { ALLERGENS, DIETS } from "@/platform/menu/vocabulary";
import { getVenue } from "@/platform/tenant/registry";
import { MAX_OPTIONS, MAX_RULES, optionGroupView } from "@/server/panel/options";
import { requireVenuePage } from "@/server/panel/session";

import { GroupForm, type GroupInitial, RemoveGroup } from "../group-form";
import { RuleSimulator } from "../simulator";

export const metadata: Metadata = { title: "Seçenek grubu" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Short names of price lines in the simulation (a labelled line shows its label). */
const UNIT_NAMES: Record<string, string> = {
  portion: "Porsiyon",
  size: "Boy",
  half: "Yarım",
  per_100g: "100 g",
  per_kg: "1 kg",
  glass: "Kadeh",
  bottle: "Şişe",
  piece: "Adet",
};

/** "15", "-10" or "2,50": a price delta in kuruş as the field shows it. */
function deltaInput(minor: number): string {
  if (minor === 0) return "";
  const sign = minor < 0 ? "-" : "";
  const abs = Math.abs(minor);
  const kurus = abs % 100;
  const lira = String(Math.trunc(abs / 100));
  return kurus === 0 ? `${sign}${lira}` : `${sign}${lira},${String(kurus).padStart(2, "0")}`;
}

/** SCR-107: one option group — form, rules and the rule simulation; `yeni` adds a group. */
export default async function OptionGroupPage({
  params,
  searchParams,
}: {
  params: Promise<{ mekan: string; grup: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { mekan, grup } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="Seçenek grubu" />;
  const creating = grup === "yeni";
  if (!creating && !UUID.test(grup)) notFound();
  const view = await optionGroupView(venue.id, creating ? null : grup);
  if (!creating && !view.detail) notFound();
  const added = (await searchParams).yeni === "1";
  const locales = [...(getVenue(venue.slug)?.locales ?? ["tr"])];
  const ui = uiText("tr");
  const detail = view.detail;

  const initial: GroupInitial = {
    id: detail?.group.id,
    name: { ...(detail?.group.name ?? {}) },
    min: detail?.group.minSelect ?? 0,
    max: detail?.group.maxSelect ?? 1,
    options: (detail?.options ?? []).map((option) => ({
      id: option.id,
      name: option.name.tr,
      delta: deltaInput(option.priceDeltaMinor),
      allergens: option.allergens,
      diets: option.dietsRemoved,
      isDefault: option.isDefault,
      available: option.available,
    })),
    itemIds: detail?.itemIds ?? [],
    rules: (detail?.rules ?? []).map((rule) => ({
      when: rule.whenOptionId,
      effect: rule.effect,
      target: rule.targetOptionId ? `o:${rule.targetOptionId}` : `g:${rule.targetGroupId ?? ""}`,
      message: rule.message?.tr ?? "",
    })),
  };
  const name = detail?.group.name.tr ?? "";

  return (
    <>
      <p className="text-sm">
        <Link
          href={`/panel/${venue.slug}/secenekler` as never}
          className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
        >
          ← Seçenekler
        </Link>
      </p>
      <h1 className="text-2xl font-semibold tracking-tight">{creating ? "Yeni grup" : name}</h1>
      {added ? (
        <p role="status" className="mt-4 rounded-md bg-surface-muted px-4 py-3 text-sm">
          Grup eklendi. Kuralları ve benzetimi aşağıda bulabilirsiniz.
        </p>
      ) : null}
      <div className="mt-6">
        <GroupForm
          venueId={venue.id}
          slug={venue.slug}
          locales={locales}
          initial={initial}
          products={view.products}
          targets={view.targets}
          allergens={ALLERGENS.map((key) => [key, ui.allergenNames[key]])}
          diets={DIETS.map((key) => [key, ui.dietNames[key]])}
          optionRows={Math.min(MAX_OPTIONS, Math.max(6, initial.options.length + 3))}
          ruleRows={Math.min(MAX_RULES, Math.max(2, initial.rules.length + 1))}
        />
      </div>
      {detail ? (
        <div className="mt-10 flex flex-col gap-6">
          <PanelCard
            id="benzetim"
            title="Kural benzetimi"
            description="Ziyaretçinin ürün panelindeki seçim, kayıtlı kurallarla. Hiçbir şey kaydedilmez."
          >
            <RuleSimulator items={view.simulated} unitNames={UNIT_NAMES} />
          </PanelCard>
          <PanelCard
            id="sil"
            title="Grubu sil"
            description="Grup, seçenekleri ve kuralları silinir; ürünlerden kalkar."
          >
            <RemoveGroup
              venueId={venue.id}
              slug={venue.slug}
              groupId={detail.group.id}
              name={name}
            />
          </PanelCard>
        </div>
      ) : null}
    </>
  );
}
