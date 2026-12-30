import type { ComponentType, ReactNode } from "react";

import type { AvailabilityStatus } from "../menu/availability";
import type { MenuFilters } from "../menu/filters";
import type { MenuStatus } from "../menu/schedule";
import type { useConfigurator } from "../menu/use-configurator";
import type {
  ItemView,
  MenuView,
  PriceView,
  SectionView,
  StoryView,
  VenueView,
} from "../menu/view";
import type { ThemeId } from "../tenant/registry-schema";

/**
 * Theme contract (ADR-0003, D-08). A theme is a route subtree with its own root layout plus a
 * module that satisfies ThemeModule: tokens, motion, slots and venue metadata. The ready-made
 * theme Sade implements every slot (D-09, D-10); a custom theme replaces only what it redesigns.
 * Later slices add print components (D-29) and per-venue configuration (D-39).
 */

/** Colour tokens every theme provides; the theme's CSS declares the same values (conformance test). */
export interface ThemeTokens {
  color: {
    background: string;
    surface: string;
    surfaceMuted: string;
    foreground: string;
    mutedForeground: string;
    border: string;
    primary: string;
    primaryForeground: string;
    /** At most a tenth of the screen (GK-05). */
    accent: string;
    accentForeground: string;
    soldOut: string;
    focus: string;
  };
}

/** Times of day the pre-paint script writes to <html data-gun-dilimi> (venue time zone). */
export const DAYPARTS = ["sabah", "ogle", "aksam", "gece"] as const;
export type Daypart = (typeof DAYPARTS)[number];

export type TokenVariants = {
  /** The dark / evening set: prefers-color-scheme: dark and, where the theme says so, dayparts. */
  dark?: ThemeTokens["color"];
  /** Dayparts that switch to the dark set (Rakım: evening and night, plan §11.2). */
  darkDayparts?: readonly Daypart[];
};

/** Signature motion settings. Under prefers-reduced-motion everything is off, whatever the theme. */
export interface MotionPreset {
  enter: "none" | "fade" | "rise";
  sheet: "ease" | "spring";
  /** Price digits slide when the total changes (transform / opacity only, K-28). */
  priceTick: boolean;
}

export type QuickLayout = "liste" | "kart" | "izgara";
export type ExploreLayout = "akis" | "dergi";
/** "ana": the business home page (K-68). */
export type ViewMode = "ana" | "hizli" | "kesfet" | "bilgi";

export type ShellProps = {
  venue: VenueView;
  view: ViewMode;
  /** The top bar's middle: the menu being served now (client state of the page). */
  headerCenter?: ReactNode;
  /** "Masa 3" / "Oda 101" from the scanned code: for shells whose center is hidden on phones. */
  place?: string | null | undefined;
  children: ReactNode;
};
export type CategoryBarProps = { sections: Pick<SectionView, "id" | "name">[]; venue: VenueView };
export type SectionHeaderProps = { section: SectionView; venue: VenueView; level: 2 | 3 };
export type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  venue: VenueView;
};
export type FilterPanelProps = {
  filters: MenuFilters;
  onChange: (filters: MenuFilters) => void;
  venue: VenueView;
};
export type ItemCardVariant = "satir" | "kart" | "izgara" | "one-cikan";
export type ItemCardProps = {
  item: ItemView;
  variant: ItemCardVariant;
  venue: VenueView;
  /** Availability now (null before hydration: shown as available). */
  status: AvailabilityStatus | null;
  /** Opens the item sheet (REQ-003: a tap on a row opens the bottom panel). */
  onOpen: () => void;
};
export type ItemSheetProps = {
  item: ItemView;
  venue: VenueView;
  status: AvailabilityStatus | null;
  onClose: () => void;
  /** Opens another product (a pairing, a set component, a tasting course). */
  onOpenItem: (itemId: string) => void;
};
export type PriceProps = { price: PriceView };
export type ItemFactsProps = {
  item: ItemView;
  venue: VenueView;
  /** The configured product's allergens / diets (options add and remove), when known. */
  allergens?: ItemView["allergens"];
  diets?: ItemView["diets"];
};
export type OptionPickerProps = {
  item: ItemView;
  venue: VenueView;
  configurator: ReturnType<typeof useConfigurator>;
};
export type PicksProps = { venue: VenueView };
export type StoryProps = {
  story: StoryView;
  venue: VenueView;
  layout: ExploreLayout;
  /** 2 for a story of its own, 3 for a stop inside a collection. */
  headingLevel: 2 | 3;
  /** Position on the page (the magazine layout alternates sides). */
  index: number;
};
export type MenuNoticeProps = { menu: MenuView; status: MenuStatus; venue: VenueView };
export type LegalNoteProps = { venue: VenueView };
export type EmptyStateProps = {
  reason: "search" | "filter" | "menu" | "daily" | "explore";
  venue: VenueView;
};
export type ImageFallbackProps = { item: ItemView; venue: VenueView };
/** The products of one list layout block, in order (a caption over price columns, D-39). */
export type ListCaptionProps = { items: ItemView[]; venue: VenueView };

