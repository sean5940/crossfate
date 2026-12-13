/**
 * 사주 판정 값(ADR-0063 2.1).
 *
 * 범위 안 행 하나의 소축 사주 점수를 화면 판정과 같은 점수→판정 값 함수에 넣은 값이다.
 * 소축 행은 `judge`(packages/axes/src/verdict.ts)가 그 소축 점수 하나로 정한 방향이고
 * 영역 행은 그 영역 소축들의 사주 점수 평균이 0 이상인지(profile.ts `domainAverage` 와 같은 식)다.
 * 대조표가 문헌 규칙과 견주는 값이라 운영 결과 화면 코드는 이 함수를 부르지 않는다.
 * 패키지 index 가 내보내는 것은 시험 도움 모듈과 기준 덤프(`apps/web/scripts/dump-judgment-base.ts`)가 쓰게 하려는 것이다.
 * 기준 시각을 받지 않고 시계를 읽지 않는다.
 */

import {
  AXES,
  AXIS_BY_ID,
  SUB_AXIS_IDS,
  crossRead,
  judge,
  type AxisId,
  type Score,
  type SubAxisId,
} from "@crossfate/axes";
import { computeBirthReadings, type BirthInput } from "@crossfate/engines";

import { JUDGMENT_AUDIT, type JudgmentAuditRow } from "./judgment-audit";

/**
 * 소축마다 사주 몫 점수. `scoresFor` 가 평균에 넣는 사주 점수와 같은 값이다.
 * 사주가 참여하지 않는 소축(E2·E3)은 0 이다.
 */
export function sajuScoresOf(input: BirthInput): Readonly<Record<SubAxisId, number>> {
  const cross = crossRead(computeBirthReadings(input));
  return Object.fromEntries(
    SUB_AXIS_IDS.map((id) => [id, cross.byAxis[id].scores.find((s) => s.system === "saju")?.score ?? 0]),
  ) as Record<SubAxisId, number>;
}

/** 소축 하나의 사주 점수를 `judge` 에 넣어 방향을 낸다. 0 이면 판정하지 않는다. */
function axisDirection(id: AxisId, score: number): number {
  const axis = AXIS_BY_ID[id];
  return judge(axis, [{ system: "saju", score: score as Score, basis: { key: "saju.list", items: [] } }]).direction;
}

function rowOf(system: string, audit: readonly JudgmentAuditRow[]): JudgmentAuditRow | null {
  return audit.find((row) => row.system === system) ?? null;
}

/**
 * 범위 안 행의 사주 판정 값. 반환 값은 그 행 `values` 의 값 이름 가운데 하나다.
 * 소축 행은 사주 점수가 0 이면 화면처럼 판정하지 않아 null 이다.
 * 범위 밖 행·기둥 행·대조표에 없는 열쇠도 null 이다.
 */
export function sajuJudgmentValueOf(
  system: string,
  input: BirthInput,
  audit: readonly JudgmentAuditRow[] = JUDGMENT_AUDIT,
): string | null {
  const row = rowOf(system, audit);
  if (row === null || row.area === "pillars") return null;
  const scores = sajuScoresOf(input);
  const [kind, id] = system.split(":");
  if (id === undefined) return null;

  if (kind === "axis" && row.subAxis !== null) {
    const direction = axisDirection(row.subAxis, scores[row.subAxis]);
    if (direction === 0) return null;
    return `${id}_${direction > 0 ? "positive" : "negative"}`;
  }

  if (kind === "domain") {
    const items = AXES.filter((axis) => axis.domain === id && axis.participants.includes("saju"));
    if (items.length === 0) return null;
    const average = items.reduce((sum, axis) => sum + scores[axis.id as SubAxisId], 0) / items.length;
    return `${id}_${average >= 0 ? "positive" : "negative"}`;
  }
  return null;
}
