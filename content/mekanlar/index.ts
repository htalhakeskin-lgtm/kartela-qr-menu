import type { VenueRecordInput } from "../../src/platform/tenant/registry-schema";
import ornek from "./_ornek/mekan";
import duble from "./duble/mekan";
import hasat from "./hasat/mekan";
import imbik from "./imbik/mekan";
import kepce from "./kepce/mekan";
import kivilcim from "./kivilcim/mekan";
import kokten from "./kokten/mekan";
import livar from "./livar/mekan";
import makam from "./makam/mekan";
import merdane from "./merdane/mekan";
import peksimet from "./peksimet/mekan";
import perde from "./perde/mekan";
import rakim from "./rakim/mekan";
import revak from "./revak/mekan";
import sahanda from "./sahanda/mekan";
import sezlong from "./sezlong/mekan";
import yosun from "./yosun/mekan";

/**
 * Every venue of the platform (ADR-0002 v2). `pnpm mekan:yeni` adds a line here (D-21).
 * Order does not matter; registry.ts validates the whole list.
 */
export const venueRecords: readonly VenueRecordInput[] = [
  rakim,
  ornek,
  kepce,
  merdane,
  hasat,
  yosun,
  perde,
  livar,
  makam,
  kivilcim,
  imbik,
  peksimet,
  sahanda,
  duble,
  sezlong,
  revak,
  kokten,
];
