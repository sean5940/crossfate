/**
 * 그날의 일진과 태어난 날 천간의 관계를 낸다(Product ADR-0071 2절 3·6절).
 * 현재 시각은 인자로 받는다. 함수는 아직 스텁이다.
 */

import type { DateKey } from "../lunar/types";
import type { ManseError } from "../manse/types";
import type { Pillar, Stem } from "../saju/ganzhi";
import type { TenGod } from "../saju/tenGods";
import type { BirthInput } from "../types";

/** 십신의 화면 표시 이름. 지금은 엔진의 한글 이름과 같다. */
export const TEN_GOD_LABEL_KO: Readonly<Record<TenGod, string>> = {
  비견: "비견",
  겁재: "겁재",
  식신: "식신",
  상관: "상관",
  편재: "편재",
  정재: "정재",
  편관: "편관",
  정관: "정관",
  편인: "편인",
  정인: "정인",
};

export interface DailyIljin {
  ok: true;
  date: DateKey;
  iljin: Pillar;
  dayMaster: Stem;
  relation: TenGod;
  relationLabel: string;
  /** `DAILY_TEXTS[dayMaster][iljin.stem]` 이고 `relationLabel` 을 담는다. */
  text: string;
  disclaimer: string;
}

export type DailyIljinResult = DailyIljin | { ok: false; error: ManseError };

/** 그 순간의 한국 날짜. 서울 자정에 바뀐다. */
export function todayKst(nowMs: number): DateKey {
  return "";
}

export function dailyIljin(input: BirthInput, date: DateKey): DailyIljinResult {
  return { ok: false, error: "invalid_date" };
}
