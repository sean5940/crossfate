/** 한국어 글을 다른 언어와 같은 모양으로 묶는다. 글은 `jibang.ts`·`jibang-tool.ts`·`common.ts` 에 있다. */
import { fmt } from "@/i18n/format";
import { JIBANG_WHO, type JibangWho } from "@/lib/jibang/who";

import { JESA_COMMON } from "../common";
import { JESA_ENTRY } from "../entry";
import { CLAN_SLOT, FAQ, JIBANG_SOURCES, MAKE, MEANINGS, NAME_SLOT, PHOTO, PHRASES, PLACE, WRITE } from "../jibang";
import { CLAN_PLACES, HUSBANDS, JIBANG_TOOL, READING_NOTES, SCRIPT_NAMES, WHO_NAMES } from "../jibang-tool";
import { jesaTexts } from "../seo";
import { JESA_SOURCES } from "../sources";
import type { JibangCopy } from "./types";

const { together, clan, ...tool } = JIBANG_TOOL;
const { seat, seatHint, ...clanWords } = clan;
/** 두 분이면 고르는 칸에서만 뒤에 「함께」 를 붙인다. */
const labels = Object.fromEntries(Object.entries(WHO_NAMES).map(([who, name]) => [who, JIBANG_WHO[who as JibangWho].length > 1 ? fmt(together, { name }) : name]));

export const ko: JibangCopy = {
  seo: jesaTexts("jesa_jibang", "ko"),
  entry: JESA_ENTRY.ko.seeJibang,
  common: JESA_COMMON,
  tool: {
    ...tool,
    clan: clanWords,
    labels,
    names: WHO_NAMES,
    sides: null,
    meanings: {},
    scripts: SCRIPT_NAMES,
    reading: { words: null, clan: null, gap: " (본관과 성) " },
    readingNote: null,
    byHangul: { seat, seatHint, notes: READING_NOTES, husbands: HUSBANDS, places: CLAN_PLACES },
    byList: null,
  },
  page: {
    lead: null,
    jumps: { make: MAKE.short, phrases: PHRASES.short, faq: FAQ.short },
    mixup: null,
    phrases: { ...PHRASES, clanSlot: CLAN_SLOT, nameSlot: NAME_SLOT },
    meanings: MEANINGS,
    first: null,
    write: WRITE,
    place: PLACE,
    photo: PHOTO,
    faq: FAQ,
    sourceNames: Object.fromEntries(JIBANG_SOURCES.map((key) => [key, JESA_SOURCES[key].name])),
  },
};