/**
 * The page's opening (K-66): a custom theme's first screen and signature, above the menus at the
 * page's full width. The clock is null until hydration, as everywhere (ADR-0005).
 */
export type OpeningProps = {
  venue: VenueView;
  now: Date | null;
  /** "Masa 3" / "Oda 101" from the scanned code. */
  place: string | null;
  /** The menu being served now; null before hydration or when closed. */
  serving: MenuView | null;
  statusOf: (item: ItemView) => AvailabilityStatus | null;
  onOpenItem: (item: ItemView) => void;
};
export type ListEntry = { item: ItemView; featured: boolean; status: AvailabilityStatus | null };
/** One section's products, in display order (sold out last): a theme draws the whole list. */
export type ItemListProps = {
  entries: ListEntry[];
  /** Null for the menu of the day. */
  section: SectionView | null;
  venue: VenueView;
  onOpenItem: (item: ItemView) => void;
};
export type MenuHeadingProps = {
  menu: MenuView;
  venue: VenueView;
  /** Goes on the <h2>: the menu's section is labelled by it. */
  id: string;
  /** Position among the menus on the page. */
  index: number;
};
/** Class names of the quick menu's skeleton: the page grid and its main column (K-66). */
export type MenuFrame = { container: string; main: string };

/** View slots: Sade provides the base implementation of each; a theme overrides some. */
export interface ThemeSlots {
  Shell: ComponentType<ShellProps>;
  CategoryBar: ComponentType<CategoryBarProps>;
  SectionHeader: ComponentType<SectionHeaderProps>;
  SearchField: ComponentType<SearchFieldProps>;
  FilterPanel: ComponentType<FilterPanelProps>;
  ItemCard: ComponentType<ItemCardProps>;
  ItemSheet: ComponentType<ItemSheetProps>;
  Price: ComponentType<PriceProps>;
  ItemFacts: ComponentType<ItemFactsProps>;
  OptionPicker: ComponentType<OptionPickerProps>;
  Picks: ComponentType<PicksProps>;
  Story: ComponentType<StoryProps>;
  MenuNotice: ComponentType<MenuNoticeProps>;
  LegalNote: ComponentType<LegalNoteProps>;
  EmptyState: ComponentType<EmptyStateProps>;
  ImageFallback: ComponentType<ImageFallbackProps>;
  /** Optional: a caption over each list block of the "liste" layout (Sade tezgah: Tam / Yarım). */
  ListCaption?: ComponentType<ListCaptionProps>;
  /** Optional (K-66): the first screen, the product list and the menu heading of a custom theme. */
  Opening?: ComponentType<OpeningProps>;
  ItemList?: ComponentType<ItemListProps>;
  MenuHeading?: ComponentType<MenuHeadingProps>;
}

/** The light half of a theme module: no components, safe to import anywhere (venue files, tests). */
export interface ThemeMeta {
  id: ThemeId;
  kind: "hazir" | "ozel";
  version: string;
  supports: {
    rtl: boolean;
    layouts: { quick: readonly QuickLayout[]; explore: readonly ExploreLayout[] };
  };
  tokens: ThemeTokens;
  tokenVariants?: TokenVariants;
  motion: MotionPreset;
}

export interface ThemeModule extends ThemeMeta {
  slots: Partial<ThemeSlots>;
}

/** Typed helpers for src/themes/{id}/meta.ts and index.ts. */
export const defineThemeMeta = <T extends ThemeMeta>(meta: T): T => meta;
export const defineTheme = <T extends ThemeModule>(theme: T): T => theme;
