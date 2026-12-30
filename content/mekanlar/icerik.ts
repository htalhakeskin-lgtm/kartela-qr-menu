import type { MenuContentInput, StoryInput, VenueInfoInput } from "../../src/platform/menu/content";
import ornekInfo from "./_ornek/bilgi";
import ornekStories from "./_ornek/hikayeler";
import ornekMenu from "./_ornek/menu";
import dubleInfo from "./duble/bilgi";
import dubleStories from "./duble/hikayeler";
import dubleMenu from "./duble/menu";
import hasatInfo from "./hasat/bilgi";
import hasatStories from "./hasat/hikayeler";
import hasatMenu from "./hasat/menu";
import imbikInfo from "./imbik/bilgi";
import imbikStories from "./imbik/hikayeler";
import imbikMenu from "./imbik/menu";
import kepceInfo from "./kepce/bilgi";
import kepceStories from "./kepce/hikayeler";
import kepceMenu from "./kepce/menu";
import kivilcimInfo from "./kivilcim/bilgi";
import kivilcimStories from "./kivilcim/hikayeler";
import kivilcimMenu from "./kivilcim/menu";
import koktenInfo from "./kokten/bilgi";
import koktenStories from "./kokten/hikayeler";
import koktenMenu from "./kokten/menu";
import livarInfo from "./livar/bilgi";
import livarStories from "./livar/hikayeler";
import livarMenu from "./livar/menu";
import makamInfo from "./makam/bilgi";
import makamStories from "./makam/hikayeler";
import makamMenu from "./makam/menu";
import merdaneInfo from "./merdane/bilgi";
import merdaneStories from "./merdane/hikayeler";
import merdaneMenu from "./merdane/menu";
import peksimetInfo from "./peksimet/bilgi";
import peksimetStories from "./peksimet/hikayeler";
import peksimetMenu from "./peksimet/menu";
import perdeInfo from "./perde/bilgi";
import perdeStories from "./perde/hikayeler";
import perdeMenu from "./perde/menu";
import rakimInfo from "./rakim/bilgi";
import rakimStories from "./rakim/hikayeler";
import rakimMenu from "./rakim/menu";
import revakInfo from "./revak/bilgi";
import revakStories from "./revak/hikayeler";
import revakMenu from "./revak/menu";
import sahandaInfo from "./sahanda/bilgi";
import sahandaStories from "./sahanda/hikayeler";
import sahandaMenu from "./sahanda/menu";
import sezlongInfo from "./sezlong/bilgi";
import sezlongStories from "./sezlong/hikayeler";
import sezlongMenu from "./sezlong/menu";
import yosunInfo from "./yosun/bilgi";
import yosunStories from "./yosun/hikayeler";
import yosunMenu from "./yosun/menu";

/**
 * Content files by venue slug (D-04, D-07). Kept apart from index.ts so next.config.ts, which
 * imports the venue registry for the host map, never loads menu content. `folder` is the venue's
 * folder under content/mekanlar (story bodies: {folder}/hikayeler/{slug}.{dil}.md). A venue
 * without content gets no menu.
 *
 * `version`: raise it when a demo venue's content changes after it went live. The seed then
 * rewrites that demo venue's menu on the next deploy (D-40); a live venue is never rewritten.
 */
export type VenueContentEntry = {
  folder: string;
  version?: number;
  menu: MenuContentInput;
  stories?: readonly StoryInput[];
  info?: VenueInfoInput;
};

export const venueContents: Readonly<Record<string, VenueContentEntry>> = {
  rakim: { folder: "rakim", version: 2, menu: rakimMenu, stories: rakimStories, info: rakimInfo },
  ornek: { folder: "_ornek", menu: ornekMenu, stories: ornekStories, info: ornekInfo },
  kepce: { folder: "kepce", version: 1, menu: kepceMenu, stories: kepceStories, info: kepceInfo },
  merdane: {
    folder: "merdane",
    version: 1,
    menu: merdaneMenu,
    stories: merdaneStories,
    info: merdaneInfo,
  },
  hasat: { folder: "hasat", version: 1, menu: hasatMenu, stories: hasatStories, info: hasatInfo },
  yosun: { folder: "yosun", version: 1, menu: yosunMenu, stories: yosunStories, info: yosunInfo },
  perde: { folder: "perde", version: 1, menu: perdeMenu, stories: perdeStories, info: perdeInfo },
  livar: { folder: "livar", version: 1, menu: livarMenu, stories: livarStories, info: livarInfo },
  makam: { folder: "makam", version: 1, menu: makamMenu, stories: makamStories, info: makamInfo },
  kivilcim: {
    folder: "kivilcim",
    version: 1,
    menu: kivilcimMenu,
    stories: kivilcimStories,
    info: kivilcimInfo,
  },
  imbik: { folder: "imbik", version: 1, menu: imbikMenu, stories: imbikStories, info: imbikInfo },
  peksimet: {
    folder: "peksimet",
    version: 1,
    menu: peksimetMenu,
    stories: peksimetStories,
    info: peksimetInfo,
  },
  sahanda: {
    folder: "sahanda",
    version: 1,
    menu: sahandaMenu,
    stories: sahandaStories,
    info: sahandaInfo,
  },
  duble: { folder: "duble", version: 1, menu: dubleMenu, stories: dubleStories, info: dubleInfo },
  sezlong: {
    folder: "sezlong",
    version: 1,
    menu: sezlongMenu,
    stories: sezlongStories,
    info: sezlongInfo,
  },
  revak: { folder: "revak", version: 1, menu: revakMenu, stories: revakStories, info: revakInfo },
  kokten: {
    folder: "kokten",
    version: 1,
    menu: koktenMenu,
    stories: koktenStories,
    info: koktenInfo,
  },
};
