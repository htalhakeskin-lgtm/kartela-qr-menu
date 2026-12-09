import type { Metadata } from "next";
import Link from "next/link";

import { NoPermission } from "@/components/panel/no-permission";
import { buttonClass } from "@/components/panel/ui";
import { optionsView } from "@/server/panel/options";
import { requireVenuePage } from "@/server/panel/session";

export const metadata: Metadata = { title: "Seçenekler" };

/** SCR-107: the venue's option groups (milk, size, extra shot…) with their limits and reach. */
export default async function OptionGroupsPage({ params }: { params: Promise<{ mekan: string }> }) {
  const { mekan } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="Seçenekler" />;
  const groups = await optionsView(venue.id);
  const base = `/panel/${venue.slug}/secenekler`;

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Seçenekler</h1>
          <p className="mt-1 text-muted-foreground">
            Süt, boy, ekstra shot gibi gruplar; bir grup birçok üründe kullanılır.
          </p>
        </div>
        <Link href={`${base}/yeni` as never} className={buttonClass("primary")}>
          Yeni grup
        </Link>
      </header>

      {groups.length === 0 ? (
        <div className="mt-6 rounded-lg border border-border bg-surface p-6 text-center">
          <p className="font-medium">Henüz seçenek grubu yok.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            İlk grubu ekleyin; ürünlere bağlayınca ziyaretçi ürün panelinde seçebilir.
          </p>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
          {groups.map((group) => (
            <li key={group.id}>
              <Link
                href={`${base}/${group.id}` as never}
                className="flex min-h-11 flex-col gap-1 p-4 hover:bg-surface-muted md:px-6"
              >
                <span className="font-medium">{group.name.tr}</span>
                <span className="text-sm text-muted-foreground">
                  {group.minSelect > 0
                    ? `Zorunlu, en az ${String(group.minSelect)}`
                    : "İsteğe bağlı"}{" "}
                  · en çok {String(group.maxSelect)} · {String(group.optionCount)} seçenek ·{" "}
                  {String(group.itemCount)} ürün
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
