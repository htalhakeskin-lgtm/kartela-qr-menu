import type { Metadata } from "next";
import Link from "next/link";

import { NoPermission } from "@/components/panel/no-permission";
import { buttonClass } from "@/components/panel/ui";
import type { StoryKind } from "@/platform/menu/vocabulary";
import { requireVenuePage } from "@/server/panel/session";
import { storiesView, STORY_KIND_LABELS, STORY_STATUS_LABELS } from "@/server/panel/stories";

import { MoveStory } from "./story-form";

export const metadata: Metadata = { title: "Hikâyeler" };

/** SCR-110: Keşfet's stories in visitor order; a series shows its stop numbers. */
export default async function StoriesPage({ params }: { params: Promise<{ mekan: string }> }) {
  const { mekan } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="Hikâyeler" />;
  const stories = await storiesView(venue.id);
  const base = `/panel/${venue.slug}/hikayeler`;

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Hikâyeler</h1>
          <p className="mt-1 text-muted-foreground">
            Keşfet sayfası bu sırayla gösterir; taslaklar ziyaretçiye görünmez.
          </p>
        </div>
        <Link href={`${base}/yeni` as never} className={buttonClass("primary")}>
          Yeni hikâye
        </Link>
      </header>

      {stories.length === 0 ? (
        <div className="mt-6 rounded-lg border border-border bg-surface p-6 text-center">
          <p className="font-medium">Henüz hikâye yok.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Bir ürünün, tedarikçinin ya da demleme rehberinin hikâyesini yazın; Keşfet&apos;te
            görünür.
          </p>
        </div>
      ) : (
        <ol className="mt-6 flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
          {stories.map((story) => (
            <li
              key={story.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center md:px-6"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium break-words">{story.title.tr}</p>
                <p className="text-sm text-muted-foreground">
                  {STORY_KIND_LABELS[story.kind as StoryKind]}
                  {story.collection
                    ? ` · dizi: ${story.collection}${story.chapterNo ? `, ${String(story.chapterNo)}. durak` : ""}`
                    : ""}
                  {" · "}
                  {STORY_STATUS_LABELS[story.status] ?? story.status}
                  {story.itemCount > 0 ? ` · ${String(story.itemCount)} ürün` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <MoveStory venueId={venue.id} storyId={story.id} label={story.title.tr} />
                <Link href={`${base}/${story.id}` as never} className={buttonClass("secondary")}>
                  Düzenle<span className="sr-only">: {story.title.tr}</span>
                </Link>
              </div>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
