import type { ThemeId } from "@/platform/tenant/registry-schema";
import type { ThemeMeta } from "@/platform/theme/contract";

import duble from "./duble/meta";
import hasat from "./hasat/meta";
import imbik from "./imbik/meta";
import kivilcim from "./kivilcim/meta";
import kokten from "./kokten/meta";
import livar from "./livar/meta";
import makam from "./makam/meta";
import merdane from "./merdane/meta";
import peksimet from "./peksimet/meta";
import perde from "./perde/meta";
import rakim from "./rakim/meta";
import revak from "./revak/meta";
import sade from "./sade/meta";
import sahanda from "./sahanda/meta";
import sezlong from "./sezlong/meta";
import yosun from "./yosun/meta";

/**
 * Component-free theme metadata by id, for platform code that serves every theme (venue files,
 * manifest colours, tests). `pnpm tema:yeni` adds a line (D-21).
 */
export const themeMeta: Record<ThemeId, ThemeMeta> = {
  rakim,
  sade,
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
};
