"use client";

import {
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";

import { uiText } from "../../i18n/ui";
import { availabilityStatus, businessDate, dailyEntries } from "../../menu/availability";
import { activeFilterCount, matchFilters } from "../../menu/filters";
import {
  useActiveMenus,
  useMenuFilters,
  useMenuSearch,
  useNow,
  usePicks,
  useVenueContext,
} from "../../menu/hooks";
import type { MenuStatus } from "../../menu/schedule";
import { useMenuStats } from "../../menu/stats";
import type { ItemView, MenuView, SectionView, VenueView } from "../../menu/view";
import { isLockedMenu, itemIndex, menuVisibleIn } from "../../menu/view";
import type { ItemCardVariant, MenuFrame, QuickLayout } from "../contract";
import { preloadSlots } from "../lazy-slot";
import { Sheet } from "./sheet";
import { localeHome, pageHref, useVenueBase } from "./shell";
import { SiteFooter } from "./site-footer";
import { type QuickMenuSlots } from "./slots";
import { DIMMED, T } from "./text";

/**
 * The quick menu (SCR-001, D-09): the page every theme renders with its slots. Static HTML first
 * (every menu, section and product is in the server render); after hydration the clock orders the
 * menus, sold-out products move to the end of their section, filters and search narrow the list.
 */

const ITEM_HASH = "#urun-";

function subscribeHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  window.addEventListener("popstate", listener);
  return () => {
    window.removeEventListener("hashchange", listener);
    window.removeEventListener("popstate", listener);
  };
}

/** The product whose sheet is open, from the address: #urun-{slug} links straight to it. */
function useOpenItemSlug(): string | null {
  return useSyncExternalStore(
    subscribeHash,
    () =>
      window.location.hash.startsWith(ITEM_HASH)
        ? decodeURIComponent(window.location.hash.slice(ITEM_HASH.length))
        : null,
    () => null,
  );
}

/** SCR-004: Seçtiklerim has an address of its own (#sectiklerim): shareable on the table, back closes it. */
const PICKS_HASH = "#sectiklerim";

function usePicksOpen(): boolean {
  return useSyncExternalStore(
    subscribeHash,
    () => window.location.hash === PICKS_HASH,
    () => false,
  );
}

