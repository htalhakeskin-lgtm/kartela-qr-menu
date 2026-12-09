import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { NoPermission } from "@/components/panel/no-permission";
import { PanelCard } from "@/components/panel/ui";
import { getVenue } from "@/platform/tenant/registry";
import { mediaEditView } from "@/server/panel/media";
import { requireVenuePage } from "@/server/panel/session";

import { MediaForm, RemoveMedia } from "../media-forms";

export const metadata: Metadata = { title: "Fotoğraf" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** SCR-111: one photo — alt text per language, focal point, source, where it is used. */
export default async function MediaItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ mekan: string; medya: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { mekan, medya } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="Fotoğraf" />;
  if (!UUID.test(medya)) notFound();
  const view = await mediaEditView(venue.id, medya);
  if (!view) notFound();
  const uploaded = (await searchParams).yuklendi === "1";
  const locales = [...(getVenue(venue.slug)?.locales ?? ["tr"])];
  const { media, usage } = view;

  return (
    <>
      <p className="text-sm">
        <Link
          href={`/panel/${venue.slug}/medya` as never}
          className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
        >
          ← Medya
        </Link>
      </p>
      <h1 className="text-2xl font-semibold tracking-tight break-words">{media.alt.tr}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {media.source === "upload"
          ? "Mekânın yüklediği fotoğraf"
          : `Stok fotoğraf: ${media.photographer ?? media.source}`}{" "}
        · {String(media.width)} × {String(media.height)} piksel ·{" "}
        {usage > 0 ? `${String(usage)} yerde kullanılıyor` : "kullanılmıyor"}
      </p>
      {uploaded ? (
        <p role="status" className="mt-4 rounded-md bg-surface-muted px-4 py-3 text-sm">
          Fotoğraf yüklendi. Odak noktasını ve diğer dillerdeki alt metni şimdi ekleyebilirsiniz.
        </p>
      ) : null}
      <div className="mt-6">
        <MediaForm venueId={venue.id} locales={locales} media={media} />
      </div>
      <div className="mt-10">
        <PanelCard id="sil" title="Fotoğrafı sil">
          <div className="mt-2">
            <RemoveMedia venueId={venue.id} slug={venue.slug} mediaId={media.id} usage={usage} />
          </div>
        </PanelCard>
      </div>
    </>
  );
}
