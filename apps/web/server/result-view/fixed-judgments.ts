/**
 * 판정 대조표(`JUDGMENT_AUDIT`)에서 끌어내는 고친 판정 목록(ADR-0033 2.4·2.8·6절).
 * 목록을 손으로 따로 적지 않는다. 대조표 행이 바뀌면 이 목록이 따라 바뀐다.
 */
import {
  JUDGMENT_AUDIT,
  auditSystemOf,
  dependentSystems,
  fixedSystems,
  inScopeSystems,
  targetSystems,
} from "@crossfate/narrate";
import type { JudgmentAuditRow } from "@crossfate/narrate";

import type { SentenceSource } from "./result-reading-source";
import { TRAIT_AXES } from "./timing-item";
import type { TraitAxis } from "./timing-item";

/** 성격·재물·사업 행. 출처 줄은 이 목록의 판정마다 낸다(ADR-0040 2.3). */
export const IN_SCOPE_SYSTEMS: readonly string[] = inScopeSystems(JUDGMENT_AUDIT);

/** 출처가 문헌인 범위 안 행. 문헌에서 규칙을 못 찾은 행은 들지 않아 지금은 빈 목록이다. */
export const TARGET_SYSTEMS: readonly string[] = targetSystems(JUDGMENT_AUDIT);

export const FIXED_SYSTEMS: readonly string[] = fixedSystems(JUDGMENT_AUDIT);

export const DEPENDENT_SYSTEMS: readonly string[] = dependentSystems(JUDGMENT_AUDIT);

/**
 * 성격 설명 행 가운데 `mismatch` 인 행의 축(소축 ID, 영역 행이면 `type`)과
 * 고친 소축을 `inputsFrom` 에 둔 영역 행의 `type` 을 모아 `TRAIT_AXES` 순서로 낸다.
 * E2·E3 는 들지 않는다.
 */
export function fixedTraitAxesOf(audit: readonly JudgmentAuditRow[]): readonly TraitAxis[] {
  const fixed = new Set(fixedSystems(audit));
  const fixedSubAxes = new Set(
    audit.filter((row) => row.subAxis !== null && fixed.has(row.system)).map((row) => row.system),
  );
  const axes = new Set<TraitAxis>();
  for (const row of audit) {
    if (row.area !== "personality") continue;
    if (fixed.has(row.system)) axes.add(row.subAxis ?? "type");
    if (row.subAxis === null && row.inputsFrom.some((system) => fixedSubAxes.has(system))) axes.add("type");
  }
  return TRAIT_AXES.filter((axis) => axes.has(axis) && axis !== "E2" && axis !== "E3");
}

export const FIXED_TRAIT_AXES: readonly TraitAxis[] = fixedTraitAxesOf(JUDGMENT_AUDIT);

/**
 * 대상 판정 가운데 성격 행의 축(소축이면 소축 ID 아니면 `type`)을 `TRAIT_AXES` 순서로 낸다.
 * E2·E3 는 들지 않는다. 의존으로 `type` 을 더하지 않는다.
 */
export function targetTraitAxesOf(audit: readonly JudgmentAuditRow[]): readonly TraitAxis[] {
  const target = new Set(targetSystems(audit));
  const axes = new Set<TraitAxis>();
  for (const row of audit) {
    if (row.area === "personality" && target.has(row.system)) axes.add(row.subAxis ?? "type");
  }
  return TRAIT_AXES.filter((axis) => axes.has(axis) && axis !== "E2" && axis !== "E3");
}

export const TARGET_TRAIT_AXES: readonly TraitAxis[] = targetTraitAxesOf(JUDGMENT_AUDIT);

export type FieldItemId = "wealth" | "business";

/**
 * 문장 출처가 재물·사업 항목의 문장이면 그 항목, 아니면 null 이다.
 * 대조표 행의 `system` 이 재물·사업이고 그 행의 값 목록에 출처의 판정 값이 들 때만 참이다.
 * 주의할 점 구획의 `axis:B1_split` 처럼 같은 소축에서 나와도 행 값에 없으면 null 이다.
 */
export function fieldItemOf(
  source: SentenceSource,
  audit: readonly JudgmentAuditRow[] = JUDGMENT_AUDIT,
): FieldItemId | null {
  const system = auditSystemOf(source);
  const row = audit.find((r) => r.system === system);
  if (row === undefined || (row.area !== "wealth" && row.area !== "business")) return null;
  if (!row.values.some((value) => value.value === source.verdict)) return null;
  return row.area;
}
