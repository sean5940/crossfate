// 일간 열 가지마다 그날을 읽는 글이다. 한국어 글은 엔진이 내고 나머지 언어는 번역에서 꺼낸다.
// 다섯 언어 글이 다 딸려 오므로 서버에서만 부른다. 브라우저는 `lib/date-tools/texts.ts` 로 한 언어만 받는다.
import { dailyIljin, type DateKey } from "@crossfate/engines/date-tools";

import { STEMS, type Stem } from "@/content/date-tools/codes";
import en from "@/content/date-tools/texts/en.json";
import ja from "@/content/date-tools/texts/ja.json";
import th from "@/content/date-tools/texts/th.json";
import vi from "@/content/date-tools/texts/vi.json";
import zhHant from "@/content/date-tools/texts/zh-hant.json";
import type { AppLocale } from "@/i18n/config";

/** 일간마다, 그날의 천간마다 한 칸이다. 차례는 `STEMS` 와 같다. */
type DailyTexts = readonly (readonly string[])[];

const DAILY: Readonly<Record<Exclude<AppLocale, "ko">, DailyTexts>> = {
  en: en.daily,
  ja: ja.daily,
  "zh-hant": zhHant.daily,
  th: th.daily,
  vi: vi.daily,
};

/** 갑자일이다. 이날부터 열흘을 이어 태어난 사람의 일간이 `STEMS` 차례로 나온다. */
const FIRST_BIRTH = Date.UTC(2000, 0, 7);
const DAY_MS = 24 * 60 * 60 * 1000;

export function iljinByStem(locale: AppLocale, date: DateKey): readonly { stem: Stem; text: string }[] {
  return STEMS.map((stem, index) => {
    const read = dailyIljin({ date: new Date(FIRST_BIRTH + index * DAY_MS).toISOString().slice(0, 10) }, date);
    if (!read.ok) throw new Error(`${date} 의 일진을 얻지 못했다: ${read.error}`);
    const text = locale === "ko" ? read.text : DAILY[locale][STEMS.indexOf(read.dayMaster)]?.[STEMS.indexOf(read.iljin.stem)];
    if (read.dayMaster !== stem || !text) throw new Error(`${stem} 일간의 ${date} 글을 찾지 못했다`);
    return { stem, text };
  });
}
