/** 만세력 표의 타입이다(Product ADR-0071 6절). 간지·오행·십신은 기존 사주 엔진의 한글 타입을 그대로 쓴다. */

import type { Element, Pillar, Stem } from "../saju/ganzhi";
import type { TenGod } from "../saju/tenGods";

export type ManseError = "invalid_date" | "out_of_range";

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
