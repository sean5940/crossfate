/**
 * 대상 판정 목록 셋(`IN_SCOPE_SYSTEMS`·`TARGET_SYSTEMS`·`TARGET_TRAIT_AXES`)이 대조표에서 끌어낸 값인지 본다(ADR-0040 2.3).
 * 대조표의 범위 안 15행이 모두 자체 해석이라 실제 `TARGET_*` 는 빈 목록이다. 문헌 행이 있을 때의 모양은 합성 표로 본다.
 */
import { JUDGMENT_AUDIT, inScopeSystems, targetSystems } from "@crossfate/narrate";
import type { JudgmentAuditRow } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import {
  IN_SCOPE_SYSTEMS,
  TARGET_SYSTEMS,
  TARGET_TRAIT_AXES,
  targetTraitAxesOf,
} from "@/server/result-view/fixed-judgments";
import { TRAIT_AXES } from "@/server/result-view/timing-item";

vi.mock("server-only", () => ({}));

function rowOf(system: string): JudgmentAuditRow {
  const row = JUDGMENT_AUDIT.find((candidate) => candidate.system === system);
  if (row === undefined) throw new Error(`대조표에 없는 행: ${system}`);
  return row;
}

/** 실제 행의 출처만 문헌으로 바꾼 합성 행. 판정 값·입력은 그대로 둔다. */
function literatureRow(base: JudgmentAuditRow, over: Partial<JudgmentAuditRow> = {}): JudgmentAuditRow {
  return {
    ...base,
    source: {
      kind: "literature",
      title: { ko: "『합성 문헌』", en: "Synthetic Text" },
      locator: { ko: "1장", en: "Ch. 1" },
      edition: "합성 판본",
      gist: { ko: "합성 요지예요.", en: "A synthetic gist." },
    },
    ...over,
  };
}

describe("목록 상수는 대조표에서 끌어낸 값이다", () => {
  it("IN_SCOPE_SYSTEMS 와 TARGET_SYSTEMS 가 JUDGMENT_AUDIT 에 끌어내는 함수를 적용한 값과 같다", () => {
    expect(IN_SCOPE_SYSTEMS).toEqual(inScopeSystems(JUDGMENT_AUDIT));
    expect(TARGET_SYSTEMS).toEqual(targetSystems(JUDGMENT_AUDIT));
  });

  it("범위 안 목록은 기둥을 뺀 성격·재물·사업 열다섯 행이다", () => {
    expect(IN_SCOPE_SYSTEMS).toHaveLength(15);
    expect(IN_SCOPE_SYSTEMS).not.toContain("pillars");
  });
});

describe("TARGET_TRAIT_AXES", () => {
  it("TRAIT_AXES 의 부분집합이고 E2·E3 를 담지 않으며 대상 성격 행의 축을 TRAIT_AXES 순서로 늘어놓은 것과 같다", () => {
    const personalityAxes = JUDGMENT_AUDIT.filter(
      (row) => row.area === "personality" && TARGET_SYSTEMS.includes(row.system),
    ).map((row) => row.subAxis ?? "type");

    expect(TARGET_TRAIT_AXES.every((axis) => TRAIT_AXES.includes(axis))).toBe(true);
    expect(TARGET_TRAIT_AXES).not.toContain("E2");
    expect(TARGET_TRAIT_AXES).not.toContain("E3");
    expect(TARGET_TRAIT_AXES).toEqual(TRAIT_AXES.filter((axis) => personalityAxes.includes(axis)));
  });

  it("성격 문헌 행이 소축 A2 와 영역 A 면 TRAIT_AXES 순서로 A2 와 type 을 내고 재물 문헌 행은 더하지 않는다", () => {
    const audit = [
      rowOf("pillars"),
      literatureRow(rowOf("domain:A")),
      literatureRow(rowOf("axis:A2")),
      rowOf("axis:A1"),
      literatureRow(rowOf("axis:B1")),
    ];

    expect(targetTraitAxesOf(audit)).toEqual(["A2", "type"]);
  });

  it("문헌 행이 시기 축 E2 나 E3 면 목록에서 뺀다", () => {
    const audit = [
      literatureRow(rowOf("axis:A1"), { system: "axis:E2", subAxis: "E2" }),
      literatureRow(rowOf("axis:A1"), { system: "axis:E3", subAxis: "E3" }),
      literatureRow(rowOf("axis:A4")),
    ];

    expect(targetTraitAxesOf(audit)).toEqual(["A4"]);
  });
});
