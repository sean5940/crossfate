/** 태어난 곳을 언어마다 어떻게 받는지다. 기본값을 서버가 정해 넘기므로 순수 모듈로 둔다. */
import type { MatchPageLocale } from "@/i18n/match-page-locales";

import type { PairBirthDraft } from "./input";

/**
 * - `never`: 묻지 않고 한국으로 셈한다.
 * - `line`: 나라 한 줄을 보이고 누르면 사람마다 고른다.
 * - `timed`: 태어난 시각을 넣은 사람에게만 묻는다.
 */
export type BornAsk = "never" | "line" | "timed";

export interface BornDefault {
  ask: BornAsk;
  country: string;
  /** 비어 있으면 그 나라에서 가장 큰 도시로 셈한다. */
  place: string;
}

/** `/birth` 의 한국어 화면이 골라 두는 도시다. 같은 도시로 셈해야 저장된 궁합과 점수가 같다. */
export const SEOUL_PLACE = "KR|1835848|서울|37.5665|126.978|Asia/Seoul";
/** 일본어 화면의 기본이다. `public/geo/base/JP.json` 의 첫 도시와 같다. */
export const TOKYO_PLACE = "JP|1850147|\u6771\u4eac\u90fd|35.69|139.692|Asia/Tokyo";

export function bornDefault(locale: MatchPageLocale, visitorCountry: string): BornDefault {
  if (locale === "ko") return { ask: "never", country: "KR", place: SEOUL_PLACE };
  if (locale === "ja") return { ask: "timed", country: "JP", place: TOKYO_PLACE };
  return { ask: "line", country: visitorCountry, place: "" };
}

/** 태어난 곳 칸을 이 사람에게 보이는지다. 숨은 칸의 값으로는 셈하지 않는다. */
export const asksPlace = (ask: BornAsk, opened: boolean, { time }: Pick<PairBirthDraft, "time">): boolean =>
  ask === "line" ? opened : ask === "timed" && time.trim() !== "";
