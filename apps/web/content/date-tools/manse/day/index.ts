/**
 * 일간 열 가지의 글과 십신 한 줄 뜻이다. 한국어 파일이 곧 타입이다.
 * 여섯 언어가 다 딸려 오므로 서버에서만 부른다. 브라우저는 `lib/date-tools/manse-view.ts` 로 한 언어만 받는다.
 *
 * 빗댄 물건은 옛 책에서 확인한 것만 적는다. 원문은 위키문헌에서 2026-12-25 에 읽었다.
 * - 『연해자평』 「간지체상」: 병·정·기·경·신·임 (https://zh.wikisource.org/wiki/\u6df5\u6d77\u5b50\u5e73)
 * - 『적천수』 「천간론」: 갑·을 (https://zh.wikisource.org/wiki/\u6ef4\u5929\u9ad3/02)
 * - 『삼명통회』 권2: 무·계 (https://zh.wikisource.org/wiki/\u4e09\u547d\u901a\u6703_(\u56db\u5eab\u5168\u66f8\u672c)/\u537702)
 */
import type { AppLocale } from "@/i18n/config";

import en from "./en.json";
import ja from "./ja.json";
import ko from "./ko.json";
import th from "./th.json";
import vi from "./vi.json";
import zhHant from "./zh-hant.json";

export type ManseDayCopy = typeof ko;

const COPY: Readonly<Record<AppLocale, ManseDayCopy>> = { ko, en, ja, "zh-hant": zhHant, th, vi };

export function manseDayCopy(locale: AppLocale): ManseDayCopy {
  return COPY[locale];
}
