import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { NoPermission } from "@/components/panel/no-permission";
import { PanelCard } from "@/components/panel/ui";
import { STORY_KINDS } from "@/platform/menu/vocabulary";
import { getVenue } from "@/platform/tenant/registry";
import { requireVenuePage } from "@/server/panel/session";
import { STORY_KIND_LABELS, STORY_STATUS_LABELS, storyEditView } from "@/server/panel/stories";

import { RemoveStory, StoryForm, type StoryInitial } from "../story-form";

export const metadata: Metadata = { title: "Hikâye" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** SCR-110: a story's editor; `yeni` writes a new one. */
export default async function StoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ mekan: string; hikaye: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { mekan, hikaye } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="Hikâye" />;
  const creating = hikaye === "yeni";
  if (!creating && !UUID.test(hikaye)) notFound();
  const view = await storyEditView(venue.id, creating ? null : hikaye);
  if (!creating && !view.detail) notFound();
  const saved = (await searchParams).kaydedildi === "1";
  const locales = [...(getVenue(venue.slug)?.locales ?? ["tr"])];
  const story = view.detail;

  const text: Record<string, string> = {};
  for (const locale of locales) {
    text[`baslik_${locale}`] = story?.title[locale] ?? "";
    text[`ozet_${locale}`] = story?.summary?.[locale] ?? "";
    text[`metin_${locale}`] = story?.bodyMd[locale] ?? "";
  }
  const initial: StoryInitial = {
    id: story?.id,
    version: story?.version,
    kind: story?.kind ?? "item_story",
    status: story?.status ?? "draft",
    collection: story?.collection ?? "",
    chapterNo: story?.chapterNo ? String(story.chapterNo) : "",
    text,
    coverId: story?.coverId ?? null,
    galleryIds: story?.galleryIds ?? [],
    itemIds: story?.itemIds ?? [],
  };
  const title = story?.title.tr ?? "";

  return (
    <>
      <p className="text-sm">
        <Link
          href={`/panel/${venue.slug}/hikayeler` as never}
          className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
        >
          ← Hikâyeler
        </Link>
      </p>
      <h1 className="text-2xl font-semibold tracking-tight break-words">
        {creating ? "Yeni hikâye" : title}
      </h1>
      {saved ? (
        <p role="status" className="mt-4 rounded-md bg-surface-muted px-4 py-3 text-sm">
          Hikâye eklendi.
        </p>
      ) : null}
      <div className="mt-6">
        <StoryForm
          venueId={venue.id}
          slug={venue.slug}
          locales={locales}
          kinds={STORY_KINDS.map((kind) => [kind, STORY_KIND_LABELS[kind]])}
          statuses={Object.entries(STORY_STATUS_LABELS)}
          initial={initial}
          media={view.media}
          products={view.products}
        />
      </div>
      {story ? (
        <div className="mt-10">
          <PanelCard
            id="sil"
            title="Hikâyeyi sil"
            description="Hikâye Keşfet'ten kalkar; ürünler ve fotoğraflar silinmez. Saklamak için durumu Arşivde yapın."
          >
            <RemoveStory venueId={venue.id} slug={venue.slug} storyId={story.id} name={title} />
          </PanelCard>
        </div>
      ) : null}
    </>
  );
}