function setHash(hash: string | null, mode: "push" | "replace") {
  const url = hash ?? window.location.pathname + window.location.search;
  if (mode === "push") window.history.pushState(window.history.state, "", url);
  else window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

function useLayout(fallback: QuickLayout): QuickLayout {
  const param = useSyncExternalStore(
    () => () => undefined,
    () => new URLSearchParams(window.location.search).get("yerlesim"),
    () => null,
  );
  return param === "liste" || param === "kart" || param === "izgara" ? param : fallback;
}

type Panel = "search" | "filter" | null;

/** Line icons (1.5 px stroke, plan §11.6), drawn here: four icons are not worth a dependency. */
const ICONS = {
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4",
  filter: "M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6",
  picks: "M7 4h10v16l-5-3-5 3V4Z",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-11v6m0-9v.01",
} as const;

function Icon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

/**
 * Fetches the lazy sheets' code once the page is up: on the first touch, key or scroll, or two
 * seconds after hydration, whichever comes first. Late enough not to compete with the first
 * paint, early enough that the first tap rarely waits.
 */
function usePreloadedSheets(slots: QuickMenuSlots) {
  useEffect(() => {
    const sheets = [
      slots.ItemSheet,
      slots.OptionPicker,
      slots.ItemFacts,
      slots.Picks,
      slots.FilterPanel,
    ];
    let done = false;
    const preload = () => {
      if (done) return;
      done = true;
      preloadSlots(sheets);
    };
    const events = ["pointerdown", "keydown", "scroll"] as const;
    for (const event of events)
      window.addEventListener(event, preload, { once: true, passive: true });
    const timer = window.setTimeout(preload, 2000);
    return () => {
      window.clearTimeout(timer);
      for (const event of events) window.removeEventListener(event, preload);
    };
  }, [slots]);
}

/** Phone: one column; desktop (plan §11.4): a 240 px sticky index left of a 720 px menu. */
const BASE_FRAME: MenuFrame = {
  container:
    "mx-auto max-w-[45rem] px-4 lg:grid lg:max-w-[64rem] lg:grid-cols-[15rem_minmax(0,45rem)] lg:gap-12",
  main: "pb-32",
};

export function QuickMenu({
  venue,
  slots,
  frame = BASE_FRAME,
  layout: defaultLayout = "liste",
  photoTransition,
  lead,
}: {
  venue: VenueView;
  slots: QuickMenuSlots;
  /** A custom theme's own skeleton (K-66). */
  frame?: MenuFrame;
  /** Above the menus: the password page's way back (SCR-006). */
  lead?: ReactNode;
  layout?: QuickLayout;
  /**
   * A theme's shared-element name for the product photo (K-28): the tapped row's thumbnail
   * (data-urun-gorseli="{slug}") grows into the panel's photo through a view transition.
   */
  photoTransition?: string;
}) {
  const ui = uiText(venue.locale);
  const base = useVenueBase(venue.slug);
  const now = useNow();
  const active = useActiveMenus(venue.menus, venue.timeZone);
  const contextCodes = useMemo(() => venue.contexts.map((entry) => entry.code), [venue.contexts]);
  const contextCode = useVenueContext(contextCodes);
  // "Masa 12" in the top bar (UC-01): the QR's place, when the venue knows the code.
  const placeEntry = venue.contexts.find((entry) => entry.code === contextCode);
  const place = placeEntry ? `${ui.contextKinds[placeEntry.kind]} ${placeEntry.name}` : null;
  const { filters, setFilters } = useMenuFilters();
  const search = useMenuSearch(venue.items);
  const picks = usePicks(venue.slug);
  const layout = useLayout(defaultLayout);
  const openSlug = useOpenItemSlug();
  const picksOpen = usePicksOpen();
  const [panel, setPanel] = useState<Panel>(null);
  const items = useMemo(() => itemIndex(venue), [venue]);
  usePreloadedSheets(slots);
  const bySlug = useMemo(() => new Map(venue.items.map((item) => [item.slug, item])), [venue]);

  const statusOf = useCallback(
    (item: ItemView) => (now ? availabilityStatus(item.availability, now, venue.timeZone) : null),
    [now, venue.timeZone],
  );
  const shown = useCallback(
    (item: ItemView) => {
      const status = statusOf(item);
      return matchFilters(item, filters).match && (status?.visible ?? true);
    },
    [filters, statusOf],
  );

  const openItem = (item: ItemView) => {
    const open = () => {
      window.history.pushState(
        window.history.state,
        "",
        `${ITEM_HASH}${encodeURIComponent(item.slug)}`,
      );
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    };
    const thumb = photoTransition
      ? document.querySelector<HTMLElement>(`[data-urun-gorseli="${CSS.escape(item.slug)}"]`)
      : null;
    if (
      !photoTransition ||
      !thumb ||
      typeof document.startViewTransition !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      open();
      return;
    }
    // The thumbnail holds the name in the old picture, the panel's photo in the new one; the
    // panel's code is loaded first so the new picture is the open panel, not a blank sheet.
    thumb.style.viewTransitionName = photoTransition;
    document.startViewTransition(async () => {
      thumb.style.viewTransitionName = "";
      const sheet = slots.ItemSheet as { preload?: () => Promise<unknown> };
      await sheet.preload?.();
      flushSync(open);
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
  };
  const closeItem = () => {
    if (window.location.hash.startsWith(ITEM_HASH)) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
  };
  /** From inside a sheet (a pairing, a set component): replaces the open product. */
  const switchItem = (id: string) => {
    const item = items.get(id);
    if (item) {
      window.history.replaceState(
        window.history.state,
        "",
        `${ITEM_HASH}${encodeURIComponent(item.slug)}`,
      );
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
  };

  // Menus: open ones first once the clock is known; "hide" menus out of their window disappear.
  const menus: { menu: MenuView; status: MenuStatus | null }[] = (
    active ?? venue.menus.map((menu) => ({ menu, status: null }))
  )
    .filter(
      ({ menu, status }) => !(status && status.state !== "open" && menu.outsideWindow === "hide"),
    )
    // A menu limited to contexts shows only on their QR (BR-BGL-001); before hydration the code is
    // unknown, so the static page carries such a menu without showing it.
    .filter(({ menu }) => menuVisibleIn(menu, contextCode))
    // A locked menu is an invitation, not a course: it closes the list.
    .sort((a, b) => Number(isLockedMenu(a.menu)) - Number(isLockedMenu(b.menu)));
  const servingEntry = active?.find(
    (entry) =>
      entry.status.state === "open" &&
      !isLockedMenu(entry.menu) &&
      menuVisibleIn(entry.menu, contextCode),
  );
  const serving = servingEntry?.menu;
  // "Sabah · bitiş 12:00" (REQ-020): the menu being served and when its window ends. No Turkish
  // suffix on the time ("12:00'ye" would be one): the label comes before it (KURALLAR C).
  const servingUntil =
    servingEntry?.status.state === "open" ? (servingEntry.status.until ?? null) : null;
  const today = now ? businessDate(now, venue.timeZone) : null;

  const card = (item: ItemView, variant: ItemCardVariant) => (
    <slots.ItemCard
      item={item}
      variant={variant}
      venue={venue}
      status={statusOf(item)}
      onOpen={() => {
        openItem(item);
      }}
    />
  );

  const list = (
    placed: { item: ItemView; featured: boolean }[],
    section: SectionView | null = null,
  ) => {
    const visible = placed.filter(({ item }) => shown(item));
    // REQ-008: sold-out products go to the end of their section, still visible and marked.
    const ordered = [
      ...visible.filter(({ item }) => !statusOf(item)?.soldOut),
      ...visible.filter(({ item }) => statusOf(item)?.soldOut),
    ];
    if (slots.ItemList) {
      return ordered.length > 0 ? (
        <slots.ItemList
          entries={ordered.map((entry) => ({ ...entry, status: statusOf(entry.item) }))}
          section={section}
          venue={venue}
          onOpenItem={openItem}
        />
      ) : null;
    }
    const featured = ordered.filter((entry) => entry.featured);
    const rest = ordered.filter((entry) => !entry.featured);
    return (
      <>
        {featured.map(({ item }) => (
          <div key={item.id} className="mt-4">
            {card(item, "one-cikan")}
          </div>
        ))}
        {rest.length > 0 ? (
          layout === "liste" ? (
            <>
              {slots.ListCaption ? (
                <slots.ListCaption items={rest.map(({ item }) => item)} venue={venue} />
              ) : null}
              <ul className="divide-y divide-border">
                {rest.map(({ item }) => (
                  <li key={item.id}>{card(item, "satir")}</li>
                ))}
              </ul>
            </>
          ) : (
            <ul
              className={`mt-4 grid gap-3 ${layout === "kart" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 md:grid-cols-3"}`}
            >
              {rest.map(({ item }) => (
                <li key={item.id}>{card(item, layout === "kart" ? "kart" : "izgara")}</li>
              ))}
            </ul>
          )
        ) : null}
      </>
    );
  };

  const placedIn = (section: SectionView) =>
    section.items.flatMap(({ itemId, featured }) => {
      const item = items.get(itemId);
      return item ? [{ item, featured }] : [];
    });

  const sectionBlock = (section: SectionView, level: 2 | 3) => (
    <section key={section.id} className="kt-bolum">
      <slots.SectionHeader section={section} venue={venue} level={level} />
      {list(placedIn(section), section)}
      {section.children.map((child) => sectionBlock(child, 3))}
    </section>
  );

  /**
   * The day is known only in the browser (ADR-0005): until then the menu of the day keeps the room
   * of its busiest day, so the dishes do not push the rest of the page down (CLS, D-39).
   */
  const dailyPlaceholder = (menu: MenuView) => {
    const perDay = new Map<string, number>();
    for (const entry of menu.daily) perDay.set(entry.onDate, (perDay.get(entry.onDate) ?? 0) + 1);
    const rows = Math.max(0, ...perDay.values());
    if (rows === 0 || layout !== "liste") return null;
    const dishes = [...new Set(menu.daily.map((entry) => entry.itemId))].flatMap((id) => {
      const item = items.get(id);
      return item ? [item] : [];
    });
    return (
      <div aria-hidden="true">
        {slots.ListCaption ? <slots.ListCaption items={dishes} venue={venue} /> : null}
        <ul className="divide-y divide-border">
          {Array.from({ length: rows }, (_, index) => (
            <li key={index} className="h-26 md:h-22" />
          ))}
        </ul>
      </div>
    );
  };

  const menuBlock = (
    { menu, status: menuStatus }: { menu: MenuView; status: MenuStatus | null },
    index: number,
  ) => {
    const heading = slots.MenuHeading ? (
      <slots.MenuHeading menu={menu} venue={venue} id={`menu-${menu.id}`} index={index} />
    ) : (
      <h2
        id={`menu-${menu.id}`}
        className="scroll-mt-32 pt-10 text-2xl font-semibold tracking-tight md:pt-16"
      >
        <T text={menu.name} page={venue.locale} />
      </h2>
    );
    const dimmed = menuStatus !== null && menuStatus.state !== "open";
    if (isLockedMenu(menu)) {
      // BR-GZL-001: the static page knows the name only; the content opens behind the password.
      return (
        <section key={menu.id} aria-labelledby={`menu-${menu.id}`} className="pt-10 md:pt-16">
          <h2 id={`menu-${menu.id}`} className="text-2xl font-semibold tracking-tight">
            <T text={menu.name} page={venue.locale} />
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{ui.secret.locked}</span>
            {" · "}
            {ui.secret.lead}
          </p>
          <a
            href={pageHref(
              localeHome(base, venue.locale, venue.defaultLocale),
              `gizli/${menu.slug}`,
            )}
            className="mt-4 inline-flex min-h-11 items-center rounded-md border border-foreground px-4 text-sm font-semibold"
          >
            {ui.secret.enter}
          </a>
        </section>
      );
    }
    if (menu.kind === "daily") {
      const entries = today ? dailyEntries(menu.daily, today) : [];
      return (
        <section
          key={menu.id}
          aria-labelledby={`menu-${menu.id}`}
          data-menu-kind="daily"
          className={dimmed ? DIMMED : undefined}
        >
          {heading}
          {menuStatus ? <slots.MenuNotice menu={menu} status={menuStatus} venue={venue} /> : null}
          {today === null ? (
            dailyPlaceholder(menu)
          ) : entries.length === 0 ? (
            <slots.EmptyState reason="daily" venue={venue} />
          ) : (
            list(
              entries.flatMap(({ itemId }) => {
                const item = items.get(itemId);
                return item ? [{ item, featured: false }] : [];
              }),
            )
          )}
        </section>
      );
    }
    return (
      <section
        key={menu.id}
        aria-labelledby={`menu-${menu.id}`}
        className={dimmed ? DIMMED : undefined}
      >
        {heading}
        {menuStatus ? <slots.MenuNotice menu={menu} status={menuStatus} venue={venue} /> : null}
        {menu.sections.map((section) => sectionBlock(section, 3))}
      </section>
    );
  };

  const anyShown = venue.items.some(shown);
  const categories = menus.flatMap(({ menu }) =>
    menu.sections.map((section) => ({ id: section.id, name: section.name })),
  );
  const openItemView = openSlug ? bySlug.get(openSlug) : undefined;
  const filterCount = activeFilterCount(filters);
  useMenuStats({
    slug: venue.slug,
    locale: venue.locale,
    openItemId: openItemView?.id ?? null,
    missQuery: search.results !== null && search.results.length === 0 ? search.query : null,
  });

  return (
    <slots.Shell
      venue={venue}
      view="hizli"
      place={place}
      headerCenter={
        serving || place ? (
          <>
            {place ? (
              <>
                <span className="font-semibold">{place}</span>
                {serving ? " · " : null}
              </>
            ) : null}
            {serving ? <T text={serving.name} page={venue.locale} /> : null}
            {serving && servingUntil ? (
              <>
                {" · "}
                {ui.until} <span className="kt-saat tabular-nums">{servingUntil}</span>
              </>
            ) : null}
          </>
        ) : null
      }
    >
      {lead === undefined && slots.Opening ? (
        <slots.Opening
          venue={venue}
          now={now}
          place={place}
          serving={serving ?? null}
          statusOf={statusOf}
          onOpenItem={openItem}
        />
      ) : null}
      <div className={frame.container}>
        <slots.CategoryBar sections={categories} venue={venue} />
        <main id="icerik" className={frame.main}>
          <h1 className="sr-only">
            {venue.name} · {ui.menu}
          </h1>
          {lead}
          {anyShown ? (
            menus.map((entry, index) => menuBlock(entry, index))
          ) : (
            <slots.EmptyState reason="filter" venue={venue} />
          )}
          <slots.LegalNote venue={venue} />
          <SiteFooter venue={venue} />
        </main>
      </div>

      <nav
        aria-label={ui.menu}
        className="kt-bottom-bar fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background"
      >
        <div className="kt-dock mx-auto grid h-14 max-w-[45rem] grid-cols-4 lg:max-w-[64rem] lg:grid-cols-[15rem_repeat(4,minmax(0,11.25rem))] lg:gap-0 lg:px-4">
          <span className="hidden lg:block" aria-hidden="true" />
          {(
            [
              ["search", ui.search, null, ICONS.search],
              ["filter", ui.filter, filterCount > 0 ? filterCount : null, ICONS.filter],
              ["picks", ui.picks, picks.count > 0 ? picks.count : null, ICONS.picks],
            ] as const
          ).map(([key, label, badge, icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (key === "picks") setHash(PICKS_HASH, "push");
                else setPanel(key);
              }}
              className="flex min-h-11 flex-col items-center justify-center gap-0.5 text-xs sm:flex-row sm:gap-1.5 sm:text-sm"
            >
              <Icon path={icon} />
              <span className="flex items-center gap-1">
                {label}
                {badge !== null ? (
                  <span className="min-w-5 rounded-full bg-primary px-1.5 text-xs leading-5 text-primary-foreground tabular-nums">
                    {badge}
                  </span>
                ) : null}
              </span>
            </button>
          ))}
          <a
            href={pageHref(localeHome(base, venue.locale, venue.defaultLocale), "bilgi")}
            className="flex min-h-11 flex-col items-center justify-center gap-0.5 text-xs sm:flex-row sm:gap-1.5 sm:text-sm"
          >
            <Icon path={ICONS.info} />
            {ui.info}
          </a>
        </div>
      </nav>

      {/* Sheets load on first use (lazy slots); nothing shows until their code is in. */}
      <Suspense fallback={null}>
        {panel === "search" ? (
          <Sheet
            label={ui.search}
            closeLabel={ui.close}
            onClose={() => {
              setPanel(null);
            }}
          >
            <slots.SearchField value={search.query} onChange={search.setQuery} venue={venue} />
            {search.results === null ? null : search.results.length === 0 ? (
              <slots.EmptyState reason="search" venue={venue} />
            ) : (
              <ul className="mt-2 divide-y divide-border">
                {search.results.map((item) => (
                  <li key={item.id}>{card(item, "satir")}</li>
                ))}
              </ul>
            )}
          </Sheet>
        ) : null}
        {panel === "filter" ? (
          <Sheet
            label={ui.filter}
            closeLabel={ui.close}
            onClose={() => {
              setPanel(null);
            }}
            footer={
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFilters({ diets: [], excludeAllergens: [], maxSpice: null });
                  }}
                  className="min-h-12 flex-1 rounded-md border border-border text-sm"
                >
                  {ui.clearFilters}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPanel(null);
                  }}
                  className="min-h-12 flex-1 rounded-md bg-primary text-sm font-semibold text-primary-foreground"
                >
                  {ui.showResults(venue.items.filter(shown).length)}
                </button>
              </div>
            }
          >
            <slots.FilterPanel filters={filters} onChange={setFilters} venue={venue} />
          </Sheet>
        ) : null}
        {picksOpen ? (
          <Sheet
            label={ui.picks}
            closeLabel={ui.close}
            onClose={() => {
              if (window.location.hash === PICKS_HASH) setHash(null, "replace");
            }}
          >
            <slots.Picks venue={venue} />
          </Sheet>
        ) : null}
        {openItemView ? (
          <slots.ItemSheet
            key={openItemView.id}
            item={openItemView}
            venue={venue}
            status={statusOf(openItemView)}
            onClose={closeItem}
            onOpenItem={switchItem}
          />
        ) : null}
      </Suspense>
    </slots.Shell>
  );
}
