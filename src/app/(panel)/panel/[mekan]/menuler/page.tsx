import type { Metadata } from "next";
import Link from "next/link";

import { NoPermission } from "@/components/panel/no-permission";
import { buttonClass, PanelCard } from "@/components/panel/ui";
import { getVenue } from "@/platform/tenant/registry";
import { MENU_KIND_LABELS, menuContextChoices, menusView } from "@/server/panel/menus";
import { requireVenuePage } from "@/server/panel/session";

import { MenuForm, MoveButtons } from "./forms";
import { scheduleSummary } from "./summary";

export const metadata: Metadata = { title: "Menüler" };

/** SCR-103: the venue's menus in visitor order, with their windows; a new menu below. */
export default async function MenusPage({ params }: { params: Promise<{ mekan: string }> }) {
  const { mekan } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="Menüler" />;
  const [menus, contexts] = await Promise.all([menusView(venue.id), menuContextChoices(venue.id)]);
  const locales = [...(getVenue(venue.slug)?.locales ?? ["tr"])];

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Menüler</h1>
        <p className="mt-1 text-muted-foreground">
          Ziyaretçi menüleri bu sırayla görür; açık olanlar her zaman öne geçer (saate göre sıra).
        </p>
      </header>

      <ol className="mt-6 flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
        {menus.map((menu) => (
          <li key={menu.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center md:px-6">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{menu.name.tr}</p>
              <p className="text-sm text-muted-foreground">
                {MENU_KIND_LABELS[menu.kind]} · {scheduleSummary(menu.schedule)} ·{" "}
                {String(menu.sections)} bölüm
                {menu.access === "password" ? " · şifreli" : ""}
                {menu.contexts.length > 0
                  ? ` · yalnızca ${String(menu.contexts.length)} QR'da`
                  : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <MoveButtons venueId={venue.id} idName="menuId" id={menu.id} label={menu.name.tr} />
              <Link
                href={`/panel/${venue.slug}/menuler/${menu.id}` as never}
                className={buttonClass("secondary")}
              >
                Düzenle<span className="sr-only">: {menu.name.tr}</span>
              </Link>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6">
        <PanelCard id="yeni-menu" title="Yeni menü">
          <MenuForm
            venueId={venue.id}
            slug={venue.slug}
            locales={locales}
            kinds={Object.entries(MENU_KIND_LABELS)}
            contexts={contexts}
            initial={{
              name: {},
              kind: "all_day",
              days: [],
              windows: [],
              outside: "dim",
              access: "public",
              hasPassword: false,
              contexts: [],
            }}
          />
        </PanelCard>
      </div>
    </>
  );
}
