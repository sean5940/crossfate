/**
 * 만세력 표의 타입과 날짜 검사다(Product ADR-0071 6절).
 * 간지·오행·십신은 기존 사주 엔진의 한글 타입을 그대로 쓴다.
 */

import { jdnToSolar, type SolarDate } from "../lunar/index";
import type { DateKey } from "../lunar/types";
import { julianDayNumber } from "../julian";
import type { Element, Pillar, Stem } from "../saju/ganzhi";
import type { TenGod } from "../saju/tenGods";

export type ManseError = "invalid_date" | "out_of_range";

/** 출생 입력 폼이 받는 해(`apps/web/lib/parse.ts`)와 같다. */
const FIRST_YEAR = 1900;
const LAST_YEAR = 2100;

/**
 * 날짜 문자열을 숫자로 쪼갠다. 기존 계산은 없는 날짜를 받아도 던지지 않고 다른 날의 값을 낸다.
 * 그래서 만세력·일진·택일이 계산을 부르기 전에 여기서 먼저 거른다.
 */
export function readDate(date: DateKey): { ok: true; solar: SolarDate } | { ok: false; error: ManseError } {
  const [, y, m, d] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date) ?? [];
  const solar: SolarDate = { year: Number(y), month: Number(m), day: Number(d) };

  // 달력에 없는 날은 율리우스일로 바꿨다 되돌리면 다른 날이 된다. 꼴이 틀리면 NaN 이라 역시 같지 않다.
  const back = jdnToSolar(julianDayNumber(solar.year, solar.month, solar.day));
  if (back.year !== solar.year || back.month !== solar.month || back.day !== solar.day) {
    return { ok: false, error: "invalid_date" };
  }
  if (solar.year < FIRST_YEAR || solar.year > LAST_YEAR) return { ok: false, error: "out_of_range" };
  return { ok: true, solar };
}

export interface HiddenStem {
  stem: Stem;
  tenGod: TenGod;
}

export interface ManseColumn {
  pillar: Pillar;
  /** 일주의 천간은 자기 자신이라 십신 대신 `day_master` 다. */
  stemTenGod: TenGod | "day_master";
  branchTenGod: TenGod;
  /** 여기·중기·정기 순이고 1~3개다. */
  hiddenStems: readonly HiddenStem[];
}

export interface DaewoonRow {
  index: number;
  startAge: number;
  pillar: Pillar;
}

export interface ManseTable {
  ok: true;
  year: ManseColumn;
  month: ManseColumn;
  day: ManseColumn;
  /** 출생 시각이 없으면 null 이다. */
  hour: ManseColumn | null;
  dayMaster: Stem;
  /** `hour` 가 null 이면 세 기둥으로 센다. */
  elements: Record<Element, number>;
  /** 성별이 없으면 null 이다. `rows` 는 정확히 10줄이다. */
  daewoon: { direction: "forward" | "backward"; rows: readonly DaewoonRow[] } | null;
  daewoonMissingReason: "no_gender" | null;
  /** 서머타임·경도 보정·야자시를 어떻게 다뤘는지 알리는 글. */
  rules: string;
  /** 오락·참고용이라고 알리는 글. */
  disclaimer: string;
}

export type ManseResult = ManseTable | { ok: false; error: ManseError };
