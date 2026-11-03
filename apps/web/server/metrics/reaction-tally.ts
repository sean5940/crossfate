/**
 * 결과 항목 반응을 항목 키별로 세는 계산 모듈이다 (ADR-0018 6절).
 *
 * 집계 함수는 반응 행과 기간만 받는 순수 함수다. 출력 함수는 사람이 읽는 줄과 끝의 JSON 한 줄을 만든다.
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 쓰지 않는다.
 */
import type { ReactionRecord } from "../reactions/reaction-store.ts";
import { formatKst } from "../time.ts";
import { inPeriod, ratePercent } from "./period.ts";
import type { Period } from "./period.ts";

export interface ReactionTallyRow {
  itemKey: string;
  yes: number;
  no: number;
  yesRatePercent: number;
}

export interface ReactionTallyResult {
  period: Period;
  rows: ReactionTallyRow[];
}

/**
 * 기간 안(시작 포함·끝 제외)의 행만 센다. 반응이 없는 항목 키는 줄이 없다.
 * 줄은 항목 키의 코드 단위 순서로 늘어놓는다. 맞다 비율은 `yes / (yes + no)` 이다.
 */
export function tallyReactions(records: readonly ReactionRecord[], period: Period): ReactionTallyResult {
  const counts = new Map<string, { yes: number; no: number }>();
  for (const record of records) {
    if (!inPeriod(record.reactedAt, period)) continue;
    const count = counts.get(record.itemKey) ?? { yes: 0, no: 0 };
    if (record.value === "yes") count.yes += 1;
    else count.no += 1;
    counts.set(record.itemKey, count);
  }

  const rows = [...counts.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([itemKey, { yes, no }]) => ({ itemKey, yes, no, yesRatePercent: ratePercent(yes, yes + no) ?? 0 }));
  return { period, rows };
}

/** 기간 줄, 항목 키마다 한 줄, 끝에 JSON 한 줄이다. */
export function formatReactionTally(result: ReactionTallyResult): string[] {
  const from = formatKst(result.period.from);
  const to = formatKst(result.period.to);
  return [
    `기간 ${from} ~ ${to} (끝 제외)`,
    ...result.rows.map((row) => `${row.itemKey} 맞다 ${row.yes} 아니다 ${row.no} 맞다 비율 ${row.yesRatePercent}%`),
    JSON.stringify({ from, to, rows: result.rows }),
  ];
}
