/**
 * The preview handshake (D-36, K-59): the panel frames the theme's preview page on its own origin;
 * the page says it is ready, the panel answers with the unsaved product as an ItemView. Both
 * sides accept messages only from their own origin.
 */
export const PREVIEW_READY = "kartela:onizleme-hazir";
export const PREVIEW_ITEM = "kartela:onizleme";
