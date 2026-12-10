import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { NoPermission } from "@/components/panel/no-permission";
import { PanelCard } from "@/components/panel/ui";
import { getVenue } from "@/platform/tenant/registry";
import type { PanelSection } from "@/server/db/tenant";
import { MENU_KIND_LABELS, menuView } from "@/server/panel/menus";
import { requireVenuePage } from "@/server/panel/session";

import { AddSection, MenuForm, MoveButtons, RemoveMenu, SectionEditor } from "../forms";

export const metadata: Metadata = { title: "Menü" };

/** SCR-104: one menu's settings and its sections (two levels), ordered by up / down. */
export default async function MenuPage({
  params,
}: {
  params: Promise<{ mekan: string; menu: string }>;
}) {
  const { mekan, menu: menuId } = await params;
  const { venue, allowed } = await requireVenuePage(mekan, "content.edit");
  if (!allowed) return <NoPermission title="Menü" />;
  const view = await menuView(venue.id, menuId);
  if (!view) notFound();
  const { menu, sections, contexts } = view;
  const locales = [...(getVenue(venue.slug)?.locales ?? ["tr"])];
  const top = sections.filter((section) => !section.parentId);
  const children = (id: string) => sections.filter((section) => section.parentId === id);

  const row = (section: PanelSection, nested: boolean) => (
    <li key={section.id} className={`flex flex-col gap-2 py-3 ${nested ? "ps-6" : ""}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className={nested ? "" : "font-medium"}>{section.name.tr}</p>
          <p className="text-sm text-muted-foreground">{String(section.items)} ürün</p>
        </div>
        <MoveButtons
          venueId={venue.id}
          idName="sectionId"
          id={section.id}
          label={section.name.tr}
          section
        />
      </div>
      <SectionEditor
        venueId={venue.id}
        sectionId={section.id}
        locales={locales}
        name={section.name}
        description={section.description ?? {}}
      />
    </li>
  );

  return (
    <>
      <p className="text-sm">
        <Link
          href={`/panel/${venue.slug}/menuler` as never}
          className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
        >
          ← Menüler
        </Link>
      </p>
      <h1 className="text-2xl font-semibold tracking-tight">{menu.name.tr}</h1>
      <p className="mt-1 text-muted-foreground">{MENU_KIND_LABELS[menu.kind]}</p>

      <div className="mt-6 flex flex-col gap-4">
        <PanelCard
          id="bolumler"
          title="Bölümler"
          description="Ürünleri bölümlere ürün düzenlemesinden eklersiniz."
        >
          {top.length === 0 ? (
            <p className="text-sm text-muted-foreground">Bu menüde henüz bölüm yok.</p>
          ) : (
            <ol className="flex flex-col divide-y divide-border">
              {top.map((section) => (
                <li key={section.id}>
                  <ol>{[row(section, false)]}</ol>
                  {children(section.id).length > 0 ? (
                    <ol className="divide-y divide-border">
                      {children(section.id).map((child) => row(child, true))}
                    </ol>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
          <div className="mt-4 border-t border-border pt-4">
            <AddSection
              venueId={venue.id}
              menuId={menu.id}
              parents={top.map((section) => ({ id: section.id, name: section.name.tr }))}
            />
          </div>
        </PanelCard>

        <PanelCard id="menu-ayarlari" title="Menü ayarları">
          <MenuForm
            venueId={venue.id}
            slug={venue.slug}
            locales={locales}
            kinds={Object.entries(MENU_KIND_LABELS)}
            contexts={contexts}
            initial={{
              id: menu.id,
              version: menu.version,
              name: menu.name,
              kind: menu.kind,
              days: menu.schedule?.days ?? [],
              windows: menu.schedule?.windows ?? [],
              outside: menu.outsideWindow,
              access: menu.access,
              hasPassword: menu.hasPassword,
              contexts: menu.contexts,
            }}
          />
        </PanelCard>

        <PanelCard
          id="menu-sil"
          title="Menüyü sil"
          description="Bölümleriyle birlikte silinir; ürünler kalır."
        >
          <RemoveMenu venueId={venue.id} slug={venue.slug} menuId={menu.id} name={menu.name.tr} />
        </PanelCard>
      </div>
    </>
  );
}
