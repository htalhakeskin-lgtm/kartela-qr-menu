import type { ItemView, Text, VenueView } from "./view";

/**
 * The printed price lists (REQ-029, BR-YSL-003): the door list and the table list come from the
 * same data as the digital menu. Every published product appears, once, in menu order: products
 * of a password menu (K-25: the password opens only the digital presentation) and sold-out ones
 * included, availability is not a reason to leave a price off the list. A product placed in no
 * section (a daily-menu entry only) lands in a closing group so nothing is missed.
 */
export type PrintSection = {
  key: string;
  /** Null for the closing group of products in no section. */
  title: Text | null;
  /** 0 for a section, 1 for a sub-section; the theme sizes the heading by it. */
  depth: number;
  items: ItemView[];
};

export type PrintMenu = {
  key: string;
  /** Null for the closing group of products in no section. */
  title: Text | null;
  sections: PrintSection[];
};

export function printList(view: VenueView): PrintMenu[] {
  const byId = new Map(view.items.map((item) => [item.id, item]));
  const seen = new Set<string>();
  const take = (itemId: string): ItemView[] => {
    const item = byId.get(itemId);
    if (!item || seen.has(itemId)) return [];
    seen.add(itemId);
    return [item];
  };

  const menus: PrintMenu[] = [];
  for (const menu of view.menus) {
    const sections: PrintSection[] = [];
    const walk = (section: VenueView["menus"][number]["sections"][number], depth: number) => {
      const items = section.items.flatMap((placement) => take(placement.itemId));
      if (items.length > 0) {
        sections.push({ key: section.id, title: section.name, depth: Math.min(depth, 1), items });
      }
      for (const child of section.children) walk(child, depth + 1);
    };
    for (const section of menu.sections) walk(section, 0);
    // A daily menu lists its dishes by date; on paper they are one group under the menu's name.
    const daily = menu.daily.flatMap((entry) => take(entry.itemId));
    if (daily.length > 0) {
      sections.push({ key: `${menu.id}:daily`, title: menu.name, depth: 0, items: daily });
    }
    if (sections.length > 0) menus.push({ key: menu.id, title: menu.name, sections });
  }

  const rest = view.items.filter((item) => !seen.has(item.id));
  if (rest.length > 0) {
    menus.push({
      key: "rest",
      title: null,
      sections: [{ key: "rest", title: null, depth: 0, items: rest }],
    });
  }
  return menus;
}

/** How many products the list prints (the count the panel shows next to the link). */
export function printListCount(menus: readonly PrintMenu[]): number {
  return menus.reduce(
    (sum, menu) => sum + menu.sections.reduce((count, section) => count + section.items.length, 0),
    0,
  );
}
