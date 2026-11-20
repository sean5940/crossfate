/**
 * 반응을 세부형 코드·항목 키별로 세는 계산 모듈이다(ADR-0045 2.3).
 *
 * 집계 함수는 반응 행(항목 키·값·시각)과 기간만 읽는 순수 함수다. 쓰기 호출이 없다.
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 쓰지 않는다.
 */
import type { ReactionRecord } from "../reactions/reaction-store.ts";
import type { SubtypeCode } from "../result-view/subtypes.ts";
import { formatKst } from "../time.ts";
import { inPeriod, ratePercent } from "./period.ts";
import type { Period } from "./period.ts";

export interface SubtypeTallyItem {
  itemKey: string;
  yes: number;
  no: number;
  yesRatePercent: number;
}

/** `items` 는 `itemKey` 오름차순이다. */
export interface SubtypeTallyGroup {
  variant: SubtypeCode;
  yes: number;
  no: number;
  yesRatePercent: number;
  items: SubtypeTallyItem[];
}

export interface SubtypeTallyResult {
  period: Period;
  /** `variant` 오름차순이고 기간 안 행이 없는 코드는 없다. */
  subtypes: SubtypeTallyGroup[];
  /** `variantOfItemKey` 가 null 인 키의 행이다. 행이 없으면 0·0·null·빈 목록이다. */
  unclassified: { yes: number; no: number; yesRatePercent: number | null; items: SubtypeTallyItem[] };
}

/**
 * 세부형 문장 출처의 `system` 값이다(`SUBTYPE_SYSTEM`). `subtypes.ts` 는 확장자 없는 상대 경로를 import 해서
 * 평 Node 가 읽지 못하므로(`node-entry.test.ts`) 이 파일은 값을 가져오지 않고 같은 값을 적는다. 같은지는 시험이 본다.
 */
const SUBTYPE_SOURCE_SYSTEM = "subtype32";

/** `t01`~`t32` 에 `-1` 이나 `-2` 가 붙은 꼴이다. `SUBTYPE_CODES` 는 모두 이 꼴이고 이 꼴 밖은 코드가 아니다. */
const CODE_SHAPE = /^t(0[1-9]|[12][0-9]|3[0-2])-[12]$/;

/**
 * 항목 키 꼴 `<system>:<verdict>:<slot>` 에서 `system` 이 세부형 문장 출처이고 `verdict` 가 세부형 코드 꼴이면 그 코드, 아니면 null 이다.
 * 나눌 수 없는 대유형의 `-2` 는 꼴만 맞고 `SUBTYPE_CODES` 에 없지만 그런 항목 키는 만들어지지 않는다.
 */
export function variantOfItemKey(itemKey: string): SubtypeCode | null {
  const parts = itemKey.split(":");
  if (parts.length !== 3) return null;
  const [system, verdict] = parts;
  if (system !== SUBTYPE_SOURCE_SYSTEM || verdict === undefined || !CODE_SHAPE.test(verdict)) return null;
  return verdict;
}

const byCode = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

interface Count {
  yes: number;
  no: number;
}

function itemsOf(counts: ReadonlyMap<string, Count>): SubtypeTallyItem[] {
  return [...counts.entries()]
    .sort(([a], [b]) => byCode(a, b))
    .map(([itemKey, { yes, no }]) => ({ itemKey, yes, no, yesRatePercent: ratePercent(yes, yes + no) ?? 0 }));
}

function sumOf(counts: ReadonlyMap<string, Count>): Count {
  let yes = 0;
  let no = 0;
  for (const count of counts.values()) {
    yes += count.yes;
    no += count.no;
  }
  return { yes, no };
}

/**
 * 기간 안(시작 포함·끝 제외)의 행만 센다. 세부형 코드별 묶음과 코드가 없는 항목 키의 묶음으로 나눈다.
 * 행이 없는 코드·항목 키는 줄이 없다. 읽는 칸은 항목 키·값·시각뿐이다.
 */
export function tallyReactionsBySubtype(records: readonly ReactionRecord[], period: Period): SubtypeTallyResult {
  const grouped = new Map<SubtypeCode, Map<string, Count>>();
  const rest = new Map<string, Count>();
  for (const record of records) {
    if (!inPeriod(record.reactedAt, period)) continue;
    const variant = variantOfItemKey(record.itemKey);
    let target = rest;
    if (variant !== null) {
      let group = grouped.get(variant);
      if (group === undefined) {
        group = new Map();
        grouped.set(variant, group);
      }
      target = group;
    }
    const count = target.get(record.itemKey) ?? { yes: 0, no: 0 };
    if (record.value === "yes") count.yes += 1;
    else count.no += 1;
    target.set(record.itemKey, count);
  }

  const subtypes = [...grouped.entries()]
    .sort(([a], [b]) => byCode(a, b))
    .map(([variant, counts]) => {
      const { yes, no } = sumOf(counts);
      return { variant, yes, no, yesRatePercent: ratePercent(yes, yes + no) ?? 0, items: itemsOf(counts) };
    });
  const restSum = sumOf(rest);
  return {
    period,
    subtypes,
    unclassified: { ...restSum, yesRatePercent: ratePercent(restSum.yes, restSum.yes + restSum.no), items: itemsOf(rest) },
  };
}

function itemLine(item: SubtypeTallyItem): string {
  return `  ${item.itemKey} 맞다 ${item.yes} 아니다 ${item.no} 맞다 비율 ${item.yesRatePercent}%`;
}

/** 기간 줄, 세부형 코드마다 합계 줄과 항목 줄, 코드 없는 묶음의 합계 줄과 항목 줄, 끝에 JSON 한 줄이다. */
export function formatSubtypeTally(result: SubtypeTallyResult): string[] {
  const from = formatKst(result.period.from);
  const to = formatKst(result.period.to);
  const { unclassified } = result;
  return [
    `기간 ${from} ~ ${to} (끝 제외)`,
    ...result.subtypes.flatMap((group) => [
      `${group.variant} 맞다 ${group.yes} 아니다 ${group.no} 맞다 비율 ${group.yesRatePercent}%`,
      ...group.items.map(itemLine),
    ]),
    `세부형 코드 없음 맞다 ${unclassified.yes} 아니다 ${unclassified.no} 맞다 비율 ${unclassified.yesRatePercent === null ? "-" : `${unclassified.yesRatePercent}%`}`,
    ...unclassified.items.map(itemLine),
    JSON.stringify({ from, to, subtypes: result.subtypes, unclassified }),
  ];
}
