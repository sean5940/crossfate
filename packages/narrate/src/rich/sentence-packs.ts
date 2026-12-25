/**
 * 세부형·유형 화면·다양화 글과 판정 이름의 언어별 자료다. 덩치가 커서 서버에서만 읽는다.
 */

import type { TypeKey } from "@crossfate/axes";

import type { SubtypeSentencePair } from "../subtypes/subtype-sentences";
import type { TypePageFixTable } from "../subtypes/type-page-fixes";
import type { DecadeTable, DomainVariety } from "../variety";
import jaDecades from "./data/ja/decades.json";
import jaDomains from "./data/ja/domains.json";
import jaJudgments from "./data/ja/judgments.json";
import jaSubtypes from "./data/ja/subtypes.json";
import jaTypePages from "./data/ja/type-pages.json";
import thDecades from "./data/th/decades.json";
import thDomains from "./data/th/domains.json";
import thJudgments from "./data/th/judgments.json";
import thSubtypes from "./data/th/subtypes.json";
import thTypePages from "./data/th/type-pages.json";
import viDecades from "./data/vi/decades.json";
import viDomains from "./data/vi/domains.json";
import viJudgments from "./data/vi/judgments.json";
import viSubtypes from "./data/vi/subtypes.json";
import viTypePages from "./data/vi/type-pages.json";
import zhHantDecades from "./data/zh-hant/decades.json";
import zhHantDomains from "./data/zh-hant/domains.json";
import zhHantJudgments from "./data/zh-hant/judgments.json";
import zhHantSubtypes from "./data/zh-hant/subtypes.json";
import zhHantTypePages from "./data/zh-hant/type-pages.json";
import type { RichLocale } from "./locales";

export interface SentencePack {
  subtypes: Readonly<Record<TypeKey, SubtypeSentencePair>>;
  typePages: TypePageFixTable;
  decades: DecadeTable;
  domains: DomainVariety;
  /** 판정 대조표 행 열쇠(`axis:A1`) → 판정 이름. */
  judgments: Readonly<Record<string, string>>;
}

export const RICH_SENTENCES: Readonly<Record<RichLocale, SentencePack>> = {
  ja: {
    subtypes: jaSubtypes as unknown as SentencePack["subtypes"],
    typePages: jaTypePages,
    decades: jaDecades,
    domains: jaDomains,
    judgments: jaJudgments,
  },
  "zh-hant": {
    subtypes: zhHantSubtypes as unknown as SentencePack["subtypes"],
    typePages: zhHantTypePages,
    decades: zhHantDecades,
    domains: zhHantDomains,
    judgments: zhHantJudgments,
  },
  th: {
    subtypes: thSubtypes as unknown as SentencePack["subtypes"],
    typePages: thTypePages,
    decades: thDecades,
    domains: thDomains,
    judgments: thJudgments,
  },
  vi: {
    subtypes: viSubtypes as unknown as SentencePack["subtypes"],
    typePages: viTypePages,
    decades: viDecades,
    domains: viDomains,
    judgments: viJudgments,
  },
};
