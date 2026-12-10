import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { NoPermission } from "@/components/panel/no-permission";
import { PanelCard } from "@/components/panel/ui";
import { mediaView } from "@/server/panel/media";
import { requireVenuePage } from "@/server/panel/session";

import { UploadForm } from "./media-forms";

export const metadata: Metadata = { title: "Medya" };

const SOURCE_LABELS: Record<string, string> = {
  upload: "Yüklendi",
  unsplash: "Unsplash",
  pexels: "Pexels",
};

/** SCR-111: the venue's photos as a grid, newest first; an upload form above. */
export default async function MediaPage({ params }: { params: Promise<{ mekan: string }> }) {
  const { mekan } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="Medya" />;
  const { media, uploads } = await mediaView(venue.id);
  const base = `/panel/${venue.slug}/medya`;

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Medya</h1>
        <p className="mt-1 text-muted-foreground">
          Ürünlerde ve hikâyelerde kullanılan fotoğraflar. {String(media.length)} fotoğraf.
        </p>
      </header>

      <div className="mt-6">
        <PanelCard id="yukle" title="Fotoğraf yükle">
          {uploads ? (
            <div className="mt-4">
              <UploadForm venueId={venue.id} slug={venue.slug} />
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              Medya deposu henüz bağlı değil; yükleme kapalı. Var olan fotoğrafların alt metni ve
              odak noktası düzenlenebilir.
            </p>
          )}
        </PanelCard>
      </div>

      {media.length === 0 ? (
        <p className="mt-6 text-muted-foreground">Henüz fotoğraf yok.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {media.map((photo) => (
            <li key={photo.id}>
              <Link
                href={`${base}/${photo.id}` as never}
                className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface"
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-surface-muted">
                  <Image
                    src={photo.url}
                    alt=""
                    width={photo.width}
                    height={photo.height}
                    sizes="(min-width: 1024px) 240px, (min-width: 640px) 33vw, 50vw"
                    quality={60}
                    className="size-full object-cover"
                    style={{ objectPosition: `${String(photo.focalX)}% ${String(photo.focalY)}%` }}
                  />
                </span>
                <span className="flex flex-col gap-0.5 p-3">
                  <span className="line-clamp-2 text-sm font-medium break-words">
                    {photo.alt.tr}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {SOURCE_LABELS[photo.source] ?? photo.source} · {String(photo.width)} ×{" "}
                    {String(photo.height)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
