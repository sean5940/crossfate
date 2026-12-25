/** 띠 궁합이 읽은 책과 글의 주소다. 화면에 적는 이름은 언어마다 `ui` 의 `sources` 에 있다. 옛 책은 위키문헌의 원문으로 잇는다. */
import type { DdiSlug } from "@/server/newyear/constants";

import type { ZodiacUi, ZodiacWordKey } from "./types";

export type SourceId = keyof ZodiacUi["sources"];

const WIKISOURCE = "https://zh.wikisource.org/wiki";
const ENCY = "https://encykorea.aks.ac.kr/Article";

export const SOURCE_URLS: Readonly<Record<Exclude<SourceId, "sign">, string>> = {
  sammyeong2: `${WIKISOURCE}/%E4%B8%89%E5%91%BD%E9%80%9A%E6%9C%83_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B702`,
  sammyeong3: `${WIKISOURCE}/%E4%B8%89%E5%91%BD%E9%80%9A%E6%9C%83_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B703`,
  ohaengjeonggi: `${WIKISOURCE}/%E4%BA%94%E8%A1%8C%E7%B2%BE%E7%B4%80`,
  ohaengdaeui: `${WIKISOURCE}/%E4%BA%94%E8%A1%8C%E5%A4%A7%E7%BE%A9/2`,
  seonghak: `${WIKISOURCE}/%E6%98%9F%E5%AD%B8%E5%A4%A7%E6%88%90_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B703`,
  kim2013: "https://accesson.kr/ksq/assets/pdf/40880/journal-36-3-134.pdf",
  kim2025: "https://namestory.kr/bbs/board.php?bo_table=sub3_1&wr_id=418",
  pa: "https://ko.wikipedia.org/wiki/%ED%8C%8C_(%EC%82%AC%EC%A3%BC%ED%8C%94%EC%9E%90)",
  gunghap: `${ENCY}/E0006817`,
  wonjin: `${ENCY}/E0023750`,
};

/** 한국민족문화대백과사전의 띠 항목이다. 호랑이와 원숭이는 「범띠」 와 「잔나비띠」 로 실려 있다. */
export const SIGN_SOURCES: Readonly<Record<DdiSlug, { url: string; entry: string }>> = {
  rat: { url: `${ENCY}/E0053988`, entry: "쥐띠" },
  ox: { url: `${ENCY}/E0030013`, entry: "소띠" },
  tiger: { url: `${ENCY}/E0022557`, entry: "범띠" },
  rabbit: { url: `${ENCY}/E0059165`, entry: "토끼띠" },
  dragon: { url: `${ENCY}/E0039453`, entry: "용띠" },
  snake: { url: `${ENCY}/E0022482`, entry: "뱀띠" },
  horse: { url: `${ENCY}/E0017812`, entry: "말띠" },
  goat: { url: `${ENCY}/E0035489`, entry: "양띠" },
  monkey: { url: `${ENCY}/E0048155`, entry: "잔나비띠" },
  rooster: { url: `${ENCY}/E0013765`, entry: "닭띠" },
  dog: { url: `${ENCY}/E0001607`, entry: "개띠" },
  pig: { url: `${ENCY}/E0016937`, entry: "돼지띠" },
};

/** 이름마다 그 짝 표가 실린 책이다. 이름이 없는 사이는 책이 없다. */
export const WORD_SOURCES: Readonly<Record<ZodiacWordKey, readonly Exclude<SourceId, "sign">[]>> = {
  yukhap: ["sammyeong2"],
  samhap: ["sammyeong2"],
  banghap: ["kim2013"],
  chung: ["sammyeong2"],
  wonjin: ["ohaengjeonggi", "wonjin"],
  hae: ["ohaengdaeui", "sammyeong2"],
  hyeong: ["sammyeong2"],
  pa: ["ohaengjeonggi", "pa"],
  same: ["sammyeong2"],
  none: [],
};

export const HUB_SOURCES = ["sammyeong2", "sammyeong3", "ohaengjeonggi", "ohaengdaeui", "seonghak", "kim2013", "kim2025", "pa", "gunghap", "wonjin"] as const satisfies readonly SourceId[];

/** 띠 쪽에는 짝 표가 실린 책만 적는다. 그 띠의 백과사전 항목은 따로 붙인다. */
export const SIGN_PAGE_SOURCES = ["sammyeong2", "ohaengjeonggi", "ohaengdaeui", "kim2013", "wonjin"] as const satisfies readonly SourceId[];
