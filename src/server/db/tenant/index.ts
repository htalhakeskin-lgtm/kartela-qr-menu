// Public surface of the tenant data layer (ADR-0004). Tenant tables themselves stay inside this
// folder; ESLint blocks importing ./tables from anywhere else.
export { type VenueAccess, venueAccess } from "./access";
export {
  type AvailabilityPatch,
  type AvailabilityRow,
  dailyItemIds,
  dailyMenus,
  itemWithAvailability,
  replaceDailyItems,
  saveAvailability,
} from "./availability-panel";
export {
  contextById,
  type ContextRow,
  type ContextValues,
  deleteContext,
  insertContexts,
  listContexts,
  takenContextCodes,
  updateContext,
} from "./contexts-panel";
export { clearExpiredSoldOut, extendDailyMenus } from "./day-end";
export {
  closeImportJob,
  importJobById,
  type ImportJobRow,
  type ImportResult,
  insertImportJob,
  itemIdsBySlug,
  listImportJobs,
} from "./imports-panel";
export {
  type ExtrasValues,
  type ItemExtras,
  itemExtras,
  knownItemIds,
  knownMediaId,
  type MediaChoice,
  mediaChoices,
  saveItemExtrasRows,
} from "./item-extras";
export {
  insertItem,
  itemDetail,
  type ItemListRow,
  type ItemRow,
  itemSlugTaken,
  type ItemValues,
  listItems,
  type PriceLineChange,
  type PriceRow,
  replacePrices,
  type SectionChoice,
  sectionChoices,
  setItemSections,
  updateItem,
} from "./items-panel";
export {
  deleteMedia,
  insertUpload,
  listMedia,
  mediaDetail,
  mediaUsage,
  type PanelMedia,
  updateMedia,
  type UploadRow,
} from "./media-panel";
export { addMember, type PanelVenue, panelVenue, panelVenues } from "./members";
export { loadVenueMenu, menuAccessOf } from "./menu";
export {
  deleteMenu,
  deleteSection,
  insertMenu,
  insertSection,
  listMenus,
  menuSectionsOf,
  menuSlugTaken,
  type MenuValues,
  moveMenu,
  moveSection,
  type PanelMenu,
  type PanelSection,
  sectionOf,
  updateMenu,
  updateSection,
} from "./menus-panel";
export {
  deleteOptionGroup,
  type GroupValues,
  insertOptionGroup,
  itemChoices,
  knownGroupIds,
  knownOptionIds,
  listOptionGroups,
  optionGroupDetail,
  optionGroupKeyTaken,
  optionTargets,
  type OptionValues,
  type PanelGroupDetail,
  type PanelGroupRow,
  type PanelOption,
  type PanelRule,
  replaceGroupOptions,
  replaceGroupRules,
  type RuleValues,
  setGroupItems,
  updateOptionGroup,
} from "./options-panel";
export {
  allMemberships,
  deleteDomain,
  type DomainRow,
  type DomainStatus,
  findDomain,
  hostTaken,
  insertDomain,
  type PlatformVenueRow,
  platformVenueRows,
  setDomainStatus,
} from "./platform";
export {
  applyPriceWrites,
  insertPriceBatch,
  listPriceBatches,
  markPriceBatchReverted,
  priceBatchDetail,
  type PriceBatchRow,
  type PriceChangeRow,
  type PriceLine,
  priceLinesIn,
  type PriceSection,
  priceSections,
  type PriceWrite,
  recordPriceChanges,
} from "./prices-panel";
export {
  type AuditEntry,
  type DemoOutboxEntry,
  recordAudit,
  recordPlatformAudit,
  saveToDemoOutbox,
} from "./records";
export { tenantIsolationHolds, type TenantTx, withPlatform, withVenue } from "./scope";
export { loadVenueInfo } from "./settings";
export { countItemView, countScan, countSearchMiss, type StatScan } from "./stats";
export {
  type DayRange,
  localeShares,
  pruneStats,
  scanRows,
  scansByContext,
  scansByDay,
  scansByHour,
  scansByWeekdayHour,
  topItems,
  topMisses,
} from "./stats-panel";
export { loadVenueMedia, loadVenueStories } from "./stories";
export {
  deleteStory,
  insertStory,
  knownMediaIds,
  listStories,
  moveStory,
  type PanelStoryDetail,
  type PanelStoryRow,
  setStoryItems,
  storyDetail,
  storySlugTaken,
  storyStopTaken,
  type StoryValues,
  updateStory,
} from "./stories-panel";
export {
  acceptInvitation,
  type AuditRow,
  createInvitation,
  deleteMember,
  findInvitationByToken,
  findMember,
  findMemberByUser,
  type InvitationByToken,
  listAudit,
  listTeam,
  loadSettings,
  type OpenInvitation,
  ownerCount,
  revokeInvitation,
  saveSettings,
  setMemberRole,
  type TeamMember,
  type VenueSettingsRow,
} from "./team";
export {
  TRANSLATION_KINDS,
  translationEntries,
  type TranslationEntry,
  translationField,
  type TranslationKind,
  type TranslationWrite,
  writeTranslations,
} from "./translations-panel";
